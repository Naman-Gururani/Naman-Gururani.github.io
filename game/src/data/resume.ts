/* ============================================================
   THE RÉSUMÉ RECORD — every fact about Naman, in full detail.
   The résumé (the site root, naman-gururani.github.io) is rendered from this file at build
   time, and the game's cards (content.ts) take their shared facts
   from it, so the two can never disagree.

   Rules (spec docs/superpowers/specs/2026-11-16-resume-site-design.md,
   §2–§3 and §10):
   - it is about Naman, told in his own casual voice; the job is one
     part of the story, told in full under Experience;
   - facts only from the spec's sources; estimates say so;
   - nothing about graduate applications, tests or target schools;
     saying he is open to new opportunities is wanted;
   - bank detail at "option B": engineering detail, scale as orders of
     magnitude, no internal system / team / project names.
   Text may carry [label](href) links; the renderer turns them into <a>.
   ============================================================ */

export type Link = { label: string; href: string }
/** Dates are 'YYYY-MM' or 'YYYY'; `to: null` means "present". */
export type Role = { title: string; grade?: string; from: string; to: string | null; note?: string }
export type Project = {
  id: string
  name: string
  kicker: string
  when?: string
  role: string
  summary: string
  points: string[]
  stack: string[]
  links: Link[]
  size: 'lg' | 'md'
}
export type Metric = { value: string; label: string }
export type Chapter = {
  id: string
  /** What the year rail and the chapter's date line say. */
  rail: string
  when: string
  /** Machine-readable start, for <time>; left out when no source dates it. */
  datetime?: string
  role: string
  title: string
  lead: string
  metrics: Metric[]
  hard?: string[]
  points: string[]
  outcome?: string
  tags: string[]
}
export type Activity = { what: string; where: string; when: string; detail?: string }
/** A blog post's tile. No date: the blog shows none (Naman, 1 Dec 2026); newest first by hand. */
export type Post = { title: string; href: string; description: string; tags: string[] }

const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.enlacey.app'

export const PERSON = {
  name: 'Naman Gururani',
  title: 'Data & Backend Engineer',
  employer: 'Barclays',
  location: 'India',
  home: 'Haldwani',
  email: 'gururaninaman@gmail.com',
  github: 'https://github.com/Naman-Gururani',
  githubHandle: 'Naman-Gururani',
  linkedin: 'https://www.linkedin.com/in/naman-gururani',
  linkedinHandle: 'in/naman-gururani',
  site: 'https://naman-gururani.github.io/',
  blog: 'https://naman-gururani.github.io/blog/',
  kicker: 'Software engineer from Haldwani',
  hello: 'hi, I’m Naman',
  headline: ['I like solving problems,', 'and I like building', 'things people use.'],
  story: [
    'I’m a software engineer from Haldwani, and I love writing code. Mostly I love the bit before it works, when a problem is still a mess and I get to figure it out.',
    'My day job is at Barclays. I work on the backend that tracks payments in real time.',
    `The rest of the time I build my own things. Back home there’s always a guy who knows a guy, so I built [Enlacey](${PLAY_STORE}), an app that finds you that guy. It’s live on Google Play.`,
    'I also turned this résumé into a little [pixel-art game](/play/), for anyone who’d rather play than read.',
  ],
  connect: 'If you’re building something of your own, or want to, I’d love to hear about it. I’m also open to new opportunities, so if you have one, email me.',
  openTo: ['backend', 'data', 'full-stack'],
  interests: [
    'Building apps end to end',
    'Backend & system design',
    'Problem solving',
    'Hackathons',
    'Starting something of my own',
    'Open source',
    'The gym',
  ],
} as const

/** The credential on the hero: only what a reader actually wants to know. */
export const CARD = {
  studied: { school: 'SRM Institute of Science and Technology', detail: 'B.Tech CSE · CGPA 9.63 / 10' },
  building: { label: 'Enlacey', href: PLAY_STORE, detail: 'live on Google Play' },
  openSource: { label: '3 PRs merged', href: '#p-oss', detail: 'Conductor · Docling' },
} as const

/** The Barclays roles, newest first. The game's cards read these. */
export const EXPERIENCE: { employer: string; place: string; roles: Role[] } = {
  employer: 'Barclays',
  place: 'India',
  roles: [
    { title: 'Data & Backend Engineer', grade: 'BA4', from: '2025', to: null, note: 'Promoted from BA3 to BA4' },
    { title: 'Data & Backend Engineer', grade: 'BA3', from: '2024-08', to: '2025', note: 'Full time, after the internship' },
    { title: 'DevOps Intern', from: '2023-06', to: '2023-08', note: 'Converted to a full-time offer' },
  ],
}

