export const ARCH_VERSION = "0.326";
export const ARCH_DATE = "2026-12-25";

export const meta = {
  title: "Mono Agent Architecture",
  description:
    "How Mono Agent v0.326 works: a local-first workflow engine in one binary with 400+ node types, your own Chrome as the browser, AI on your installed agent CLIs, and a durable human-approval queue.",
  ogTitle: "Mono Agent Architecture: 400+ node types, one binary",
  ogDescription: "How Mono Agent works: engine, nodes, browser bridge, AI runtimes, storage and security.",
};

export const heroStats = [
  { value: "400+", label: "Node Types" },
  { value: "240+", label: "App Integrations" },
  { value: "650+", label: "Commands" },
  { value: "17", label: "Trigger Types" },
  { value: "50", label: "MCP Tools (read-only)" },
  { value: "0", label: "Telemetry" },
];

export interface Module {
  icon: string;
  name: string;
  description: string;
  tags: string[];
  color: string;
}

export const modules: Module[] = [
  {
    icon: "⚡",
    name: "Workflow Engine",
    description:
      "Runs each workflow as a graph and rejects cycles before anything starts. It handles schedules, webhooks, retries, sub-workflows and error workflows. A waiting run survives a restart.",
    tags: ["graph runs", "17 triggers", "sub-workflows", "durable waits"],
    color: "#C8A97E",
  },
  {
    icon: "🧩",
    name: "Nodes",
    description:
      "400+ node types, 247 of them app integrations. `monoagentcli ref node <type>` shows the settings and an example for each one, and it works offline.",
    tags: ["400+ types", "built-in reference"],
    color: "#A07840",
  },
  {
    icon: "🎬",
    name: "Browser Automations",
    description:
      "Recorded or packaged steps that replay in your browser without a model call. Social automations are official library packages. You add them with `library install automation <id>`.",
    tags: ["recorder", "library packages"],
    color: "#B8956A",
  },
  {
    icon: "🌐",
    name: "Browser Bridge",
    description:
      "Mono Agent drives the Chromium browser you already use through the MonoAgent Bridge extension. The connection stays on your machine and needs a pairing secret. There is no headless fallback.",
    tags: ["your own browser", "extension bridge", "no headless fallback"],
    color: "#8B7355",
  },
  {
    icon: "🧠",
    name: "AI and Orgs",
    description:
      "No built-in text-AI provider and no stored text-AI keys. AI steps go through the monomind runner to an agent CLI you already have installed and signed in to. The same layer runs agent orgs and org chat.",
    tags: ["agent runtimes", "monomind runner", "org chat"],
    color: "#C8A97E",
  },
  {
    icon: "🗄",
    name: "Storage and Secrets",
    description:
      "Workflows, runs and records live in a SQLite database under ~/.monoagent. Secrets use AES-256-GCM with a separate vault per profile. The key that protects them sits in the OS keyring.",
    tags: ["SQLite", "AES-256-GCM", "OS keyring"],
    color: "#B8956A",
  },
  {
    icon: "🔌",
    name: "APIs",
    description:
      "An MCP server for AI agents, a REST server on 127.0.0.1:9322 with an OpenAPI spec, and an OpenAI-compatible /v1 API over your installed agent CLIs.",
    tags: ["MCP", "REST + OpenAPI", "OpenAI-compatible"],
    color: "#A07840",
  },
  {
    icon: "🖥",
    name: "Desktop App",
    description:
      "A desktop app in English and Spanish. It covers workflows, tasks, people, applications, communications, documents, orgs, the vault, logs and settings.",
    tags: ["macOS", "Linux", "Windows"],
    color: "#8B7355",
  },
  {
    icon: "📋",
    name: "Tasks, Library, Account",
    description:
      "Each profile has a task board that you and AI agents share. The monoes.me library holds workflows, orgs and automations. A free monoes.me sign-in is required, and it keeps working for up to 24 hours offline.",
    tags: ["task board", "library", "sign-in required"],
    color: "#C8A97E",
  },
];

