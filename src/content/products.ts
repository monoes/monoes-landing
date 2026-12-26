/** Words on /product and the two product pages. Facts checked against Monomind 2.35.0 and Mono Agent 0.326.2 on 2026-12-25. */

export interface ProductContent {
  image: string;
  imageAlt: string;
  label: string;
  title: [string, string];
  sub: string;
  short: string;
  points: string[];
  install: string;
  installNote: string;
  reasonsTitle: [string, string];
  reasons: { title: string; fact: string; body: string }[];
  demoTitle: [string, string];
  demoBody: string;
  exampleTitle: [string, string];
  exampleBody: string;
  exampleName: string;
  example: string;
  recent: { title: string; body: string }[];
  limits: { title: string; body: string }[];
}

export const monomind: ProductContent = {
  image: "monomind",
  imageAlt: "A robot on two books directs a small crew building a model of connected wooden balls, while another files a card in a cabinet",
  label: "Monomind, free and open source",
  title: ["Give your coding assistant", "a memory and a map."],
  sub: "It remembers what you decided, sees what a change will break, and can bring a team. It works with Claude Code, Codex, OpenCode, Kimi Code and Antigravity.",
  short: "For people who build software with an AI assistant. It adds the things the assistant lacks: a memory between sessions, a map of your code, and a team that follows your rules.",
  points: ["Shows what a change will affect before it is made", "Remembers decisions from one session to the next", "Runs teams of agents within budgets and tool rules you set"],
  install: "$ npm install -g monomind\n$ cd your-project && monomind init\n$ monomind doctor --fix",
  installNote: "Needs Node 22.22 or newer. init finds the assistants on your machine and sets them up.",
  reasonsTitle: ["An assistant that forgets", "costs you every morning."],
  reasons: [
    {
      title: "It sees what a change will break",
      fact: "14 parsed languages",
      body: "Your code becomes a graph of functions, files and who calls what. Before an edit, the assistant can ask which callers are affected and which tests to run.",
    },
    {
      title: "It remembers",
      fact: "Stored in SQLite on your machine",
      body: "Decisions, conventions and dead ends survive the session. Search runs on a local model, with no cloud vector database and no extra API key.",
    },
    {
      title: "It reads your documents",
      fact: "19 file types, including PDF and Word",
      body: "Drop in notes, specs or contracts. When one is relevant to what you ask, the right excerpt is added to the prompt.",
    },
    {
      title: "It can bring a team, with limits",
      fact: "18+ agent runtimes",
      body: "Give each role its own tools, files and budget in one file. Shell commands and web access wait for your approval by default.",
    },
    {
      title: "It turns good habits into commands",
      fact: "40 workflows",
      body: "Plan, execute, review, debug, release. Ask for a review that repeats until there is nothing left to fix.",
    },
    {
      title: "You can read every line",
      fact: "Apache 2.0",
      body: "The source is public, and so is the full list of the network calls it makes and how to switch each one off.",
    },
  ],
  demoTitle: ["Watch a team", "take a feature to done."],
  demoBody: "A lead hands out the work, five specialists do it, and the feature ships. The roles are real; the run is an example.",
  exampleTitle: ["Ask before you edit:", "what will this touch?"],
  exampleBody: "Real output from a three-file sample project. One small tax function turns out to reach the checkout, two steps away, and nothing tests it. That is worth knowing before the edit.",
  exampleName: "Impact of one function",
  example: `$ monomind monograph build
$ monomind mcp exec -t monograph_impact -p '{"name":"applyTax"}'

[Function] src/tax.ts:applyTax
Blast radius: 2 symbols across 2 files
Risk: LOW (0.16)
Tests to run: none found by static analysis.
Callers (2, production first):
  src/invoice.ts:invoiceTotal  [depth 1]
  src/checkout.ts:checkout     [depth 2]`,
  recent: [
    { title: "Offline mode", body: "One setting stops Monomind's own network requests. Version 2.35." },
    { title: "Tests to run", body: "Impact results list the affected tests, closest first. Version 2.29." },
    { title: "Crash recovery for teams", body: "A checkpoint every minute, so a resumed run loses little. Version 2.29." },
    { title: "A much smaller install", body: "Down from 987 MB to about 244 MB. Heavy parts arrive on first use. Version 2.29." },
  ],
  limits: [
    { title: "You choose who sees your prompts", body: "Monomind keeps its own state on your machine. The assistant you connect sends prompts, code and any added excerpts to the model provider you picked." },
    { title: "Search sets itself up once", body: "First use downloads about 500 MB for the search runtime and 154 MB for its model. After that, search runs on your machine. You can turn automatic downloads off." },
    { title: "Give each team a budget", body: "Teams of agents use tokens from your plan, so set a limit before a long run. The sample team comes with a token limit; you can add a dollar limit." },
    { title: "Works with five assistants", body: "Claude Code gets every feature first. Codex, OpenCode, Kimi Code and Antigravity are tested every release, and more are on trial." },
  ],
};

