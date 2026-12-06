---
title: "Tracing a payment’s journey across many systems with no shared ID"
description: "A payment passes through several systems, and each one knows it by a different ID. This is how a streaming service follows it from start to finish in real time, and what broke along the way."
pubDate: 2026-12-07
tags: ["streaming", "redis", "kafka", "distributed-systems"]
---


A payment never lives in one system. It moves through several, and each one knows it by a different ID. This post follows one payment through all of them. It shows how a streaming service decides that a handful of unrelated-looking records are the same payment, what it does when it finds out it was wrong, and the bugs that taught me the most.

It's based on a system I designed and built at work, at a bank. System names are left out and numbers are rounded.

## A payment with four names

Start with one payment. It enters through system A, which calls it A1. System B picks it up, calls it B7, and notes that it came from A1. System C calls it C3 and remembers B7. System D calls it D9 and remembers C3.

```
System A: own=A1
System B: own=B7   came from A1
System C: own=C3   came from B7
System D: own=D9   came from C3
```

That's four records in four systems, and no ID is common to all of them. A and C have never heard of each other.

Now make it real. There are about twenty systems like these. A payment touches about four of them, and each one emits several events as the payment moves along (created, validated, sent, settled). The service was tested at hundreds of millions of events a day.

Then somebody asks where a payment is. Without a shared ID, answering means looking it up in each system and matching IDs by hand. Counting goes wrong too, because one payment looks like four.

So the goal was this: give every event of the same payment the same ID, within a few seconds of it arriving. I call it the lineage ID. With it, anything downstream can show a payment as one journey.

## Why it isn't a simple join

If records arrived neatly in order, A then B then C then D, you could pass an ID down the chain. They don't.

- **They arrive in any order.** D can turn up before A, because every system has its own pipe and its own schedule.
- **The link can arrive last.** A and C show up first and look unrelated. Then B arrives and connects them.
- **They repeat.** One record sends several events, systems re-send, and the message broker redelivers.
- **They arrive at the same moment.** Two systems' records for one payment can be processed at the same instant by different jobs.
- **They arrive late.** A return or an investigation can show up weeks or months after the payment.
- **Some carry nothing to link on.** Those rightly start a journey of their own.
- **Direction can't be trusted.** One system's "next ID" is another system's own ID.

There was one more constraint, and it shaped everything. A journey can run for weeks, so the service can't wait until it has seen every event. It has to decide now, with what it knows. That means it will sometimes be wrong, and when it learns better it has to fix the record in public: merge the two IDs and tell everyone downstream.

There are two ways to be wrong. One payment with two IDs is a split journey, which is bad. Two payments with one ID is a false merge, which is worse, because nobody notices.

## Why Redis, and not Postgres

My first plan was Postgres, or MongoDB. Either can do this job: an index from every ID to its lineage, a row for each lineage, and a conditional write for the moment two jobs race for the same record. They also cost far less to run than a cache that keeps everything in memory.

Two requirements ruled them out. Neither was available to us on the cloud we were building on. And the end-to-end SLA for the whole process was tight. This service is only one step in it, so every lookup it makes had to be as fast as we could get.

So the working state lives in Redis, and the long tail, which comes later in this post, lives in DynamoDB.

If you have Postgres or MongoDB and your SLA has room in it, start there. The ideas in this post carry over. The Redis-specific parts, the Lua scripts and the one-key rule, don't.

## Following the payment through the service

Each source system gets its own job. They all run the same code with different config, and they share one Redis cluster. Events are handled in small batches, flushed every 100 milliseconds or so.

Here is our payment going through, with the events arriving out of order.

```
arrives     carries    what the service decides
A1          nothing    never seen, nothing matches: new lineage 29
C3          B7         never seen, nothing matches: new lineage 30
A1 again    nothing    already known: 29
B7          A1         A1 is 29, B7 is 30: join 29, merge 30 into 29
D9          C3         C3 is 30, and 30 now points to 29: join 29
```

**A1 arrives.** The service asks Redis two things in one round trip. Has this record been seen before? Does any ID on it already belong to a lineage? Both answers are no, so this is a new lineage. The service takes the next number from a counter, 29, claims the record for 29, and files its ID in an index. The event goes out stamped 29.

**C3 arrives, carrying B7.** The record is new, and neither ID is in the index, because B hasn't arrived yet. As far as the service can tell, this is a different payment. It becomes lineage 30, and C3 and B7 are both filed under 30.

**A1 sends a status update.** The record is already claimed, so the answer is 29 straight away. Most events are like this one, and they stop here.