/** "Barclays, so far": the chapters that open as the reader scrolls. */
export const JOURNEY: Chapter[] = [
  {
    id: 'ch-intern',
    rail: '2023',
    when: 'Jun – Aug 2023',
    datetime: '2023-06',
    role: 'DevOps Intern · Barclays Global Service Center',
    title: 'My internship: an 8-hour wait down to real time',
    lead: 'Analysts were waiting up to 8 hours for process exceptions to reach their portal. I automated the whole path behind it.',
    metrics: [{ value: '8 h → live', label: 'how long analysts waited' }],
    points: [
      'Python and KornShell (KSH) scripts aggregate the exception data from Teradata tables into an organised format.',
      'An integration with the portal’s REST API loads it, so exceptions now show up in real time.',
      'OAuth 2.0 authentication secures the connection to the API, so sending requests and receiving responses is automated.',
    ],
    outcome: 'The internship turned into a full-time offer.',
    tags: ['Python', 'KornShell', 'Teradata', 'REST API', 'OAuth 2.0'],
  },
  {
    id: 'ch-platform',
    rail: '2024–25',
    when: 'Aug 2024 – 2025',
    datetime: '2024-08',
    role: 'Data & Backend Engineer · full time',
    title: 'Building a platform from day one',
    lead: 'My team was set up to move the bank’s corporate payments data off a legacy batch stack and onto one real-time platform in Java, and I was one of its first developers. The team has grown from about 10 people to 80 since. Streaming was new to all of us, and it’s harder than batch: you can’t rerun a stream overnight, so it has to recover from a failure without losing or doubling a payment.',
    metrics: [],
    points: [
      'My proof-of-concept Flink and Kafka Streams code became the template the team built its services on.',
      'My first big delivery was tokenising sensitive customer data in UK payment flows. Then I built the jurisdiction controls that decide where payment data may be processed.',
      'I set up dashboards and alerts on ELK and Snowflake that flag a service going down or using too much, and wrote the 60-step start-of-day checklist and the alert runbooks.',
      'Some bugs took real digging: duplicate records that came from how our shared framework behaved when pods rebalanced, a release that kept starting from the previous build’s checkpoint, and a cache connection that dropped about once an hour because credentials were rotating three layers down.',
      'I connected the bank’s approved AI coding assistant to our ticketing system, so a task goes from ticket to plan to code against a written spec.',
      'The stack was new to the whole team, so I ran three or four sessions on Java and streaming for 20 to 30 colleagues moving over from the old platform.',
      'Several recognitions on the bank’s internal recognition platform, from my team and from my internship team.',
    ],
    outcome: 'Promoted from BA3 to BA4 in March 2025.',
    tags: ['Java', 'Spring Boot', 'Kafka', 'Kafka Streams', 'Flink', 'ELK', 'Snowflake', 'AWS'],
  },
  {
    id: 'ch-lineage',
    rail: '2026',
    when: '2026',
    datetime: '2026',
    role: 'Data & Backend Engineer · BA4',
    title: 'The payment lineage engine',
    lead: 'Our platform takes payment data from about 20 source systems, and each one records a payment under its own ID. The lineage engine works out, live, which events belong to the same payment and rebuilds its whole journey. Showing that path is the main point of our platform: it’s built so clients and other teams can see where a payment went, and so the payments team can trace its whole life cycle in an incident, to fix the problem or prove nothing was lost. I designed it from a blank page and I own it end to end, and I’ve written up [how it works](https://naman-gururani.github.io/blog/tracing-a-payment-across-systems/).',
    metrics: [
      { value: '~20', label: 'source systems, by design' },
      { value: '100s of millions', label: 'payments a day, in testing' },
    ],
    hard: [
      'Events arrive out of order, and some arrive late.',
      'Two chains that looked unrelated can turn out to be one payment, and they have to be merged while new events keep coming in.',
      'One bad write corrupts a payment’s history.',
    ],
    points: [
      'An index from every ID to its payment lets each event find its chain in one lookup. When one event links two chains, they merge.',
      'Lua scripts update the live state in Redis atomically, and distributed locks guard every merge.',
      'A second tier on DynamoDB keeps what outlives the in-memory store.',
      'I gathered the requirements from several business analysts, built the cost model for approval, and ran system and performance testing with two partner teams.',
      'When it grew too big for one person, I split the remaining work among four teammates and kept the pieces fitting together.',
      'I also set up Snowflake’s Cortex AI to answer questions about our data, and wrote the queries it runs.',
      'This year I also built a connector that brings ISO 20022 payment messages from IBM MQ into Kafka. The framework team reused it as the base for their generic version.',
    ],
    tags: ['Flink', 'Kafka', 'Redis', 'Lua', 'DynamoDB', 'IBM MQ', 'ISO 20022'],
  },
  {
    id: 'ch-hackathon',
    rail: 'Hackathon',
    when: 'Along the way',
    role: 'Internal hackathon · team entry',
    title: 'A loan-rollover prototype in 24 hours',
    lead: 'Another team was rolling over loans and their interest payments by hand. In the bank’s internal hackathon, my team built a working prototype that does it automatically. We didn’t win, but that team’s director flew in from Glasgow to meet us about putting it into use.',
    metrics: [
      { value: '~95%', label: 'faster rollovers (estimate)' },
      { value: '~2,000 h', label: 'manual work saved a month (estimate)' },
    ],
    points: [],
    tags: [],
  },
]