export interface Step {
  num: string;
  color: string;
  title: string;
  body: string;
  code: string | null;
}

export const executionFlow: Step[] = [
  {
    num: "1",
    color: "#C8A97E",
    title: "Trigger",
    body: "A run starts from the CLI, the desktop app, an MCP tool or the HTTP API. It can also start from a schedule, a webhook, a form, a chat page, a queue message, a database change or a local file. Automatic triggers only fire while `monoagentcli daemon` is running.",
    code: null,
  },
  {
    num: "2",
    color: "#B8956A",
    title: "Check and queue",
    body: "The engine loads the graph, rejects cycles and queues the run. It runs at most 3 workflows at once by default. `workflow validate` runs the checks without saving or running anything.",
    code: "monoagentcli --profile work workflow validate <id>",
  },
  {
    num: "3",
    color: "#A07840",
    title: "Run the graph",
    body: "Steps run in graph order, and merge nodes wait for their inputs. A workflow can opt in to running its parallel branches at the same time. A disabled node is skipped.",
    code: null,
  },
  {
    num: "4",
    color: "#8B7355",
    title: "Expressions",
    body: "Text settings can contain template expressions. `$json` is the current item, `$node[\"Name\"].json.field` reads another step's first output item, and `$workflow.id` and `$execution.id` are available. `$env.VAR` resolves to empty unless MONOAGENT_ALLOW_ENV_TEMPLATES=1.",
    code: `{{$json.username}}
{{$node["Search"].json.title}}
{{upper $json.name}} {{default "n/a" $json.email}}`,
  },
  {
    num: "5",
    color: "#C8A97E",
    title: "Run each step",
    body: "App and HTTP steps call their service directly. Browser steps go through the extension to your own browser. AI steps such as `agent.ask` go to your agent CLI.",
    code: null,
  },
  {
    num: "6",
    color: "#B8956A",
    title: "Human approval",
    body: "`core.human_in_loop` holds each item in a queue that survives restarts, and the run shows WAITING. You approve or reject it from the CLI or the desktop app. You choose which fields can be edited, and you can set a timeout. An expired item counts as rejected.",
    code: "monoagentcli --profile work hil list",
  },
  {
    num: "7",
    color: "#A07840",
    title: "Errors",
    body: "Each node has an `on_error` policy: stop, continue, skip, or an error branch. A run with non-fatal failures finishes as SUCCESS_WITH_ERRORS. An error workflow can react to failed runs.",
    code: null,
  },
  {
    num: "8",
    color: "#8B7355",
    title: "History and retry",
    body: "Each run keeps the status and items of every step. Every change to a workflow is saved as a version, and a waiting run resumes on the version it started with. `workflow retry` runs a finished execution again with the same trigger data.",
    code: null,
  },
];

export const nodeGroups = [
  { category: "App integrations", count: 247, examples: ["AWS S3", "Azure Storage", "ActiveCampaign", "Affinity", "Anthropic API", "Gemini API"], color: "#B8956A" },
  { category: "Services and messaging", count: 30, examples: ["GitHub", "Google Sheets", "Gmail", "HubSpot", "Salesforce", "Notion", "Slack", "Telegram", "WhatsApp"], color: "#A07840" },
  { category: "Data, images and files", count: 28, examples: ["spreadsheet", "markdown", "html", "xml", "crypto", "resize", "crop", "remove_background"], color: "#C8A97E" },
  { category: "AI, vectors and browser", count: 26, examples: ["agent.ask", "ai.choose", "ai.guardrails", "vector.store", "vector.embed", "browser.read"], color: "#8B7355" },
  { category: "Databases, queues, HTTP and systems", count: 23, examples: ["Postgres", "MySQL", "MongoDB", "Redis", "Snowflake", "Kafka", "HTTP request", "GraphQL", "SSH"], color: "#A07840" },
  { category: "Core and control", count: 22, examples: ["if", "switch", "merge", "code", "wait", "form", "execute_workflow", "human_in_loop"], color: "#C8A97E" },
  { category: "Triggers", count: 17, examples: ["schedule", "webhook", "form", "chat", "kafka", "mqtt", "postgres", "local_file"], color: "#8B7355" },
  { category: "Orgs, people and records", count: 16, examples: ["org.run", "org.ask", "people", "applications", "publication.register", "documents.render", "mcp.call"], color: "#B8956A" },
];