export const monoAgent: ProductContent = {
  image: "mono-agent",
  imageAlt: "Robots run a wooden marble track: one loads envelopes, one checks an envelope at a gate, one collects finished parcels",
  label: "Mono Agent, free of charge",
  title: ["Work that runs itself,", "until it needs you."],
  sub: "Automate the reports, replies and updates you repeat every week. It runs on your own machine, uses the AI plan you already pay for, and stops for your approval wherever you put a gate.",
  short: "For anyone with work that repeats. It runs the steps on a schedule or a trigger, asks your AI agent where judgment helps, and holds the result until you approve it.",
  points: ["AI steps use the subscription you already have, with no credits to buy", "Edit, approve or reject before anything is sent", "400+ building blocks, from Gmail and Slack to Stripe and Postgres"],
  install: "$ curl -fsSL https://raw.githubusercontent.com/monoes/mono-agent/HEAD/install.sh | bash\n$ monoagentcli account login\n$ monoagentcli profile create work\n$ monoagentcli --profile work workflow templates run hello",
  installNote: "macOS and Linux. On Windows, download the .exe from the latest release. AI steps also need Monomind and Node.js, which doctor --fix can install.",
  reasonsTitle: ["Automation usually means", "another monthly bill."],
  reasons: [
    {
      title: "No second AI bill",
      fact: "0 AI credits",
      body: "Writing, sorting and summarising run on the agent you already use, such as Claude Code or Codex, with its own login and plan.",
    },
    {
      title: "Nothing goes out unseen",
      fact: "Approvals survive a restart",
      body: "Put a gate anywhere. You see the draft, change what you like, then approve or reject it. Unanswered items can expire on their own.",
    },
    {
      title: "Agents can't quietly message people",
      fact: "On by default",
      body: "When an AI agent tries to send a message, it becomes a card for you to approve.",
    },
    {
      title: "Your work stays with you",
      fact: "No analytics or usage counters",
      body: "Workflows, history and contacts live in one folder on your machine. Secrets are encrypted, and the key sits in your system keychain.",
    },
    {
      title: "It connects to what you use",
      fact: "400+ node types, 22 templates",
      body: "Google, Microsoft, Slack, GitHub, Notion, HubSpot, Salesforce, Stripe, Shopify, databases and plain HTTP. It can also use your own signed-in browser where there is no API.",
    },
    {
      title: "Little to install",
      fact: "One file, database included",
      body: "No Docker and no database server. Use the desktop editor, the command line, or let your coding agent build the workflow.",
    },
  ],
  demoTitle: ["Your morning briefing,", "ready at seven."],
  demoBody: "Every weekday it reads the news you follow, has your AI agent write a summary, and waits. You edit it over coffee, approve it, and it is sent.",
  exampleTitle: ["The part that matters:", "it waits for you."],
  exampleBody: "The briefing ships as a template. Put it in your profile, set your mail account, then switch it on. When a draft is ready, approve it here or in the desktop app.",
  exampleName: "Morning briefing",
  example: `$ monoagentcli workflow templates show morning_briefing

# every weekday at 7:00
#   read a news feed
#   your AI agent writes the briefing
#   PAUSE: you edit and approve
#   email it

$ monoagentcli --profile work hil list
$ monoagentcli --profile work hil approve <id>`,
  recent: [
    { title: "Bring your n8n workflows", body: "Import them and get a report of anything that didn't carry over." },
    { title: "Describe it in words", body: "Say what you want and get a first draft of the workflow." },
    { title: "More of the office", body: "Google Calendar, Docs and Forms, and Microsoft Excel, Teams and OneDrive." },
    { title: "Sub-workflows, forms and retries", body: "Reuse a workflow inside another, collect input, and recover from errors." },
  ],
  limits: [
    { title: "New features arrive fast", body: "It is on its way to version 1.0, so expect some changes between versions. You talk directly to the person who builds it." },
    { title: "Sign in with a free account", body: "Mono Agent checks your monoes.me sign-in, so it needs to be online at least once every 24 hours to keep working." },
    { title: "Free of charge today", body: "Mono Agent has a proprietary license and its source is not public. It is free for now and may be charged for later. Monomind is open source." },
    { title: "Runs while your machine is on", body: "Schedules and triggers work whenever the background service is running. Put it on a small server and it works day and night." },
  ],
};