export const PROJECTS: Project[] = [
  {
    id: 'enlacey',
    name: 'Enlacey',
    kicker: 'MY STARTUP · LIVE ON GOOGLE PLAY',
    when: '2026',
    role: 'Founder. I run the product and operations, sign up the first providers and approve every change; Claude Code writes most of the code.',
    summary:
      'I couldn’t find a good cook in Pune, and the listing apps take a big cut and set the price themselves. Back home in Haldwani it works on who you know: there’s always a guy who knows a guy. Enlacey is that, as an app: post any job, from a plumber or a cook to a teacher or a pandit, and verified people nearby accept it or send a quote.',
    points: [
      'Live on Google Play since October 2026, starting in Haldwani. A deliberately small first rollout so far: 27 providers, 70+ jobs done and about 50 downloads.',
      'The wider launch starts in December 2026, and the iPhone app is on its way.',
      'How it makes sure only one provider gets each job, and how its search copes with Hinglish, is on the blog.',
    ],
    stack: ['TypeScript', 'NestJS', 'PostgreSQL · PostGIS · pgvector', 'Redis · BullMQ', 'Expo · React Native', 'Next.js', 'AWS'],
    links: [
      { label: 'Google Play', href: PLAY_STORE },
      { label: 'enlacey.com', href: 'https://enlacey.com' },
      { label: 'One provider per job', href: 'https://naman-gururani.github.io/blog/exactly-one-provider-gets-the-job/' },
      { label: 'Hinglish search', href: 'https://naman-gururani.github.io/blog/searching-in-hinglish/' },
    ],
    size: 'lg',
  },
  {
    id: 'jarvis',
    name: 'Jarvis',
    kicker: 'MY AI MANAGER · IN DAILY USE',
    when: '2026',
    role: 'Built it for myself, with Claude Code',
    summary:
      'Between a full-time job, a startup and everything else, one part of my life kept quietly starving another. Jarvis is the manager I built to stop that: an AI agent on my laptop that I talk to on Telegram.',
    points: [
      'It plans my day with me each morning, checks in every four hours, reminds me to the minute and nudges me as deadlines get close.',
      'From my phone I can hand work to any of my Claude Code sessions and get their replies back. Voice notes get transcribed on the laptop.',
      'In daily use since late September 2026.',
    ],
    stack: ['Claude Code', 'Node.js', 'Telegram', 'Python', 'Claude cloud routines'],
    links: [],
    size: 'md',
  },
  {
    id: 'remindme',
    name: 'RemindMe',
    kicker: 'IN TESTING · ANDROID',
    when: '2026',
    role: 'Building it, with Claude Code',
    summary:
      'When I left home for college, my parents started travelling without me, and they expected me to keep calling while they were on the road. I kept forgetting. RemindMe does that check-in for families: during a trip the traveller’s phone asks every half hour if they’re all right, one tap tells the family, and if nobody answers, the family gets an alert with the live location.',
    points: [
      'It also flags a trip that goes off its route or stops too long, for anyone travelling alone.',
      'Started on 21 November 2026. It runs end to end on Android in testing; the first real family trip is still to come.',
    ],
    stack: ['React Native (Expo)', 'Cloudflare Workers · Durable Objects · D1', 'Firebase Cloud Messaging'],
    links: [],
    size: 'md',
  },
  {
    id: 'oss',
    name: 'Open source',
    kicker: '3 MERGED · 1 APPROVED · 2 IN REVIEW',
    when: '2026',
    role: 'Contributor',
    summary: 'I like fixing things in tools other people depend on.',
    points: [
      'Merged: Conductor, a regex that could hang on crafted input swapped for a linear scanner (a high-severity security fix, shipped in v3.32.5); Docling Java, async calls that can run on your own Executor (shipped in v0.7.0); Docling, LaTeX spacing around inline macros.',
      'Approved: Docling, a numbered-list bug in its PowerPoint reader where one empty paragraph pushed every later number up by one.',
      'In review: Apache Airflow, a KeyError for undeclared outlets; BullMQ, retrying a Postgres deadlock.',
    ],
    stack: ['Java', 'Python', 'TypeScript'],
    links: [
      { label: 'Conductor #1654', href: 'https://github.com/conductor-oss/conductor/pull/1654' },
      { label: 'Docling Java #691', href: 'https://github.com/docling-project/docling-java/pull/691' },
      { label: 'Docling #4340', href: 'https://github.com/docling-project/docling/pull/4340' },
      { label: 'Docling #5668', href: 'https://github.com/docling-project/docling/pull/5668' },
      { label: 'Airflow #77728', href: 'https://github.com/apache/airflow/pull/77728' },
      { label: 'BullMQ #5246', href: 'https://github.com/taskforcesh/bullmq/pull/5246' },
    ],
    size: 'md',
  },
  {
    id: 'fair',
    name: 'Naman’s World Fair',
    kicker: 'THIS RÉSUMÉ, AS A GAME',
    when: '2026',
    role: 'Designed and directed it; built spec-first with Claude Code',
    summary:
      'A pixel-art fairground: win a Wordle ticket at the gate, ride my career on a rollercoaster and pull projects out of a claw machine. Every game has a skip button, because nobody should need to be good at games to read a résumé.',
    points: ['Works on phones, with a guided walk to every attraction.'],
    stack: ['TypeScript', 'Phaser 3', 'Vite', 'Vitest'],
    links: [
      { label: 'Play it', href: '/play/' },
      { label: 'Source', href: 'https://github.com/Naman-Gururani/Naman-Gururani.github.io/tree/main/game' },
    ],
    size: 'md',
  },
  {
    id: 'healthcare',
    name: 'Healthcare Assistance (AI/ML)',
    kicker: 'FINAL-YEAR PROJECT',
    role: 'Team lead: I wrote the code and the presentation and ran the team. Supervised by Ms. Anjali Malik.',
    summary:
      'A chatbot that works out what a patient is asking, served through Flask, plus disease prediction with decision-tree and random-forest models. Meant as a second opinion for doctors.',
    points: [
      'Our paper on it was accepted after peer review at ICAC2N 2024, an IEEE conference.',
      'Graded O, the top grade. My teammates picked me to lead again after our minor project.',
    ],
    stack: ['Python', 'Flask', 'Decision trees · random forests'],
    links: [],
    size: 'md',
  },
  {
    id: 'flight',
    name: 'Flight Delay Predictor',
    kicker: 'MINOR PROJECT',
    role: 'Team lead, guided by Ms. Anjali Malik',
    summary: 'My minor project: decision-tree and random-forest models that predict flight delays from 2022 US flight data and the weather. I led the team, and it was graded O.',
    points: [],
    stack: ['Python', 'Decision trees · random forests'],
    links: [],
    size: 'md',
  },
]