**B7 arrives, carrying A1.** This is the link. A1 is filed under 29. B7 is already filed under 30. One event belongs to two lineages, so they were the same payment all along. The rule is that the lowest number wins. B joins 29, and a merge of 30 into 29 is queued.

**The merge runs** on a background worker. It writes a pointer that says 30 is now 29, moves what was known about 30 into 29, and publishes a correction: 30 became 29, and here are the records affected. Anything that already stored 30 applies the correction.

**D9 arrives, carrying C3.** The index says 30. The pointer says 30 is now 29. D joins 29.

Four systems, one ID.

To do this the service keeps six small things in Redis:

| What | Looks like | Why it exists |
|---|---|---|
| Record claim | record → lineage ID | The fast path for repeats. If two copies of a new record race, one wins and the other adopts its ID. |
| ID index | any ID → lineage ID | How a later event finds the lineage. It has no sense of direction, on purpose. |
| Lineage details | lineage ID → its IDs and records | A merge needs to know what to move and what to list in the correction. |
| Merge pointer | old lineage → new lineage | One write, instead of rewriting everything that pointed at the old ID. |
| Merge lock | one per old lineage | Only one worker runs a given merge. It expires, so a dead worker can't block it. |
| Counter | one number | New IDs. Numeric, so "lowest wins" means the same thing to every job. |

That's the design. The rest of this post is how it got there.

## The first version was too slow

The first version handled events one at a time. Each event made several calls to Redis, and each call waited for the one before it. Across a batch, that was thousands of round trips, nearly all of the time spent waiting on the network.

The fix was to work in batches. Collect a couple of thousand events, remove duplicate keys, ask Redis everything in one pipelined read, decide, then write everything in one pipelined write. A batch now takes two to four round trips. That's about three orders of magnitude fewer.

What I learned is to count round trips, not CPU. The grouping algorithm I'd been careful about takes microseconds. A lazy "is this key already in the list?" check on ten thousand keys cost more than any algorithm choice.

## One script, one key

Two jobs can see the same new record at the same instant. So "claim this record if nobody has it, otherwise tell me who does" has to happen as one step. Single Redis commands are atomic, but read-then-compare-then-write is not. A small Lua script does it on the server in one round trip. This is a sketch of the idea, not the real script:

```lua
-- KEYS[1] = the record's claim key, ARGV[1] = proposed lineage ID, ARGV[2] = expiry in seconds
local current = redis.call('GET', KEYS[1])
if current then
  return current            -- someone claimed it first: use their ID
end
redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[2])
return false                -- the claim is ours
```

My first merge was also a single script. It touched several keys at once, and it worked on my single-node dev cache. On the real cluster it failed. In a Redis cluster a script can only touch keys that live on the same shard, and a lineage's keys are spread across shards. I can't group them in advance, because I don't know which lineages will merge later.

So the rule became one script, one key. Anything that needs several keys runs as separate phases, under a lock, with every phase safe to repeat. A merge now goes like this:

1. Follow any existing pointers on both sides. If they turn out to be the same lineage, stop.
2. Take the lock on the old ID.
3. Copy the old lineage's details into the new one.
4. Write the pointer from old to new.
5. Repoint the old lineage's records, so their repeat events stay on the fast path.
6. Publish the correction.

Merges wait in a queue with a fixed size. An earlier version had a "safe" fallback for when the queue was full: run the merge on the main stream thread. That blocked the stream, checkpoints started timing out, and the job went into a restart loop. Now a merge that doesn't fit is dropped, and the next event that touches the same ID notices the conflict and queues it again. Never block the stream thread.

## The merge that merged into itself

This is the bug I remember best.

In testing, I fed in a made-up seven-system journey with the events shuffled. For a while everything looked fine. Then the merge workers started logging, over and over, that a merge chain had gone past its maximum depth. Every merge after that was stuck behind them.

Go back to B, the event that linked 29 and 30. The service had two places that could notice a link like that, and both fired for the same event.

- The first picked its winner from whichever ID it happened to read first, and queued "merge 29 into 30".
- The second had been written with the opposite habit, and queued "merge 30 into 29".

The first merge ran and wrote "29 is now 30". The second followed the pointers on both of its sides, found 30 on both and, with nothing to stop it, wrote "30 is now 30". A pointer to itself.

From then on, every lookup that touched that payment went round in a circle until it hit the depth limit, on every single event.

Each piece was correct when you read it alone. The problem was that there wasn't one rule. It never showed up with in-order test data. And it didn't break one payment, it jammed the whole worker pool.

The fix had five parts:

