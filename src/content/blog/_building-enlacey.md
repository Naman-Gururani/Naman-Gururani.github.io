---
title: "Building a local-services app for a small Indian city"
description: "The write-up I went looking for when I started building Enlacey for Haldwani and couldn't find: what changes when your services marketplace is for a small Indian city."
pubDate: 2026-11-28
tags: ["enlacey", "startups", "marketplaces", "india"]
draft: true
---

<!-- DRAFT for Naman: read, change anything that isn't how you'd say it, then tell Claude to publish. -->

When I started building [Enlacey](https://enlacey.com), I went looking for write-ups by people who had built something like it. I wanted a services marketplace for a small Indian city, where people search in Hinglish, pay in cash or UPI, and trust comes from who you know. What I found was mostly big-city "Uber for X" advice, written for a metro with thousands of jobs a day and money for ads. For my case there was almost nothing.

So this is the post I wish I'd found.

Enlacey is a local-services app for Haldwani, my hometown in Uttarakhand. The line on it is "There's always a guy who knows a guy. Now there's an app." You post what you need, a cook for the month or an electrician for an hour, and verified providers nearby accept it or send a quote. It's been live on Google Play since October 2026.

## A small city is a different problem

Urban Company doesn't operate in Haldwani. What people use instead is a number someone gave them, for a cousin's electrician or a neighbour's cook. That number costs nothing and it's already trusted. An app has to give you something the number can't, like knowing the person was checked before they were listed, and having a record of what was agreed.

Density is the other difference. Snabbit, from what's been reported, needs about 500 jobs a day inside 700 to 800 metres before its model makes money. Haldwani doesn't have that. So I went for one city, deep, with a written target of at least three available providers within 10 to 15 minutes in each main category.

The search box is different too. People type `plamber`, `nal theek karne wala` or `बिजली`, often unsure the app will understand them. How search handles that has its own post: [Searching in Hinglish](/blog/searching-in-hinglish/).

## Launch as yourself, on Google Play

The first plan was the proper one. Register a company, then GST, then a current account, then Razorpay's live KYC, then escrow. That chain was 7 to 10 weeks, counted from a filing I hadn't even started.

On 30 August I dropped it. Enlacey is published under my own name on a personal Google Play account, and the app can move to a company account later.

A new personal account comes with a rule you have to plan around. Before you can apply for production, you need a closed test with at least 12 opted-in testers for 14 days in a row. The counter only counts testers who opted in, and one leaving restarts it. Google approved my closed test on 13 September. I applied on day 14, 29 September, and production access came on 3 October. Organisation accounts skip the rule, but they need a D-U-N-S number, which needs a company.

Two more things made launching as one person work. In India, business SMS, OTPs included, needs DLT registration before the telcos will deliver it. Firebase Phone Auth sends the code for you, and the server checks Firebase's token and then issues its own sessions. And a change that only touches JavaScript reaches every installed phone through Expo's EAS Update, with no store review. It goes to a preview channel first, gets checked on the emulator, then goes to production.

## Free, and paid the way people already pay

Enlacey charges nothing. The customer pays the provider directly, in cash or UPI, and the app records it. The worker then answers Received or Not received, and Not received opens a dispute that I look at from the console.

There's a full payment engine behind a switch: escrow through Razorpay Route, refunds, payouts. It's built and tested, and it's off in production. The app reads the server's setting and hides the online pay button.

I kept it off for two reasons. As an individual, running other people's money through my own name would mean personal tax exposure and unlimited personal liability. And I didn't want to force prepayment on day one in a town that's used to paying cash.

If you do monthly help, like a cook who comes every day, keep the wage out of your app. Our code once routed a worker's whole monthly wage through the platform. In India that's a legal problem, because it starts to look like you're supplying manpower or holding people's salaries. Now the wage goes straight from the household to the worker, and the app records attendance but never works out pay.

## Trust is most of the product

Providers go up a ladder: a verified phone, an ID check, a background or credential check, and then Verified Pro, which we award after checking someone's skills or experience. Nobody can claim it for themselves. Every provider needs a human approval before they're listed, and since 20 November a new application needs a photo of a government ID. The app asks for any government photo ID and suggests the masked Aadhaar, because a private platform can't make Aadhaar itself compulsory.

Care is stricter. Nobody appears under Care & Health, which is nurses and elderly caretakers, without an approved credential or background check, and that's enforced in code.

The rest is a set of smaller rules:

- A phone number typed into chat is removed before it's stored. One side effect: for online sessions, Google Meet links get through the filter and Zoom links don't, so the app tells people to share a Meet link.
- Before accepting, a worker sees a distance band and an area, never the exact address. The customer's card shows a first name, their rating and jobs done, never a surname or phone number.
- Completion takes both sides. The worker taps Mark done, the customer taps Confirm, and if the customer forgets, it confirms itself after 24 hours.
- Both sides rate each other, and the ratings are published together so nobody rates defensively.
- A job goes out to ten providers at once and exactly one can get it. How that's guaranteed is its own post: [Exactly one provider gets the job](/blog/exactly-one-provider-gets-the-job/).

The last rule is about wording. The landing page used to say "Verified by hand, in person". That wasn't true for providers I added from the console, so now it says "Checked before listing".

## English and Hindi, both complete

Every word in the app lives in two files, one English and one Hindi, and a test fails if a key exists in one and not the other. On 21 November both had 1,376 keys.

Hindi brought problems English doesn't have. Devanagari needs taller lines or the matras get clipped, so body text at 16px gets a 22px line in English and 26px in Hindi. Hindi verbs also carry gender. Our attendance messages assumed every cook and cleaner was a woman, and a notification about a male plumber spoke about him in the feminine. We rewrote 27 strings to be gender-neutral in both languages.

Then Android 15 started cutting the last word off labels. "Work" showed up as "Wor". Android 15 breaks lines on the ink of each letter while React Native measures by spacing, and every Devanagari matra hangs past its spacing. The fix that held was two styles in the app's Android theme.

## The first providers, by hand

In a small town the supply side starts with people you know. The first providers came through my family, people someone could vouch for, across several trades. For care, I know nurses who work in hospitals, and I record their credential checks myself.

The ops console is the internal web app I run all this from. It can create a worker's profile on their behalf, approve applications, show the dispatch queue and list the trades people asked for that we don't carry yet. Reading a customer's address there takes a press of "Show the address", and every press is recorded.

## One server in Mumbai

The architecture doc had ECS, RDS and Terraform. What actually runs is one Lightsail server in Mumbai with Docker Compose: Caddy, the NestJS API with its job queues in the same process, the console, Postgres and Redis. Photos go to S3 in the same region, so the database and the files stay in India. Postgres also handles the maps and the search, so there's no search cluster to run.

Two failures on that server produced no error at all. Push notifications failed 75 out of 75 times over 72 hours because Expo didn't have the app's Firebase key. The nightly database backup had never produced a dump since go-live, because every release rewrote the script without its executable bit. Now a backup writes a heartbeat only when it succeeds, and an alarm fires when the last good one is older than 36 hours.

## Building it with Claude Code

Enlacey is built by me and an AI engineering partner. Claude Code writes most of the code. I decide what gets built and how it should behave, anything non-trivial gets a written spec before any code, and I review for product fit and anything regulated. Until mid-November I clicked every merge. Since then Claude merges and deploys inside written rules, and anything touching money, personal data, verification or the Play Store still waits for me.

## What's still unfinished

**iPhone.** I don't own an Apple device. An iPhone simulator build has worked since 14 November. Enrolling in Apple's developer program from India only works through Apple's app on an iPhone, so I borrowed one, and it stopped at the address step: "This address is not valid. To continue enrolling, contact us." I opened a support case, and a week later it still had no reply.

**Payments.** Still off. Switching them on brings back the company, GST, bank and Razorpay chain I skipped.

**Scale.** The first rollout was a controlled one: 27 providers, more than 70 jobs and about 50 installs so far. The wider launch is in December 2026.

## If you're building the same thing

- If company paperwork is the blocker, launch as an individual. Line up more than 12 testers before Google approves your closed test, because one dropping out restarts the 14 days.
- Use Firebase Phone Auth for OTPs until you can register for DLT.
- Let people pay the way they already pay, and record it. Never collect a customer's money into your own UPI to pay the worker, not even once. For an unlicensed platform, that's the pattern the RBI prohibits.
- Put a human approval in front of every listing, and word your verification as exactly what you check.
- Set alarms for things that should have happened and didn't.
- Do the first providers by hand, through people who can vouch for them.