export const EDUCATION = {
  school: 'SRM Institute of Science and Technology',
  /** As the degree certificate addresses the university; it names no campus,
   *  so this isn't called one (Naman, 22 Dec 2026). */
  place: 'Kattankulathur',
  degree: 'B.Tech, Computer Science and Engineering',
  from: '2020',
  to: '2024',
  completed: 'May 2024',
  cgpa: '9.63 / 10',
  sgpa: 'SGPA 10.00 / 10 in two semesters',
  rank: 'Top 5% of the university’s B.Tech CSE batch of 2020–2024, of more than 4,000 students',
  rankSource: 'Certified by the university’s Controller of Examinations',
  courses: [{ name: 'Database Management Systems', grade: 'O' }],
  certifications: [
    'NPTEL (IIT Madras): Programming, Data Structures and Algorithms using Python, Elite with silver medal, 2023',
    'NPTEL (IIT Kharagpur): Database Management System, Elite, 2022',
    '100xDevs: Full Stack Web Development, 2024',
  ],
} as const

/** The final-year project's paper: accepted, never published, so never listed as a publication. */
export const PUBLICATION = {
  title: 'Healthcare Assistance Using AIML',
  authors: 'Vishal Dubey, Manas Gangwar, Anjali Malik, Naman Gururani, Aneesh Tripathi',
  note: 'Accepted after peer review at ICAC2N 2024, an IEEE conference. Written up from the final-year project I led.',
} as const