export interface Fact {
  badge: string;
  color: string;
  title: string;
  body: string;
}

export const browserFacts: Fact[] = [
  {
    badge: "01",
    color: "#8B7355",
    title: "Your own browser, through an extension",
    body: "Pages open only through the MonoAgent Bridge extension, in any Chromium browser. The connection is local, on 127.0.0.1:9222, and needs a pairing secret. `extension pair` sets it up and `extension reset` revokes it. If the extension is not connected, browser steps fail. There is no headless fallback.",
  },
  {
    badge: "02",
    color: "#B8956A",
    title: "The extension asks for broad access",
    body: "At install it asks for access to all sites, plus the debugger, cookies, tabs and scripting permissions. It needs these to work on the pages you automate. You load it unpacked, in the browser's developer mode.",
  },
  {
    badge: "03",
    color: "#A07840",
    title: "Profiles and browsers",
    body: "Several Mono Agent profiles can share one browser, or you can give a profile its own. `extension browsers` lists the connected browsers and the profiles each one runs.",
  },
  {
    badge: "04",
    color: "#8B7355",
    title: "The extension also feeds the task board",
    body: "You can add a selection or a whole page to your task board from the browser.",
  },
];

export const aiFacts: Fact[] = [
  {
    badge: "01",
    color: "#C8A97E",
    title: "No built-in provider, no stored text-AI keys",
    body: "Text-AI steps run through the separate monomind runner on an agent CLI you already have installed and signed in to. Examples are Claude Code, Codex, OpenCode, Antigravity, Grok and Copilot. The runner needs Node.js.",
  },
  {
    badge: "02",
    color: "#B8956A",
    title: "Some nodes do use a key",
    body: "Jev, Hugging Face and the vector nodes can use keys that you store in the encrypted vault. Jev makes typed decisions such as classification and element picking. It never writes text.",
  },
  {
    badge: "03",
    color: "#A07840",
    title: "Vector search and evaluations",
    body: "`vector.store` works with databases such as Qdrant, Pinecone and pgvector, and `vector.embed` makes the embeddings. `workflow evaluate` runs a workflow once per dataset row and scores it.",
  },
  {
    badge: "04",
    color: "#8B7355",
    title: "An OpenAI-compatible API over your agent CLIs",
    body: "`httpapi` and `daemon` serve /v1/models, /v1/chat/completions and /v1/images/generations on 127.0.0.1:9322. Each profile has its own API keys. The API needs TLS beyond loopback.",
  },
  {
    badge: "05",
    color: "#C8A97E",
    title: "Coder mode is off by default",
    body: "Coder chats can run any command and change any file without asking. They stay off until you run `coder enable --yes-i-understand` yourself.",
  },
  {
    badge: "06",
    color: "#B8956A",
    title: "Old AI nodes fail with a hint",
    body: "`ai.chat`, `ai.extract`, `ai.classify`, `ai.transform`, `ai.agent`, `ai.embed` and `service.openrouter` are deprecated and no longer run. Use `agent.ask`, `ai.choose` or `vector.embed`.",
  },
];