1. One winner rule everywhere: the lowest number, so every job agrees whatever order it reads in.
2. The second code path changed to follow it.
3. Both sides resolved before merging, and the merge skipped if they're the same.
4. A loop check on every pointer walk.
5. A cap on how many pointers a walk will follow.

Two things stayed with me. When many writers can each decide a merge, the decision has to depend only on the data, never on the order something happened to be read in. And every pointer walk gets a loop check, even when loops are "impossible".

There was a runner-up: the fix that wasn't running. We fixed the cross-shard merge script, deployed it, and it still failed. The job was restoring from a saved checkpoint in a mode that kept running the old code. We changed the restore mode, and now every start logs which build is actually running.

## When the job crashes

Stream jobs restart. The question is what a restart does to the IDs.

The events the service sends out are exactly-once. The input position, the batch being held and the output are all committed together at each checkpoint, so a consumer that reads only committed data sees each event's result once, even across a crash. One setting matters a lot here. The checkpoint interval has to be comfortably shorter than the broker's transaction timeout. If it isn't, the broker aborts the transaction and the job restart-loops. We hit that.

Redis is a different story. Its writes happen as the batch is processed, before the checkpoint. After a crash, the job replays everything since the last checkpoint against a cache that already has those writes. So every write had to be safe to do twice:

- claiming a record returns the ID from the first time;
- filing an ID that's already filed does nothing;
- adding to a lineage's details is a set union;
- a merge is skipped if its pointer already exists.

One side effect is that the counter skips numbers on a replay. IDs are unique, but they have gaps. Never promise they're contiguous.

Corrections are sent by the merge workers, outside the checkpoint, so a consumer can get one twice. They have to apply them in a way that's safe to repeat, and follow chains: 30 became 29, and later 29 might become 12.

So "exactly-once" here describes delivery. It doesn't mean the ID on an event is final. A later correction can replace it.

## The payment that comes back months later

Redis holds about a week of this state. That's a trade. Keeping months in memory would take roughly ten times the RAM.

Here's what the trade costs. A return arrives six weeks after the payment. Everything the service knew about that payment has expired. The return finds nothing, gets a new lineage, and the journey is split in two for good.

So there's a second, cheaper tier. A separate job copies every "this ID belongs to this lineage" fact into DynamoDB shortly before it expires from Redis, and keeps it for a few months. The main path only reads it when a record is unknown and the event looks old, going by its business date. Fast-path events never touch it. When it does find the old lineage, the answer is copied back into Redis, so the next event for that payment is fast again.

It still has limits. Past a few months, an event starts a new lineage. Events with no date always pay for the slower lookup. And if the copying job falls too far behind, there's a gap, so that lag has an alert.

## How I tested it

- **Worked examples as the answer key.** Journeys written out step by step, with the expected ID at each step, like the table above.
- **A journey generator.** It makes multi-system payments and plays them in order, shuffled, duplicated, at the same instant and with the link arriving last. The shuffled mode is what found the self-merge.
- **Counting on every run.** Events received must equal events sent out, plus rejected, plus skipped, plus errored.
- **Failure drills.** Restart with a batch half full. Deploy new code over a saved checkpoint, which is how the fix-that-wasn't-running was found. Fail the cache over.
- **Reading the code again after big changes.** That caught bugs that lose events silently, before they reached testing: a restored batch overwritten at startup, a flush timer never restarted after a restore, and a Redis connection left in pipelining mode after an error.

## What I'd do differently

- **Send corrections through the same committed output as the events**, so they get the same exactly-once guarantee.
- **Decide per group, not per event.** The batch already groups events that share IDs, using union-find. Today that mostly tells me how connected the traffic is, and each event is still decided alone. If the group decided, two new records that share an ID wouldn't get two lineages and then need a merge.
- **One merge-direction rule from the first day**, with both IDs locked in a fixed order.
- **Build on the clustered cache from the start**, with one script, one key from the first line of code.
- **Agree the data with the source systems first**: whether IDs are ever reused, one time zone, and what each date field means.
- **Measure early.** Run the performance baseline sooner, put the numbers on a dashboard from day one, and log the build at startup.

## Is this the right design for you?

It fits when many systems each hold only part of the picture, when you need the shared ID within seconds, when most traffic is repeats of records you already know, and when your consumers can accept an ID changing after it was sent.

It doesn't fit when a real shared ID already exists (use it), when tomorrow is soon enough (a batch job in the warehouse is far simpler), when consumers need IDs that never change (hold events until you're sure), or when the same ID gets reused across different payments (you'll get false merges).
