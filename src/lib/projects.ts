export interface CLIGroup {
  title: string;
  description?: string;
  commands: string[];
}

export interface CLISectionData {
  binary: string;
  intro: string;
  aiNote: string;
  groups: CLIGroup[];
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  repo: string;
  language: string;
  accent: string;
  number: string;
  features: { icon: string; title: string; description: string }[];
  install: { command: string; output?: string }[];
  cli?: CLISectionData;
  /** Still published and documented, but no longer shown among the products. */
  unlisted?: true;
}

export const projects: Project[] = [
  {
    id: "monomind",
    name: "Monomind",
    slug: "monomind",
    tagline: "Gives your AI coding assistant a memory, a map of your code and a team.",
    description:
      "An open-source (Apache-2.0) CLI and MCP server for Claude Code, Codex, OpenCode, Kimi Code and Antigravity. It adds persistent memory in local SQLite, a knowledge graph of your codebase, search over your own documents, and teams of agents that work within tool rules and budgets you set. Monomind keeps its state on your machine; the AI tools you connect send prompts and code to their model providers.",
    repo: "monoes/monomind",
    language: "TypeScript",
    accent: "#8B6914",
    number: "01",
    features: [],
    install: [],
    cli: {
      binary: "monomind",
      intro: "",
      aiNote: "",
      groups: [
        {
          title: "Setup and health",
          description: "Install into a project and check it.",
          commands: ["monomind init", "monomind init --target codex", "monomind mcp verify", "monomind doctor --fix"],
        },
        {
          title: "Agent teams",
          description: "Create a team, preview its briefing, then run it.",
          commands: [
            "monomind org create blog --template content-team --goal \"3 posts/week\"",
            "monomind org validate blog",
            "monomind org run blog --dry-run",
            "monomind org run blog --task \"weekly report\"",
            "monomind org questions blog",
            "monomind org stop blog",
          ],
        },
        {
          title: "Memory",
          description: "Store and find what was decided.",
          commands: [
            "monomind memory store --key \"auth\" --value \"JWT with refresh\" --namespace patterns",
            "monomind memory search -q \"authentication patterns\"",
          ],
        },
        {
          title: "Your documents",
          description: "Index and search them on your machine.",
          commands: ["monomind doc ingest ./notes", "monomind doc search -q \"pricing notes\"", "monomind doc list"],
        },
        {
          title: "Code graph",
          description: "Build the map and keep it fresh.",
          commands: ["monomind monograph build", "monomind monograph stats", "monomind monograph watch"],
        },
        {
          title: "Picking and security",
          description: "Find the right agent for a task, and scan the project.",
          commands: ["monomind pick -t \"fix the login bug\"", "monomind security scan"],
        },
      ],
    },
  },
  {
    id: "mono-agent",
    name: "Mono Agent",
    slug: "mono-agent",
    tagline: "Runs your repeating work on your own machine, and waits for you before anything goes out.",
    description:
      "Workflow automation on your own machine, with no AI credits to buy: AI steps run on the agent CLI you already pay for (Claude Code, Codex and others). Build workflows from 400+ node types in a visual desktop editor, from the command line or through its MCP server, and put a human approval step in front of anything that leaves your machine. Free of charge for now under a proprietary license; a monoes.me sign-in is required.",
    repo: "monoes/mono-agent",
    language: "Go",
    accent: "#C8A97E",
    number: "02",
    features: [],
    install: [],
    cli: {
      binary: "monoagentcli",
      intro: "",
      aiNote: "",
      groups: [
        {
          title: "Workflows",
          description: "Import, check, run and switch on.",
          commands: [
            "monoagentcli workflow templates list",
            "monoagentcli --profile work workflow import --file flow.json",
            "monoagentcli --profile work workflow validate <id>",
            "monoagentcli --profile work workflow run <id> --json",
            "monoagentcli --profile work workflow activate <id>",
          ],
        },
        {
          title: "Approvals",
          description: "See what is waiting for you, and decide.",
          commands: [
            "monoagentcli --profile work hil list",
            "monoagentcli --profile work hil approve <id>",
            "monoagentcli --profile work hil reject <id>",
          ],
        },
        {
          title: "AI agents",
          description: "Find the agents on your machine, or let them use Mono Agent.",
          commands: ["monoagentcli agent scan --installed", "monoagentcli mcp"],
        },
        {
          title: "Node types",
          description: "Look up any building block, offline.",
          commands: ["monoagentcli node list", "monoagentcli node schema core.if", "monoagentcli ref node core.human_in_loop"],
        },
        {
          title: "Secrets and connections",
          description: "Encrypted, one vault per profile.",
          commands: ["monoagentcli --profile work secret add --kind secret --name smtp", "monoagentcli --profile work connect list"],
        },
        {
          title: "Profiles and schedules",
          description: "Keep clients apart, and keep timers running.",
          commands: ["monoagentcli profile create work", "monoagentcli daemon", "monoagentcli daemon install"],
        },
      ],
    },
  },
  {
    id: "mono-clip",
    unlisted: true,
    name: "MonoClip",
    slug: "mono-clip",
    tagline: "Your clipboard, with a memory",
    description:
      "Cross-platform (macOS, Windows, Linux). AI-ready. ~8MB binary. A blazing-fast clipboard manager that lives in your menu bar with AI integration via MCP server.",
    repo: "monoes/mono-clip",
    language: "Rust",
    accent: "#B8956A",
    number: "03",
    features: [
      {
        icon: "📋",
        title: "Smart Folders",
        description:
          "Auto-categorize clips into custom folders with global shortcut routing.",
      },
      {
        icon: "🔍",
        title: "Instant Search",
        description:
          "Full-text search across your entire clip history in milliseconds.",
      },
      {
        icon: "🖼️",
        title: "Rich Capture",
        description:
          "Images, file paths, code snippets, all with thumbnails.",
      },
      {
        icon: "🤖",
        title: "AI-Ready CLI",
        description:
          "MCP server for Claude Desktop, Cursor, and Windsurf integration.",
      },
      {
        icon: "📌",
        title: "Pin & Persist",
        description: "Pin important clips that survive cleanup cycles.",
      },
      {
        icon: "🪶",
        title: "~8MB Binary",
        description:
          "Native Tauri + Rust. ~30MB RAM vs 150MB+ for Electron alternatives.",
      },
    ],
    install: [
      { command: "brew install monoclip", output: "✓ MonoClip installed" },
      {
        command: "mclip status",
        output: "✓ Clipboard watching · 0 clips",
      },
    ],
    cli: {
      binary: "mclip",
      intro:
        "mclip installs automatically with the app and gives your terminal and AI assistants direct access to your clipboard history. Pipe clips into commands, search across history, and manage folders from any script.",
      aiNote:
        "Run mclip mcp to start a JSON-RPC stdio server that exposes your clipboard as native AI tools. Add it to Claude Desktop, Cursor, or Windsurf config once and your AI assistant can read, search, pin, and organize clips without leaving the chat.",
      groups: [
        {
          title: "Clips",
          description: "Read and manage clipboard history.",
          commands: [
            "mclip list                    # recent inbox",
            "mclip list --folder Work      # by folder",
            "mclip list --search http      # full-text search",
            "mclip add \"text\"              # add a clip",
            "mclip get <id>                # print raw content",
            "mclip get <id> | pbcopy       # pipe to clipboard",
            "mclip remove <id>             # delete",
            "mclip pin <id>                # pin (survives cleanup)",
          ],
        },
        {
          title: "Folders",
          description: "Organize clips into named folders with optional global shortcuts.",
          commands: [
            "mclip folder list",
            "mclip folder add \"Code Snippets\"",
            "mclip folder remove \"Old Folder\"",
            "mclip add \"text\" --folder \"Code Snippets\"",
          ],
        },
        {
          title: "AI Integration",
          description: "Give AI assistants native access to your clipboard.",
          commands: [
            "# Copy AI context for any chat UI:",
            "mclip context",
            "",
            "# Start MCP server for Claude/Cursor/Windsurf:",
            "mclip mcp",
            "",
            "# Available MCP tools:",
            "# list_clips · add_clip · get_clip",
            "# remove_clip · pin_clip · unpin_clip",
            "# list_folders · create_folder · delete_folder",
          ],
        },
      ],
    },
  },
  {
    id: "monotask",
    unlisted: true,
    name: "MonoTask",
    slug: "monotask",
    tagline: "P2P kanban. No server. No account. No nonsense.",
    description:
      "Local-first kanban built in Rust. Boards live in SQLite, synced via Automerge CRDTs over iroh QUIC. Concurrent edits merge automatically, no server required. Share Spaces with Ed25519-signed invite tokens. Nothing phones home.",
    repo: "monoes/monotask",
    language: "Rust",
    accent: "#A07840",
    number: "04",
    features: [
      {
        icon: "🔗",
        title: "Automerge + iroh",
        description: "Automerge CRDTs for conflict-free edits, synced over iroh QUIC. Fast, encrypted, NAT-traversing.",
      },
      {
        icon: "🌐",
        title: "Spaces",
        description:
          "Shared workspaces with cryptographic invite, revoke, and kick flows. Works offline.",
      },
      {
        icon: "🃏",
        title: "Full Kanban",
        description:
          "Boards, Columns, Cards, Subtasks, Checklists, Comments, and Custom fields.",
      },
      {
        icon: "📱",
        title: "QR Invites",
        description:
          "Generate QR codes for invite tokens. Scan to join, no account required.",
      },
      {
        icon: "🖥️",
        title: "Desktop + CLI",
        description:
          "Tauri v2 native app plus a full CLI with --json output for scripting and AI agents.",
      },
      {
        icon: "💬",
        title: "P2P Chat",
        description:
          "Per-space chat via Automerge, synced peer-to-peer. No relay server.",
      },
    ],
    install: [
      { command: "brew install monotask", output: "✓ MonoTask installed" },
      {
        command: 'monotask board create "My Project"',
        output: "✓ Board created · ID: abc123",
      },
    ],
    cli: {
      binary: "monotaskcli",
      intro:
        "Every feature in the desktop app is fully scriptable with monotaskcli. All commands support --json output for machine-readable results, making it a natural fit for AI agent pipelines, shell scripts, and CI workflows.",
      aiNote:
        "Run monotaskcli ai-help to get the full command catalog with JSON schemas formatted for AI ingestion. Drop it into a system prompt and your AI agent can create boards, move cards, sync GitHub issues, and manage spaces without any additional tooling.",
      groups: [
        {
          title: "Profile & Identity",
          description: "Ed25519 identity stored locally. Import from an existing SSH key.",
          commands: [
            "monotaskcli profile show",
            "monotaskcli profile set-name \"Ada\"",
            "monotaskcli profile import-ssh-key",
          ],
        },
        {
          title: "Spaces",
          description: "Shared workspaces with cryptographic invite and member management.",
          commands: [
            "monotaskcli space create \"Team Alpha\"",
            "monotaskcli space list",
            "monotaskcli space invite generate <space-id>",
            "monotaskcli space join <token>",
            "monotaskcli space members list <space-id>",
            "monotaskcli space members kick <space-id> <pubkey>",
          ],
        },
        {
          title: "Boards",
          description: "Boards live inside a Space. Undo/redo stack included.",
          commands: [
            "monotaskcli board create \"Sprint 1\" --space <id> --json",
            "monotaskcli board list --json",
            "monotaskcli board rename <id> \"New Name\"",
            "monotaskcli board undo <id>",
            "monotaskcli board redo <id>",
          ],
        },
        {
          title: "Cards",
          description: "Full CRUD plus properties, labels, comments, subtasks, and links.",
          commands: [
            "monotaskcli card create <board> <col> \"Fix the thing\" --json",
            "monotaskcli card list <board> --json",
            "monotaskcli card move <board> <card> <to-col>",
            "monotaskcli card set-priority <board> <card> high",
            "monotaskcli card set-due-date <board> <card> 2025-12-31",
            "monotaskcli card comment add <board> <card> \"LGTM\"",
            "monotaskcli card attach-image <board> <card> image.png",
          ],
        },
        {
          title: "External Sync",
          description: "Two-way sync with GitHub Issues, Linear, and email CRM.",
          commands: [
            "# GitHub Issues sync",
            "monotaskcli github sync <board-id>",
            "",
            "# Linear Issues sync",
            "monotaskcli linear sync <board-id>",
            "",
            "# Email CRM (Gmail / Outlook / IMAP)",
            "monotaskcli mail sync <board-id>",
          ],
        },
        {
          title: "P2P Sync Daemon",
          description: "Start the iroh QUIC sync daemon to share boards with peers.",
          commands: [
            "monotaskcli sync                  # foreground",
            "monotaskcli sync --detach          # background",
            "monotaskcli sync --status          # check running",
            "monotaskcli sync --stop            # stop daemon",
            "monotaskcli sync --peer <addr>     # connect to peer",
          ],
        },
      ],
    },
  },
];

/** The products we show: Monomind and Mono Agent. */
export const listedProjects = projects.filter((p) => !p.unlisted);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