export const COURSEWORK: string[] = [
  'Data Structures and Algorithms (DSA)',
  'Operating System (OS)',
  'Design and Analysis of Algorithms (DAA)',
  'Database Management System (DBMS)',
  'Computer Network (CN)',
  'Software Engineering and Project Management (SEPM)',
  'Object Oriented Programming (OOPS)',
  'Artificial Intelligence (AI)',
  'Network Security (NS)',
  'Advanced Programming Practices (APP)',
]

export const ACTIVITIES: Activity[] = [
  {
    what: 'Class representative',
    where: 'B.Tech CSE, SRM IST',
    when: '2020–2024',
    detail: 'For my section of 60, all four years: the go-between for the class and the faculty.',
  },
  {
    what: 'Technical core team',
    where: 'GeeksforGeeks student chapter, SRM IST',
    when: '2022–2023',
    detail: 'Ran club events.',
  },
  {
    what: 'Core member',
    where: 'CodeChef student chapter, SRM IST',
    when: 'B.Tech',
  },
  {
    what: 'Core team, management',
    where: 'Computer Society of India student chapter, SRM IST',
    when: '2021–2022',
  },
  {
    what: 'InnoHacks 2.0',
    where: 'KIET Group of Institutions, Ghaziabad',
    when: 'Apr 2023',
    detail: 'A 24-hour in-person hackathon. Ours was the only team from SRM.',
  },
  {
    what: 'Smart India Hackathon',
    where: 'India’s national student hackathon',
    when: '2023',
    detail: 'Took part with a team from SRM.',
  },
  {
    what: 'Project lead, twice',
    where: 'Minor and major projects, SRM IST',
    when: 'B.Tech',
    detail: 'Both graded O.',
  },
  {
    what: 'HelpUs Foundation',
    where: 'The charity my parents started in 2011',
    when: 'Volunteering',
    detail: 'It pays fees, books and food for orphaned and very poor students, more than 100 so far. I taught computers and English at my mother’s government school, which doesn’t teach them.',
  },
  {
    what: 'Tree planting and clean-up drives',
    where: 'With Barclays volunteers',
    when: 'Volunteering',
  },
]

export const SKILLS: { label: string; items: string[] }[] = [
  { label: 'Languages', items: ['Java', 'Python', 'TypeScript', 'SQL', 'C++'] },
  { label: 'Streaming', items: ['Apache Kafka', 'Kafka Streams', 'Apache Flink', 'IBM MQ'] },
  { label: 'Data', items: ['Redis', 'DynamoDB', 'PostgreSQL', 'Snowflake · Cortex AI', 'Teradata'] },
  { label: 'Backend & platform', items: ['Spring Boot', 'NestJS', 'AWS', 'Docker', 'Linux', 'ELK', 'Git'] },
  { label: 'How I work', items: ['Spec-first design', 'AI-assisted development'] },
  { label: 'Spoken', items: ['English', 'Hindi', 'Russian (beginner)'] },
]

export const POSTS: Post[] = [
  {
    title: 'Tracing a payment’s journey across many systems with no shared ID',
    href: 'https://naman-gururani.github.io/blog/tracing-a-payment-across-systems/',
    description: 'A payment passes through several systems, and each one knows it by a different ID. This is how a streaming service follows it from start to finish in real time, and what broke along the way.',
    tags: ['streaming', 'redis', 'kafka', 'distributed-systems'],
  },
  {
    title: 'Exactly one provider gets the job: first-accept-wins in Postgres',
    href: 'https://naman-gururani.github.io/blog/exactly-one-provider-gets-the-job/',
    description: 'How Enlacey makes sure that when a job goes out to ten providers at once, exactly one of them ends up with the booking, using four layers in plain Postgres.',
    tags: ['postgres', 'concurrency', 'typescript', 'enlacey'],
  },
  {
    title: 'Searching in Hinglish: typo-proof search in plain Postgres',
    href: 'https://naman-gururani.github.io/blog/searching-in-hinglish/',
    description: 'How Enlacey turns queries like plamber, nal theek karne wala and बिजली into the right trade with full-text, trigram and edit-distance matching in one Postgres database, and why its vector search is built but switched off.',
    tags: ['postgres', 'search', 'pgvector', 'enlacey'],
  },
  {
    title: 'Building a portfolio you can walk around',
    href: 'https://naman-gururani.github.io/blog/building-a-portfolio-thats-a-game/',
    description: 'Why my portfolio is a pixel-art world built with Phaser, and what one palette, a day/night cycle and a Skip button taught me about shipping.',
    tags: ['phaser', 'typescript', 'design'],
  },
]

/** The day the résumé's content last changed (v8.2). The footer shows the
 *  month; the structured data carries the day. */
export const UPDATED = '2026-12-22'