export const surfaceFacts = [
  { label: "CLI", value: "650+ commands", desc: "54 command groups, including `workflow`, `node`, `org`, `agent`, `task`, `people`, `library`, `daemon` and `mcp`. `ref` is a built-in offline reference." },
  { label: "Daemon", value: "Keeps triggers alive", desc: "`daemon` serves the triggers of every active workflow in all profiles. `daemon install` starts it at login. It runs nothing until you sign in." },
  { label: "MCP", value: "50 / 124 tools", desc: "50 read-only tools, and 124 with `--allow-mutations`. `--tasks-only` serves just the task board." },
  { label: "HTTP API", value: "127.0.0.1:9322", desc: "A REST server with an OpenAPI spec. It is read-only unless you allow changes. The webhook server listens on 127.0.0.1:9321." },
  { label: "Orgs", value: "Via monomind", desc: "Design agent orgs with sections, budgets and documents, then talk to them in org chat." },
  { label: "Task board", value: "Shared with agents", desc: "Tasks move through inbox, ready, in progress, review and done. An agent takes a ready task and hands it back for your review." },
  { label: "Library", value: "monoes.me", desc: "`library list | install | publish | update` for workflows, orgs and automations. Browsing needs a sign-in." },
  { label: "Distribution", value: "One static binary", desc: "CLI for macOS and Linux on arm64 and amd64, and for Windows on amd64. Desktop app for macOS arm64, Linux amd64 and Windows amd64. `update` checks the download's checksum." },
];

export const securityFacts: Fact[] = [
  {
    badge: "01",
    color: "#8B6914",
    title: "Secrets are encrypted per profile",
    body: "Secrets use AES-256-GCM. The key lives in the OS keyring (Keychain, Credential Manager or Secret Service). A file-based key is opt-in with MONOAGENT_ALLOW_FILE_KEYRING=1.",
  },
  {
    badge: "02",
    color: "#8B7355",
    title: "Everything listens on loopback",
    body: "The extension bridge (9222), webhook server (9321) and HTTP API (9322) bind to 127.0.0.1 by default. The bridge also needs a pairing secret.",
  },
  {
    badge: "03",
    color: "#B8956A",
    title: "Messages from agents wait for you",
    body: "When an agent tries to send a message, it waits as an approval card by default. Likes, reactions and general HTTP or code steps are not held, and coder mode can turn the cards off.",
  },
  {
    badge: "04",
    color: "#A07840",
    title: "No analytics",
    body: "No analytics, no usage counters and no device identifier. Mono Agent contacts monoes.me to sign you in and to check for updates. Crash reports stay on your machine unless you opt in to sending them.",
  },
  {
    badge: "05",
    color: "#8B6914",
    title: "What does leave your machine",
    body: "Agent CLIs send prompts to their own model providers. Workflows send data to the services you connect. Browser automations talk to the sites you point them at. Library browsing and installs call monoes.me.",
  },
  {
    badge: "06",
    color: "#8B7355",
    title: "Early software",
    body: "Mono Agent is pre-1.0 and has a single maintainer. Its source is not public. The macOS app is ad hoc signed and the Windows builds are unsigned, so your system may warn you.",
  },
];

export const benchmarks = [
  { op: "Expression eval (simple / nested / fallback)", val: "6.8 / 9.0 / 19.4 µs" },
  { op: "Workflow save, 100 nodes and 200 edges", val: "4.65 ms" },
  { op: "Workflow load, 100 nodes and 200 edges", val: "2.73 ms" },
  { op: "Workflow list (cached / uncached)", val: "2.69 / 27 ms" },
  { op: "core.set over 1,000 items", val: "8.9 ms" },
  { op: "core.filter over 1,000 items", val: "16.8 ms" },
  { op: "core.code over 1,000 items", val: "13.2 ms" },
  { op: "Redact 1,000 items", val: "29.5 ms" },
];

export const benchmarkNote =
  "Measured on an Apple M2 on 2026-09-01. Treat them as illustrative, since they come from one machine and an earlier version. We have no measured figures for browser clicks, model calls or webhooks here.";
