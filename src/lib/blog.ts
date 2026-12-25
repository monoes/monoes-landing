export interface BlogAuthor {
  name: string;
  role: string;
  avatar: string;
}

export interface BlogImage {
  src: string;
  alt: string;
  caption: string;
}

export interface BlogCodeBlock {
  language: string;
  code: string;
  filename?: string;
}

export interface BlogQuote {
  text: string;
  author?: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  subheading?: string;
  paragraphs: string[];
  image?: BlogImage;
  codeBlock?: BlogCodeBlock;
  quote?: BlogQuote;
  keyTakeaways?: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: BlogAuthor;
  tags: string[];
  featured?: boolean;
  coverImage: BlogImage;
  content: {
    introduction: string[];
    sections: BlogSection[];
    conclusion: string[];
  };
}

export const BLOG_POSTS: BlogPost[] = [
  // --- REPUTATION PANEL (2026-10-22): a three-vendor org that profiles a public figure ---
  {
    slug: "reputation-panel-org",
    title: "Reputation Panel: Three Model Vendors Score a Public Figure Blind, Then Argue",
    subtitle: "A twelve-role monomind org that gathers positive, negative and neutral evidence about a public figure, audits it, has Claude, Codex and Gemini score it independently, and refuses to collapse the result into one number. We ran it on Donald Trump four times. Here is the design, the result, and everything that went wrong.",
    excerpt: "One model asked 'is this person good?' gives you a confident paragraph. We wanted a profile: evidence tiers, hard gates, three vendors scoring blind, a red team, a debate, and an explicit list of what could not be scored. This is how the Reputation Panel org works, what it said about its first subject, and why you should read that output with care.",
    date: "October 22, 2026",
    readTime: "14 min read",
    tags: ["Orgs", "Multi-Agent", "Research", "Monomind"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/reputation-panel-cover.jpg",
      alt: "Three glowing orbs in amber, pale gold and bronze connected by fine gold lines around a floating stack of translucent evidence documents, with a faint balance-scale outline on a dark espresso background",
      caption: "Three vendors, one dossier, scored blind and then compared.",
    },
    content: {
      introduction: [
        "Ask a single model whether a public figure is a good person and you get a fluent, balanced-sounding paragraph that hides every decision that mattered: which sources it trusted, what it weighted, what it quietly skipped. We wanted the opposite. A repeatable process where the evidence is collected on purpose from both sides, audited, scored against a written rubric by models from different vendors that cannot see each other's answers, and published with the disagreements left in.",
        "That is the Reputation Panel, a twelve-role org for monomind's org runtime. It is published in the monoes.me org gallery, and its first full result, a report on Donald Trump, is attached to the listing as a run. This post explains the rubric, the pipeline, what four runs taught us about running cross-vendor orgs, what the first result says and does not say, and a second, unrun redesign built on sections.",
        "A caution up front, repeated at the end: the output is an AI synthesis of public sources. It is not a finding of fact, it is not a verdict on a person, and its evidence base for the first subject is thin in places. We name the subject because the point of the exercise was a real, heavily documented figure, and we show the weak spots because they matter as much as the scores.",
      ],
      sections: [
        {
          id: "rubric",
          heading: "1. A Profile, Not a Number",
          subheading: "Four axes, a 0-5 scale, evidence tiers, and four hard gates",
          paragraphs: [
            "The rubric groups dimensions into four axes: character (relational integrity, treatment of power asymmetry, accountability, consistency of values), impact (value creation versus extraction, prosocial contribution), business success (wealth provenance, realized outcomes, skill versus luck, counterparty record, claim credibility, durability) and personal life, limited to the figure's own documented conduct and disclosed health.",
            "Each dimension is scored 0 to 5, where 0 is severe repeated documented misconduct with no mitigation, 3 is a mixed or ordinary record, and 5 is consistently exemplary. Every score carries a confidence. Insufficient evidence is a legitimate answer and is never converted to a zero.",
            "Evidence is tiered: 1 for court, regulator or filing; 2 for audited or registry data; 3 for a named first-hand account; 4 for reputable press; 5 for anonymous, self-published or social material. Four hard gates cap affected dimensions at 2 out of 5: adjudicated fraud or financial crime, abuse or harassment found by a court or regulator, proven fabrication of wealth or track-record claims, and a serious regulatory sanction for uncompensated harm.",
            "The final score per dimension is the median of the round-two scores across the seats. Spread is the min-max range, and a dimension is flagged contested at a spread of 2 or more. There is deliberately no composite score. Collapsing a dozen separate judgments into one number is exactly the step that makes this kind of exercise misleading.",
          ],
          keyTakeaways: [
            "Scores come with confidence, spread and the claim ids behind them.",
            "'Insufficient evidence' is an answer; it is never scored as 0.",
            "Gates cap, they do not add: every gated dimension here already scored 2 or lower, so no cap changed a number.",
          ],
        },
        {
          id: "personal-rules",
          heading: "2. Rules for the Personal Life Axis",
          subheading: "What is in scope, and what is not",
          paragraphs: [
            "The personal axis is where a system like this can do real harm, so the rules are written into the rubric and enforced by the auditor. Only the figure's own documented conduct is scored. Children are never scored or profiled. Health counts only if the figure disclosed it or it is credibly reported, and no role makes a diagnosis. Anonymous gossip is tier 5 and cannot carry a score on its own.",
            "Subjects must be public figures with information already online. The org gathers and weighs what is published; it does not investigate private individuals, and the identity-resolver role exists partly to stop it conflating two people with the same name.",
          ],
        },
        {
          id: "pipeline",
          heading: "3. Twelve Roles Across Three Vendors",
          subheading: "Collection, audit, blind scoring, red team, debate, aggregation, report",
          paragraphs: [
            "An identity-resolver pins down who the subject is and writes the scope. Three collectors then gather positive, negative and neutral evidence in parallel, and a financial-forensics role chases wealth, businesses and counterparty records. A source-auditor tiers every claim, rejects what fails, and re-derives a sample of quotes from the cited pages to check the collectors were not inventing support.",
            "Three scorers read only the audited dossier: one on Claude, one on OpenAI's GPT through Codex, one on Gemini through Antigravity. Round one is blind. A red-team role (Codex) attacks the emerging picture, the lead relays everyone's round-one scores, and each scorer re-scores in round two. The lead applies gates and aggregation, and a report-designer builds a self-contained HTML report.",
            "Model choices follow monomind's latest-model rule: each role resolves the newest model in its family at start-up rather than pinning an old one, with medium reasoning effort by default. The lead and one scorer run on Claude Opus, the others on the newest Sonnet, Codex and Gemini builds available.",
          ],
          image: {
            src: "/images/blog/reputation-panel-pipeline.svg",
            alt: "Flow diagram: identity resolver, four collectors, source auditor, three vendor scorers, red team and debate, then the lead aggregating and reporting",
            caption: "The v1 pipeline. Scorers see the same audited dossier, which limits what vendor diversity can buy (see limitations).",
          },
          keyTakeaways: [
            "Collection is deliberately split by stance so no single role decides what the story is.",
            "The auditor re-checks quotes against sources instead of trusting collectors.",
            "Three vendors score blind before any of them sees another's number.",
          ],
        },
        {
          id: "four-runs",
          heading: "4. What Four Runs Taught Us",
          subheading: "Most of the work was making a cross-vendor org actually cross-vendor",
          paragraphs: [
            "The first run looked fine and was not. Codex and Antigravity are installed here as launcher scripts that touch the home directory, and org roles run with a read-only home, so those seats crashed at start. The lead quietly substituted Claude subagents, and the report presented a three-vendor panel that was really one vendor. Run 1 cost $11.75 and was a Claude-only result we threw away as degraded.",
            "Fixing that produced a list: the runtime now launches the real binary behind a launcher, refuses to refill a seat pinned to a runtime with a different one, and the validator warns about settings that doomed this org (a completion-evidence rule that demands a commit hash on a research task, a token budget too small per browsing role, file scopes that antigravity cannot enforce). Roles also could not read their own spilled tool results, which made the evidence thin; after that fix the quote re-check pass rate went from about 56% to 18 of 19 (94.7%).",
            "Run four was the first clean cross-vendor run: all three seats scored in both rounds, the red team ran, and the org finished in 25.6 minutes at about $11.25. Open issues remain. The debate relay is order-sensitive (the lead once created round-two tasks before relaying round one), Codex's file read scope is not enforced, and Codex often has its first task close refused over a schema field.",
          ],
          keyTakeaways: [
            "A silent vendor substitution is the worst failure: the output looks right.",
            "Evidence quality tracked whether roles could read their own tool output.",
            "Still open: debate ordering, unenforced Codex read scope, first-close refusals.",
          ],
        },
        {
          id: "result",
          heading: "5. The First Result: Donald Trump",
          subheading: "Run four, as of 2026-10-17. Read the confidence column.",
          paragraphs: [
            "The audited dossier kept 66 of 90 raw claims and rejected 24. Of those kept, only 2 are tier 1 (court or regulator), 63 are tier 4 reputable press, and 1 is tier 5. That is a press-heavy base, and the report says so.",
            "Final scores, median of three seats: relational integrity 1 (medium confidence), power-asymmetry treatment 2 (low), accountability 1, consistency of values 2, value creation versus extraction 3, prosocial contribution 3, wealth provenance 2, realized outcomes 3, skill versus luck 2, counterparty record 2, claim credibility 1, durability 3, and public stability and disclosed health 3 (low). No dimension was contested, meaning the three vendors never spread by 2 or more. Three dimensions came back as insufficient evidence: negative externalities, partner relationships and parenting conduct.",
            "Three gates fired. G1 (adjudicated financial crime) applies to accountability, resting on the 2024 New York felony conviction; it is marked provisional because only press reporting was retrieved and an appeal was pending. G2 (court-found abuse) applies to relational integrity and power-asymmetry treatment, resting on the federal civil verdict in the E. Jean Carroll case, which the report notes is final after the Supreme Court denied review in August 2026; Trump denies the allegations. G3 (proven fabrication of wealth claims) applies to claim credibility, based on the New York civil fraud liability finding, also provisional because the state appeal's current status could not be confirmed. G4 did not fire: the Trump University and Foundation matters ended in compensation. Composite: none, by design.",
          ],
          image: {
            src: "/images/blog/reputation-panel-report.png",
            alt: "Top of the generated HTML report: title, as-of date, the AI-synthesis disclaimer, the list of fired hard gates and the first rows of the profile chart",
            caption: "The top of the report the org produced: disclaimer first, then fired gates, then the per-dimension profile with each seat's marker.",
          },
          keyTakeaways: [
            "Unanimity among vendors that read the same dossier is weaker evidence than it sounds.",
            "Two of three fired gates are marked provisional because the cited sources were press, not filings.",
            "The full HTML report, with 129 links back to sources, is attached to the monoes.me listing.",
          ],
        },
        {
          id: "v2",
          heading: "6. Version 2: The Same Panel With Sections",
          subheading: "Built and validated, not yet run",
          paragraphs: [
            "Sections are now generally available in the org runtime: documents become the only channel between sections, hand-offs are schema-validated, and a consuming lead accepts or rejects a document with capped rework. Reputation Panel V2 reorganizes the same twelve roles into collection, audit, three scoring sections (one per vendor), challenge and report, joined by six document contracts. That makes the blind round structural: a scorer cannot read another scorer's document at all, instead of relying on an instruction.",
            "We have not run it. It validates and passes the host preflight for all three vendors, but the document tools under Codex and Antigravity are untested and the contract checks in the runtime today cannot verify scores or claims, only shape. It is published as a clearly labelled variant so you can read the design, and the first live run is the pilot. If it ran, we would expect fewer ordering bugs and some added cost from document hand-offs; we have no numbers for either.",
          ],
        },
        {
          id: "limits",
          heading: "7. Limitations and Care",
          subheading: "Why this is not a verdict",
          paragraphs: [
            "All three scorers read one dossier, so their agreement says more about the dossier than about the person. Vendor diversity reduces model-specific quirks; it does not create independent evidence. Collectors are models searching the web, and the source auditor is a model checking models, even though quote re-derivation catches a lot.",
            "A numeric scale over contested political and legal matters invites false precision. Several inputs were still moving when the run happened (appeals, pending petitions), which is why the report distinguishes provisional from final gates and carries an as-of date. Anyone applying this to a real person should also expect the subject's own account to be under-represented in press-heavy evidence.",
            "We chose a well-documented public figure and present the output with its disclaimer. If you run the org on someone else, keep to the same scope rules, and treat the report as a starting list of sources to read, not a conclusion.",
          ],
        },
        {
          id: "run-it",
          heading: "8. Run It Yourself",
          paragraphs: [
            "Download Reputation Panel from the monoes.me org gallery, put it in .monomind/orgs, review it, sign it (signing is deliberately a human act), and start it with a subject name. Expect on the order of 25 to 30 minutes and about ten dollars of model usage on Claude, Codex and Gemini subscriptions or APIs, and check that your Codex and Antigravity CLIs are installed. The launcher and own-tool-output fixes described above landed after the latest published release, so until the next release you need a build from the monomind main branch for a genuine three-vendor run.",
          ],
          codeBlock: {
            language: "bash",
            code: `monomind org validate reputation-panel
monomind org sign reputation-panel
monomind org run reputation-panel --task "Profile <public figure>, as of today"`,
          },
        },
      ],
      conclusion: [
        "The most useful thing the Reputation Panel produced was not a score. It was a process whose weak points are visible: tiered evidence, gates that say when they are provisional, a list of dimensions that could not be scored, and a changelog of how an org that claimed three vendors briefly ran one.",
        "Read the Trump report for what it is, an organized, sourced starting point from a panel of models working from public press and filings. Check the sources, weigh the provisional gates, and do not treat the profile as a judgment of the person.",
      ],
    },
  },
  // --- HELIX ORG (2026-09-25): Shopify's Helix migration loop rebuilt as a monomind org ---
  {
    slug: "helix-org-checkpoints-and-gates",
    title: "Helix as an Org: Rebuilding Shopify's Convergence Loop with Monomind",
    subtitle: "Shopify's Helix migrates app screens through small checkpoints and four strict gates. We rebuilt that loop as a seven-role monomind org - GPT orchestrates, Gemini reviews the pixels, two Claude reviewers argue with the diff, and the engineer has the last word.",
    excerpt: "Shopify's Helix doesn't expect the first attempt to be right. It breaks a migration into checkpoints and refuses to let any of them pass until behavior, UI, two adversarial code reviews and an engineer all agree. Here is how we mapped every piece of that loop onto monomind's org runtime, what we had to adapt for the web, and what we have not proven yet.",
    date: "September 25, 2026",
    readTime: "10 min read",
    featured: true,
    tags: ["Orgs", "Multi-Agent", "Code Review", "Monomind"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/helix-cover.jpg",
      alt: "A glowing double helix built from small stacked code checkpoint cards, passing through four luminous gold gate rings on a dark espresso background",
      caption: "Every checkpoint passes through the same four gates, in order: behavior, UI, adversarial code review, engineer approval.",
    },
    content: {
      introduction: [
        "Shopify recently described Helix, the internal system it uses to move its mobile apps from React Native to native Swift and Kotlin. The article is short, but one line in it reframes how an agent system should be judged: \"We stopped optimizing for a perfect first attempt and started working towards reliable convergence. An attempt is allowed to be wrong. It is not allowed to ship until it isn't.\"",
        "That is exactly the shape of problem monomind's org runtime is built for: several model sessions with distinct jobs, hard gates between them, evidence on disk, and a human who approves what matters. So we rebuilt Helix as an org - a single JSON file called helix that anyone can download from the monoes.me org gallery and run with monomind org run.",
        "This post walks through Helix's design, how each piece maps onto a monomind primitive, where we had to adapt it (mostly because Helix targets mobile and we target the web), and - honestly - what we have not measured yet. All credit for the method goes to the Shopify engineering team; the article is at shopify.engineering/helix.",
      ],
      sections: [
        {
          id: "what-helix-does",
          heading: "1. What Shopify Built",
          subheading: "Checkpoints, four gates, memory, and autonomy that grows with trust",
          paragraphs: [
            "Helix starts with an engineer picking a screen or feature to migrate. Instead of generating the whole screen at once, the system proposes a sequence of checkpoints - small, ordered slices of work that grow in complexity. Early checkpoints build a skeleton layout; later ones add behavior. The engineer reviews that plan before anything is built, and every resulting diff is small enough to review at a glance.",
            "Each checkpoint then has to clear four gates, strictly in order. A behavior gate runs user-perspective integration tests (written by a separate subagent) through a CLI against the reference app. A UI gate uses Gemini's spatial reasoning as a perfectionist design reviewer: it compares screenshots, reports each discrepancy by location and severity, treats anything fixable in code as a blocker, and only judges what the current checkpoint was supposed to build. An adversarial code review gate runs two independent reviewers against documented architecture guidelines - every finding is fixed, tests re-run, and the loop repeats until both approve. Finally, an engineer approves the working checkpoint.",
            "Engineer feedback is recorded and fed into later checkpoints, so the system needs less oversight as approved code accumulates. Later checkpoints can skip approval in an autonomous mode, and engineers can leave several running overnight, coming back to a series of committed checkpoints - each with its archived UI reviews, passing tests and reviewer verdicts - instead of one huge diff. Helix spreads the work across vendors: GPT orchestrates and captures screenshots, Gemini handles visual review, and subagents write tests and review code.",
          ],
          quote: {
            text: "An attempt is allowed to be wrong. It is not allowed to ship until it isn't.",
            author: "Shopify Engineering, Helix",
          },
          keyTakeaways: [
            "Small ordered checkpoints replace one large generated diff.",
            "Four gates run in a fixed order: behavior, UI, two adversarial code reviewers, engineer.",
            "Feedback is remembered, so oversight can shrink as trust grows.",
          ],
        },
        {
          id: "mapping",
          heading: "2. One Role per Job, One Primitive per Idea",
          subheading: "Why Helix maps cleanly onto an org instead of a script",
          paragraphs: [
            "Almost every Helix idea already has a matching primitive in monomind's org runtime. Checkpoints become tasks in the org's work graph, each depending on the one before. Gates become evidence files whose first line is a machine-checkable verdict pinned to a commit SHA, and completion_evidence makes the runtime refuse a task that claims success without that evidence. Engineer approval is org_gate, a hard-blocking human checkpoint. Memory is org_remember and org_recall, which persist across runs. Independent reviewers are artifact-only roles.",
            "The helix org has seven roles. The orchestrator runs on OpenAI's GPT through the codex runtime (gpt-5.6-terra), mirroring Helix's GPT orchestrator. The UI reviewer runs on Gemini through the Antigravity runtime (gemini-3.1-pro-high). A test author and a builder run on Claude Sonnet 5, a behavior gate runs the tests, and two code reviewers run on different Claude models - Opus 5 and Sonnet 5 - so they do not share the same blind spots.",
            "Every role except the orchestrator starts a fresh session per task (session_scope: task). That matches Helix's point about giving each agent the context window and expertise that fits its job: the builder never carries the UI reviewer's screenshots in its context, and a reviewer never carries the builder's reasoning.",
          ],
          codeBlock: {
            filename: ".monomind/orgs/helix.json (roles and models)",
            language: "text",
            code: `role             job     runtime      model
orchestrator     loop    codex        gpt-5.6-terra
test-author      tests   claude       claude-sonnet-5
builder          code    claude       claude-sonnet-5
behavior-gate    gate 1  claude       claude-sonnet-5
ui-reviewer      gate 2  antigravity  gemini-3.1-pro-high
code-reviewer-a  gate 3  claude       claude-opus-5
code-reviewer-b  gate 3  claude       claude-sonnet-5
engineer (you)   gate 4  org_gate     -`,
          },
          keyTakeaways: [
            "Checkpoints are tasks with dependencies; gates are verdict files the runtime can check.",
            "Three vendors, as in Helix: GPT orchestrates, Gemini reviews the UI, Claude builds and reviews code.",
            "Fresh sessions per task keep each role's context focused on its own job.",
          ],
        },
        {
          id: "checkpoints",
          heading: "3. The Checkpoint Plan Is Approved Before Anything Is Built",
          subheading: "Three to ten slices, each reviewable at a glance, each with its own UI scope",
          paragraphs: [
            "A run starts with an intake: the mode (migrate from a running reference app, build a feature from designs and product docs, or refactor), the target screen, the reference, the project's dev-server command, the documented guidelines reviewers should enforce, and an autonomy level. The orchestrator opens the reference with monobrowse, reads the target code, and proposes three to ten checkpoints ordered by increasing complexity.",
            "Each checkpoint names what it builds, what the engineer should see, and its UI scope - the regions that must match the reference once it is done, cumulative with earlier checkpoints. That scope is what later lets the UI gate ignore the parts of the screen that a future checkpoint will build. The plan goes to the engineer through org_gate, and nothing is built until it is approved.",
          ],
          keyTakeaways: [
            "Three modes, as in Helix: migrate, feature (designs and docs as reference), refactor (no UI gate).",
            "Every checkpoint carries an explicit, cumulative UI scope.",
            "The engineer approves the plan before the first line of code.",
          ],
        },
        {
          id: "behavior-gate",
          heading: "4. Gate 1: Tests the Builder Did Not Write",
          subheading: "User-perspective tests come first, and the builder may not touch them",
          paragraphs: [
            "Helix has a subagent write each checkpoint's test cases as integration tests from the user's point of view. The helix org makes that separation strict. For every checkpoint the test author writes the tests before any build code exists, proves they pass against the reference app (in migrate mode) and fail on the current branch, and commits only the tests. The builder then works on top of that commit.",
            "The behavior gate starts with an integrity check: the diff of the test files since the test commit must be empty. If the builder edited, skipped or weakened a test, the gate fails before a single test runs. Then it runs every checkpoint's tests so far (earlier checkpoints must not regress), the project's lint and type checks, and re-runs failures in isolation to separate real failures from flaky ones.",
          ],
          keyTakeaways: [
            "Tests are written by a different role, before the code, from the reference's behavior.",
            "A diff check proves the builder never edited them.",
            "Every earlier checkpoint's tests re-run, so progress cannot break what was already approved.",
          ],
        },
        {
          id: "ui-gate",
          heading: "5. Gate 2: A Perfectionist Looking at Screenshots",
          subheading: "monobrowse captures reference and build; Gemini judges only what this checkpoint built",
          paragraphs: [
            "Helix's UI gate is where the web adaptation matters most. Helix compares native mobile screenshots; the helix org compares web pages. The orchestrator starts the project's dev server at the checkpoint's commit and uses monobrowse, monomind's built-in Chrome DevTools client, to capture the reference and the build at a desktop (1440x900) and a mobile (390x844) viewport. The two browsers run on fixed, separate debugging ports, so a capture can never land in the wrong session.",
            "The UI reviewer, running on Gemini, receives the screenshot paths and the checkpoint's cumulative UI scope. It compares region by region - layout, spacing, sizes, typography, colors, borders, icons, copy - and reports each discrepancy with a location, what the reference shows versus the build, and a severity. As in Helix, any difference that code can fix is a blocker; only differences code cannot fix (font rendering, operating-system chrome, live data) may pass as minor. Regions that a later checkpoint will build are out of scope and are never flagged.",
          ],
          image: {
            src: "/images/blog/helix-ui-gate.jpg",
            alt: "Two screen mockups side by side, a reference and a rebuilt copy, with small gold markers and callout lines pinpointing tiny visual differences",
            caption: "Gate 2 compares reference and build screenshots region by region, and only inside the checkpoint's UI scope.",
          },
          codeBlock: {
            filename: "gate 2 capture (one viewport)",
            language: "bash",
            code: `npx monomind browse open "$REFERENCE_URL" --port 9411
npx monomind browse set viewport 390 844 --port 9411
npx monomind browse screenshot "$RUN/checkpoints/03/screens/ref-mobile.png" --full --hide-scrollbars --port 9411

npx monomind browse open "$BUILD_URL" --port 9412
npx monomind browse set viewport 390 844 --port 9412
npx monomind browse screenshot "$RUN/checkpoints/03/screens/build-mobile.png" --full --hide-scrollbars --port 9412`,
          },
          keyTakeaways: [
            "monobrowse captures both sides at two viewports, each in its own browser session.",
            "Gemini reports every discrepancy with a location and a severity.",
            "Anything fixable in code blocks the checkpoint; out-of-scope regions are ignored.",
          ],
        },
        {
          id: "review-gate",
          heading: "6. Gate 3: Two Reviewers Who Never See the Builder's Story",
          subheading: "Artifact-only review, scoped to one checkpoint's diff",
          paragraphs: [
            "Helix runs two independent reviewers against documented architecture guidelines and requires every finding to be fixed. The helix org uses monomind's artifact-only reviewer mode for both. The orchestrator calls org_review with only a task id and a base commit; the runtime builds the review packet itself from the task, its own git diff, and the commands the builder ran with their exit codes. The builder's explanation of its work never reaches the reviewer, and each review starts in a brand-new session.",
            "The base commit is the previous checkpoint's approved SHA, so each reviewer sees only the current checkpoint's diff - the code-review equivalent of the UI gate's scope. Both reviewers read the guideline files named at intake and cite the rule each finding breaks. There are no optional nits: a finding either must be fixed or should not be reported. After fixes, tests re-run and both reviewers review the new commit, until both approve the same SHA.",
          ],
          image: {
            src: "/images/blog/helix-checkpoints.jpg",
            alt: "A vertical stack of glowing code commit cards, each stamped with gold check seals, examined from opposite sides by two reviewer figures made of light",
            caption: "Two independent reviewers, each seeing only the runtime-built packet for one checkpoint.",
          },
          codeBlock: {
            filename: "orchestrator tool calls (gate 3)",
            language: "json",
            code: `{ "tool": "org_review",
  "args": { "taskId": "cp-03-build", "reviewer": "code-reviewer-a", "base": "<checkpoint 2 SHA>" } }

{ "tool": "org_review",
  "args": { "taskId": "cp-03-build", "reviewer": "code-reviewer-b", "base": "<checkpoint 2 SHA>" } }`,
          },
          keyTakeaways: [
            "Reviewers see the runtime's diff and evidence, never the builder's reasoning.",
            "Each review covers one checkpoint's diff, based on the previous approved SHA.",
            "The loop ends only when both reviewers approve the same commit.",
          ],
        },
        {
          id: "engineer-memory-autonomy",
          heading: "7. Gate 4, Memory, and Autonomy That Is Earned",
          subheading: "The engineer approves, the org remembers, and oversight shrinks as trust grows",
          paragraphs: [
            "The last gate is an org_gate to the engineer with the checkpoint's commits and every evidence path: tests, behavior results, screenshots, the UI review and both code reviews. Approval moves the loop to the next checkpoint; a rejection becomes a numbered revision and the checkpoint re-enters at gate 1. Either way, the orchestrator stores the engineer's feedback as a reusable rule with org_remember. The test author, the builder and the orchestrator call org_recall at the start of their tasks, so a correction made on checkpoint 2 shapes checkpoint 5 - and the next run.",
            "Autonomy is chosen at intake: supervised (the engineer approves every checkpoint), after:N (approve the first N, then run on), or autonomous (only the plan is approved). Even in autonomous mode, the orchestrator stops and asks when a checkpoint took more than three rounds, touched files outside its plan, or changed shared configuration. The output is what Helix promises: a branch with a stack of committed checkpoints and an evidence folder for each one, never merged, pushed or published without the engineer.",
          ],
          keyTakeaways: [
            "Engineer feedback becomes a stored rule that later checkpoints and later runs read.",
            "Autonomy has three levels, with automatic stops for anything unusual.",
            "The result is a reviewable commit stack with evidence, not a merged change.",
          ],
        },
        {
          id: "differences",
          heading: "8. Where We Differ, and What We Have Not Proven",
          subheading: "Adaptations, safety valves, and honest gaps",
          paragraphs: [
            "Helix migrates mobile apps; the helix org targets the web, because monobrowse drives Chrome. The behavior CLI Shopify uses is not public, so the org runs the project's own end-to-end setup, or monobrowse scripts when a project has none. Helix's review loop runs until both reviewers approve; we added a safety valve that hands a checkpoint back to the engineer after five rounds, so a disagreement between models cannot burn budget forever.",
            "Most importantly: Helix has been used on real migrations at Shopify, and the helix org has not yet been measured on one. We validated the config against the runtime schema, confirmed that GPT can drive monobrowse inside the codex sandbox and that Gemini reads the captured screenshots, and uploaded it to the org gallery. We have not yet run it end to end on a real screen migration or measured cost and convergence rounds. When we do, we will publish the numbers, including the bad ones.",
          ],
          keyTakeaways: [
            "Web instead of mobile; the project's own e2e tooling instead of Shopify's internal CLI.",
            "A five-round safety valve per checkpoint instead of an unbounded loop.",
            "Not yet measured on a real migration - results will follow.",
          ],
        },
      ],
      conclusion: [
        "The most useful thing about Helix is not any single gate. It is the stance: expect the first attempt to be wrong, make every attempt cheap to check, and make passing depend on independent evidence rather than on the builder's word. Monomind's org runtime already had the parts - task graphs, evidence-gated completion, artifact-only reviewers, human gates, persistent memory - and Helix showed how to put them together.",
        "The helix org is in the monoes.me org gallery. Save it as .monomind/orgs/helix.json in your project and start a run with npx monomind org run helix --task \"mode: migrate; target: settings screen; reference: <url>; dev: pnpm dev at http://localhost:3000; autonomy: supervised\". If you try it on a real screen, tell us how many rounds it took.",
      ],
    },
  },
  // --- CONTENT OPS RUN 2026-09-05: cross-product story + first posts for mono-agent/mono-clip ---
  {
    slug: "agent-exec-protocol-v1",
    title: "Agent Exec Protocol v1: When Two Products Ship the Same Integration on the Same Day",
    subtitle: "How monomind 2.10.0 introduced Agent Exec Protocol server-side and mono-agent 0.31.0 adopted it client-side—same day release with public spec, Go client, and golden fixtures",
    excerpt: "On August 25, 2026, monomind released Agent Exec Protocol v1, a public subprocess contract exposing its agent runtime to external callers. The same day, mono-agent shipped 0.31.0 adopting it as its sole AI delegation path. This is the story of a real cross-product integration.",
    date: "August 25, 2026",
    readTime: "7 min read",
    featured: true,
    tags: ["Architecture", "Cross-Product", "monomind", "mono-agent", "Integration"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1788597011_0.png",
      alt: "Two products releasing same-day integration - monomind and mono-agent connected via Agent Exec Protocol",
      caption: "August 25, 2026: monomind 2.10.0 shipped Agent Exec Protocol v1 server-side, mono-agent 0.31.0 adopted it client-side, same day.",
    },
    content: {
      introduction: [
        "Most cross-product integrations are announced months after the work is done, once both sides have shipped and the integration is safely in production. The Agent Exec Protocol v1 story is different: on August 25, 2026, monomind released version 2.10.0 introducing Agent Exec Protocol server-side, and mono-agent released version 0.31.0 adopting it client-side as its sole AI delegation path—the same day, with a public spec, a Go client implementation, and golden test fixtures.",
        "This isn't a conceptual integration or a future roadmap item. It's a real, working subprocess contract that went live simultaneously across both products. This post walks through what the protocol actually is, how it works, and what same-day cross-product delivery required.",
      ],
      sections: [
        {
          id: "what-is-agent-exec-protocol",
          heading: "1. What Agent Exec Protocol Actually Is",
          subheading: "A versioned subprocess contract exposing monomind's AgentRunner engine to external callers",
          paragraphs: [
            "Agent Exec Protocol v1 is a public, versioned subprocess contract that exposes monomind's AgentRunner engine—13 local agent CLI runners including Claude Code, Aider, OpenHands, and others—to external callers via stable NDJSON streams over stdio. It's documented in doc/agent-exec-protocol.md (294 lines, revision 4 as of the v2.10.0 release) and shipped with six golden test fixtures in doc/agent-exec-protocol/fixtures/ as contract-testing artifacts.",
            "The protocol's surface is deliberately minimal: monomind agent exec --runtime <id> --prompt <text> for one-shot agent turns over NDJSON stdout, monomind agent scan --json for parallel runner detection across all installed agent CLIs, and monomind --version --json for capability handshake (declaring agent-exec, agent-scan, and org-json-v1 capabilities). The protocol version is 1, and it requires monomind 2.10.0 or later.",
            "Beyond agent execution, monomind 2.10.0 added --format json to existing org commands and introduced monomind org events --ndjson [--follow] [--since] to live-tail the org event bus (bus.jsonl) as NDJSON. The agent exec surface also supports --tools-file for bridging JSON-Schema tool definitions to caller-side handlers over stdio, making it possible for an external caller to extend an agent's tooling without modifying monomind's internals.",
          ],
          image: {
            src: "/images/blog/gemini_1788597012_0.png",
            alt: "Protocol handshake diagram showing monomind subprocess communicating with mono-agent via NDJSON over stdio",
            caption: "Agent Exec Protocol: monomind exposes its AgentRunner engine via NDJSON streams over subprocess stdio, with capability handshake and error codes.",
          },
          codeBlock: {
            filename: "terminal",
            language: "bash",
            code: `# Capability handshake - what does this monomind install support?
monomind --version --json
# {"v": 1, "version": "2.10.0", "capabilities": ["agent-exec", "agent-scan", "org-json-v1"]}

# Scan for available agent runtimes
monomind agent scan --json
# [{"id": "claude", "installed": true, "binary": "/usr/local/bin/claude", ...}, ...]

# Execute a one-shot agent turn over NDJSON stdout
monomind agent exec --runtime claude --prompt "What files changed in the last commit?"
# {"type": "start", ...}
# {"type": "session", ...}
# {"type": "assistant", "text": "Let me check the git log...", ...}
# {"type": "result", "output": "...", ...}
# {"type": "done", "stop_reason": "end_turn", ...}`,
          },
          keyTakeaways: [
            "Agent Exec Protocol v1 exposes monomind's 13 agent CLI runners via NDJSON over subprocess stdio (source: doc/agent-exec-protocol.md rev 4, 294 lines)",
            "Protocol spec with golden fixtures in doc/agent-exec-protocol/fixtures/ (6 NDJSON test files: bad-frame, cancel, fatal-auth, success, timeout, tool-loop)",
            "Three core commands: agent exec (run a turn), agent scan (detect runtimes), --version --json (capability handshake)",
            "--tools-file bridges JSON-Schema tool definitions to caller-side handlers, enabling external tool extension",
          ],
        },
        {
          id: "same-day-adoption",
          heading: "2. Same-Day Adoption: mono-agent 0.31.0",
          subheading: "2,364 lines added in commit 83aee33, implementing the protocol as mono-agent's sole AI delegation path",
          paragraphs: [
            "mono-agent v0.31.0, released August 25, 2026 at 21:37:32 UTC (same day as monomind 2.10.0's 21:22:43 UTC release), adopted Agent Exec Protocol v1 as its sole AI delegation path. The implementation landed in commit 83aee33 (2026-08-25 10:43:47+02:00), titled 'feat(monomind): Phase 1 — delegate AI chat to local agent runtimes via monomind', adding +2,364 lines including a 179-line protocol type layer in internal/monomind/types.go, CLI commands, and Wails bindings.",
            "The commit message explicitly states: 'Implements the Phase-1 gate of docs/plans/local-agent-monomind-delegation.md against monomind 2.10.0's Agent Exec Protocol v1.' The protocol type layer at internal/monomind/types.go (179 lines) defines the contract's structured event types, error codes, and tool specs. The full internal/monomind/ directory implementation (1,357 lines of production Go code) includes the discovery ladder (checking MONOMIND_BIN environment variable, then PATH, then npm global/local roots), capability handshake with actionable install errors, subprocess NDJSON event stream parsing, and bidirectional stdio tool bridge via --tools-file.",
            "What makes this adoption notable is the exclusivity: mono-agent never learns the wire formats of individual agent CLIs (Claude Code's JSON-RPC, Aider's message format, etc.)—it only speaks Agent Exec Protocol. The entire client implementation is devoted to one contract: protocol handshake, event parsing (start, session, assistant, tool_call, tool_result, usage, result, error, done per protocol §3.2), error-code handling (auth, quota, missing-binary, no-runner, budget, runner-error, timeout, cancelled, bad-frame per §3.4), and tool-schema bridging per §4.1.",
          ],
          image: {
            src: "/images/blog/gemini_1788597013_0.png",
            alt: "NDJSON event stream showing protocol event types flowing from monomind to mono-agent",
            caption: "Protocol events (start, session, assistant, tool_call, usage, result, done) flow as NDJSON over subprocess stdio—mono-agent parses them without knowing individual agent CLI wire formats.",
          },
          quote: {
            text: "mono-agent never learns agent-CLI wire formats—only this protocol. The internal/monomind/ client (1,357 LOC production code, 179-line type layer) is a pure protocol implementation: discovery, handshake, NDJSON event stream, bidirectional stdio tool bridge.",
            author: "mono-agent commit 83aee33 implementation",
          },
          keyTakeaways: [
            "mono-agent v0.31.0 (Aug 25, 2026, 21:37:32 UTC) adopted Agent Exec Protocol as its sole AI delegation path (source: commit 83aee33, CHANGELOG.md)",
            "Commit 83aee33 added +2,364 lines: 179-line protocol type layer (internal/monomind/types.go), full client (1,357 LOC production Go), CLI commands, Wails bindings",
            "Protocol type layer defines structured event types (§3.2), error codes (§3.4), tool specs (§4.1); discovery ladder (MONOMIND_BIN → PATH → npm roots)",
            "mono-agent never learns individual agent CLI wire formats—only Agent Exec Protocol (source: internal/monomind/types.go:1-6, commit message)",
          ],
        },
        {
          id: "what-same-day-required",
          heading: "3. What Same-Day Cross-Product Delivery Actually Required",
          subheading: "Public spec, golden fixtures, and a contract-first integration pattern",
          paragraphs: [
            "Shipping a cross-product integration on the same day isn't a coordination accident—it requires deliberate contract design. The Agent Exec Protocol v1 spec (doc/agent-exec-protocol.md, rev 4, 294 lines) is a public, versioned document that both products build against. The six golden fixtures in doc/agent-exec-protocol/fixtures/ are executable contract tests: concrete NDJSON sequences (bad-frame, cancel, fatal-auth, success, timeout, tool-loop) representing success cases, error cases, and edge cases that both the server-side (monomind) and client-side (mono-agent) implementations must handle identically.",
            "The protocol's error handling is not advisory—it's structural. When monomind's agent exec encounters an error, it emits a {\"type\": \"error\", \"code\": \"<error-code>\", \"message\": \"...\", \"fatal\": true|false} event per §3.4, and mono-agent's Go client (internal/monomind/types.go) parses that into a typed ProtocolError with Code, Message, Fatal, and ExitCode fields. Error codes like missing-binary, no-runner, quota, and auth map to actionable install hints that mono-agent surfaces to users without hard-coding agent-CLI-specific messages.",
            "The integration is also forward-compatible by design: monomind's --version --json handshake returns a capabilities array (agent-exec, agent-scan, org-json-v1 as of 2.10.0), and mono-agent checks for required capabilities before attempting execution. If a future monomind version introduces agent-exec-v2 or a new capability, mono-agent's handshake can gracefully detect it and either adopt the new feature or fail with a clear version-mismatch error instead of a cryptic subprocess crash.",
          ],
          image: {
            src: "/images/blog/gemini_1788597014_0.png",
            alt: "Go client implementation showing discovery ladder, capability handshake, and error handling",
            caption: "mono-agent's Go client: discovery ladder (MONOMIND_BIN → PATH → npm), capability handshake, typed error handling with actionable install hints.",
          },
          codeBlock: {
            filename: "internal/monomind/types.go (mono-agent)",
            language: "go",
            code: `// Agent Exec Protocol v1/rev 4 - protocol version and capabilities
const ProtocolVersion = 1
const MinMonomindVersion = "2.10.0"
var RequiredCapabilities = []string{"agent-exec", "agent-scan", "org-json-v1"}

// Event types per §3.2 (179-line type layer defines full contract)
type Event struct {
    V    int    \`json:"v"\`
    Type string \`json:"type"\` // start, session, assistant, tool_call, result, done, error
    // ... event-specific fields
}

// Error codes per §3.4
type ProtocolError struct {
    Code     string \`json:"code"\`     // auth, quota, missing-binary, no-runner, ...
    Message  string \`json:"message"\`
    Fatal    bool   \`json:"fatal"\`
    ExitCode int    \`json:"exit_code,omitempty"\`
}`,
          },
          keyTakeaways: [
            "Public spec (doc/agent-exec-protocol.md rev 4, 294 lines) + golden fixtures (6 NDJSON files) = contract-first integration",
            "Typed error handling: monomind emits {\"type\": \"error\", \"code\": \"...\"}, mono-agent parses into ProtocolError with actionable install hints",
            "Forward-compatible handshake: --version --json returns capabilities array; mono-agent checks for required capabilities before exec",
            "Same-day release: monomind 2.10.0 (Aug 25, 21:22:43 UTC) server-side, mono-agent 0.31.0 (Aug 25, 21:37:32 UTC) client-side",
          ],
        },
      ],
      conclusion: [
        "Agent Exec Protocol v1 is not a future integration roadmap or a conceptual API—it's a working, versioned subprocess contract that shipped simultaneously across monomind 2.10.0 and mono-agent 0.31.0 on August 25, 2026. The public spec (doc/agent-exec-protocol.md rev 4, 294 lines), golden fixtures (6 NDJSON test files), and a 179-line protocol type layer in mono-agent's internal/monomind/types.go prove it's a real, contract-first integration, not a coordination accident.",
        "What makes this integration pattern work is the deliberate contract design: typed events, structured error codes, capability handshake, and forward compatibility built in from day one. mono-agent never learns individual agent CLI wire formats—it only speaks this protocol, which means monomind's 13 agent runners (Claude Code, Aider, OpenHands, and more) are available to mono-agent as a stable abstraction, not a collection of bespoke integrations.",
        "Both monomind and mono-agent are open source. The protocol spec is in monomind's repository at doc/agent-exec-protocol.md, and mono-agent's Go client implementation is at internal/monomind/types.go.",
      ],
    },
  },
  {
    slug: "introducing-mono-agent",
    title: "Introducing mono-agent: A Local-First n8n Alternative in a Single Go Binary",
    subtitle: "121 releases in 6 months, human-in-loop as a platform primitive, encrypted secrets vault, MCP server, REST API, and Linux/arm64 support—mono-agent is a visual workflow automation platform with zero CGO and no Docker required",
    excerpt: "mono-agent is a local-first workflow automation platform: 90+ built-in node types, embedded SQLite, browser automation via Chrome extension, human-in-loop approvals, encrypted secrets vault, and first-class AI agent access through an MCP server—all in a single Go binary with zero CGO.",
    date: "September 5, 2026",
    readTime: "9 min read",
    featured: true,
    tags: ["Release", "mono-agent", "Workflows", "Local-First"],
    author: {
      name: "Monoes Team",
      role: "mono-agent Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1788597021_0.png",
      alt: "Visual workflow canvas editor showing DAG execution with multiple node types",
      caption: "mono-agent: a local-first workflow automation platform with 90+ built-in node types, zero CGO, and human-in-loop as a platform primitive.",
    },
    content: {
      introduction: [
        "Most workflow automation platforms are either cloud SaaS products that require uploading your data to their servers, or self-hosted Docker stacks with heavy infrastructure dependencies. mono-agent is neither: it's a single static Go binary (zero CGO, no Docker, no Node.js runtime) with an embedded SQLite database, 90+ built-in node types, a visual canvas editor (Wails desktop GUI), and a 70+-command CLI with JSON output everywhere.",
        "Born March 3, 2026, mono-agent shipped 121 tagged releases across 6 months, culminating in v0.37.0 (September 4, 2026) with Linux/arm64 support. This post walks through the product's major milestones: human-in-loop as a platform primitive (v0.8.0), encrypted secrets vault (v0.20.0), Agent Exec Protocol adoption (v0.31.0), trust & hygiene hardening (v0.32.0), REST HTTP API (v0.33.0-v0.35.0), and cross-platform release artifacts.",
      ],
      sections: [
        {
          id: "human-in-loop-platform-primitive",
          heading: "1. Human-in-Loop as a Platform Primitive (v0.8.0, July 2026)",
          subheading: "Durable DB-backed queue, edit-before-approve, optional timeout with auto-reject",
          paragraphs: [
            "Most workflow tools treat human approval as an afterthought—a notification webhook or a Slack message. mono-agent makes it a first-class platform primitive: the core.human_in_loop node, introduced in v0.8.0 (July 2026, commit 84a2fc4 dated 2026-07-02), is a durable, DB-backed queue where workflows pause execution and wait for a human to review and approve (or reject) before continuing.",
            "The node supports two modes: readonly fields (display context the user can't change as an array of field names) and editable fields (the user can modify values before approving, also as an array). It also supports optional timeout_minutes with automatic rejection: if a human doesn't respond within the configured duration, the workflow continues with a rejection status instead of hanging indefinitely. Approvals are handled via CLI (monoagentcli hil list / hil approve <id>) or the GUI review panel (documented in README:142-148).",
            "What makes this a platform primitive rather than a one-off feature is that human-in-loop is a node type like any other—it can be wired into any workflow, composed with conditional branches (on_error: error_branch routes approval rejections to a fallback path), and logged in the same execution history as every other node. The approval itself is a real pause in the workflow's state machine, not a fire-and-forget webhook that hopes someone is listening.",
          ],
          image: {
            src: "/images/blog/gemini_1788597022_0.png",
            alt: "Human-in-loop approval queue showing pending reviews in CLI and GUI",
            caption: "core.human_in_loop node: durable DB-backed queue, edit-before-approve, timeout with auto-reject—approve via CLI (hil approve) or GUI review panel.",
          },
          codeBlock: {
            filename: "workflow-with-human-approval.json",
            language: "json",
            code: `{
  "nodes": [
    {
      "id": "send-invoice",
      "type": "service.stripe",
      "action": "create_invoice",
      "config": { "customer_id": "{{customer.id}}", "amount": "{{invoice.total}}" }
    },
    {
      "id": "approval-gate",
      "type": "core.human_in_loop",
      "config": {
        "readonly_fields": ["customer", "amount"],
        "editable_fields": ["send_date"],
        "timeout_minutes": 60
      },
      "on_error": "error_branch"
    },
    {
      "id": "send-email",
      "type": "service.gmail",
      "action": "send_email",
      "depends_on": ["approval-gate"]
    }
  ]
}`,
          },
          keyTakeaways: [
            "core.human_in_loop introduced in v0.8.0 (July 2026, commit 84a2fc4 dated 2026-07-02) as a platform primitive, not an afterthought",
            "Durable DB-backed queue: workflows genuinely pause until monoagentcli hil approve <id> or GUI review panel approves/rejects",
            "Supports readonly/editable field arrays, timeout_minutes with automatic rejection after timeout, and on_error: error_branch for rejection routing",
            "Human-in-loop is a node type like any other—composable, logged, and part of the workflow's state machine (source: README:142-148)",
          ],
        },
        {
          id: "encrypted-secrets-vault",
          heading: "2. Encrypted Secrets Vault (v0.20.0, July 13, 2026)",
          subheading: "17 commits in one day: AES-256-GCM, OS keychain, auto-migration, @secret:<name> resolution",
          paragraphs: [
            "v0.20.0 (July 13, 2026) shipped a complete encrypted secrets vault in a single day: 17 commits between 17:12 and 19:37 local time (+02:00 timezone, ending at 17:37:37 UTC). The vault uses AES-256-GCM for encryption (commit 67cb605), stores the key-encryption-key (KEK) in OS keychain via go-keyring (macOS Keychain, Windows Credential Manager, Linux Secret Service per commit a207b63), and wraps data-encryption-keys (DEKs) with the KEK (commit 9415688).",
            "The CRUD surface landed in commit ab2509a: vault_secrets.Add / DecryptEntry / List / Delete, with a CLI (monoagentcli secret add/list/rm/update per commit 224e173) and stdin support for --value (commit c0b6125). Integration was immediate: commit 9c7ace0 auto-migrated plaintext connections.data on every CLI/GUI startup, commit 151f43c added the Vault page in the GUI, and commit 7c91a65 enabled @secret:<name> resolution in workflow node configs, with commit 377efd9 caching KEK/DEK in memory instead of re-fetching per call.",
            "The design spec is documented at docs/superpowers/specs/2026-07-13-secrets-vault-design.md (referenced in SECURITY.md:52). As of v0.32.0's security hardening (August-September 2026), the file-based keyring fallback (MONOAGENT_ALLOW_FILE_KEYRING=1) wraps the KEK with AES-256-GCM under an argon2id-derived key from an operator passphrase read via stdin only, never CLI flag or env var (SECURITY.md:61-96).",
          ],
          image: {
            src: "/images/blog/gemini_1788597023_0.png",
            alt: "Encrypted secrets vault architecture showing OS keychain integration and AES-256-GCM encryption",
            caption: "Encrypted Secrets Vault: AES-256-GCM crypto core, KEK in OS keychain (macOS Keychain, Windows Credential Manager, Linux Secret Service), DEK lifecycle, @secret:<name> resolution in workflows.",
          },
          quote: {
            text: "17 commits on 2026-07-13 (17:12 to 19:37 local time, ending 17:37:37 UTC): AES-256-GCM core, OS keyring, CRUD, CLI, auto-migrate plaintext connections, Vault GUI, @secret:<name> workflow resolution. A complete encrypted vault in one day.",
            author: "mono-agent git log v0.19.0..v0.20.0",
          },
          keyTakeaways: [
            "v0.20.0 (July 13, 2026) shipped encrypted secrets vault in 17 commits in one day (source: git log v0.19.0..v0.20.0)",
            "AES-256-GCM crypto (commit 67cb605), KEK in OS keychain via go-keyring (a207b63), DEK wrapped by KEK (9415688)",
            "Auto-migrated plaintext connections.data on startup (commit 9c7ace0); @secret:<name> resolves in workflow node configs (commit 7c91a65), KEK/DEK cached (377efd9)",
            "File-keyring fallback (v0.32.0+) wraps KEK with argon2id-derived key from stdin passphrase, never CLI flag (SECURITY.md:61-96)",
          ],
        },
        {
          id: "trust-hygiene-rest-api",
          heading: "3. Trust & Hygiene Hardening, REST API, and Linux/arm64 (v0.32.0-v0.37.0)",
          subheading: "MIT license, CI, governance, REST HTTP API in 3 releases (1h 37m), Linux/arm64 support",
          paragraphs: [
            "v0.32.0 (September 1, 2026) was a trust and hygiene release: commit b8e6da0 (Aug 29, 00:25:52) titled 'Harden local-first platform: license, CI, agent tooling, opt-in social build' added LICENSE (MIT, 21 lines per CHANGELOG.md:75-76), SECURITY.md (416 lines total), CONTRIBUTING.md, and CHANGELOG.md itself (follows Keep a Changelog format per CHANGELOG.md:5). CI infrastructure landed with .github/workflows/ci.yml: build, vet, race-enabled tests in default + social build modes, with release pipeline gated on tests passing (CHANGELOG.md:229).",
            "The release included four review waves (commits b8e6da0, b4dcfd3, 45546a3, e939192) and remediation commit 772b3bc (Sept 1, 12:10) addressing findings MA-01, 03, 04, 05, 06, 09, 11, 13, 14. Key fixes: social bots moved behind opt-in social build tag (CHANGELOG.md:67, 143-144), MCP server for AI agents (stdio JSON-RPC 2.0 at cmd/monoagentcli/mcp.go, 11 tools: workflow_list/get/validate/run/status, node_list/schema, hil_list/approve/reject, docs per CHANGELOG.md:82-83), CLI agent-experience tooling (workflow run --json / --dry-run / --no-wait, workflow validate, node schema per CHANGELOG.md:83-91), sandbox resource caps (HTTP bodies 64 MB, core.code 30s timeout, system.execute_command 10 MB per channel per CHANGELOG.md:94-100), and assistant tools explicit opt-in (chat --tools monoagent, off by default, vault tools return metadata only per CHANGELOG.md:129-136, SECURITY.md:37-38).",
            "v0.33.0-v0.35.0 (all September 1, 2026, 1h 37m span from 14:55:16 to 16:32:41) completed the REST HTTP API for external agents: v0.33.0 (commit ac61a77) foundation, v0.35.0 (commit 54af9b5) closed gaps with real e2e test + OpenAPI validation + reference API docs (issue #20). The HTTP API is launched with monoagentcli httpapi. v0.37.0 (September 4, 12:05:11) shipped Linux/arm64 binary (commit 08fb4c5) and webkit2gtk-4.1 compatibility for the Wails GUI (commit 54e2fb8).",
          ],
          image: {
            src: "/images/blog/gemini_1788597024_0.png",
            alt: "REST API documentation showing endpoints for workflows, secrets, and execution",
            caption: "REST HTTP API (v0.33.0-v0.35.0, Sept 1, 2026): read/mutating surface for external agents, OpenAPI validation, real e2e tests—3 releases in 1h 37m.",
          },
          codeBlock: {
            filename: "terminal",
            language: "bash",
            code: `# CLI agent-experience tooling (v0.32.0+)
monoagentcli workflow run my-workflow --json --dry-run  # preview execution plan
monoagentcli workflow run my-workflow --no-wait          # fire-and-forget, exit 0 immediately
monoagentcli workflow validate my-workflow.json          # validate before run
monoagentcli node schema service.stripe                  # inspect node schema (75 of 110 types)

# MCP server for AI agents (stdio JSON-RPC 2.0, 11 tools)
monoagentcli mcp  # workflow_list/get/validate/run/status, node_list/schema, hil_list/approve/reject, docs

# REST HTTP API (v0.33.0-v0.35.0, launched with dedicated command)
monoagentcli httpapi  # starts HTTP API server for external agents`,
          },
          keyTakeaways: [
            "v0.32.0 (Sept 1, 2026): MIT license, SECURITY.md (416 lines), CI (.github/workflows/ci.yml), 4 review waves + remediation (source: CHANGELOG.md:8-191)",
            "MCP server (cmd/monoagentcli/mcp.go, stdio JSON-RPC 2.0): 11 tools including workflow_list/get/validate/run/status, node_list/schema, hil_list/approve/reject, docs",
            "REST HTTP API: v0.33.0-v0.35.0 (Sept 1, 14:55-16:32, 1h 37m)—read/mutating surface via monoagentcli httpapi, OpenAPI validation, e2e tests (issue #20)",
            "v0.37.0 (Sept 4, 2026): Linux/arm64 binary (commit 08fb4c5), webkit2gtk-4.1 Wails GUI support (commit 54e2fb8)",
          ],
        },
        {
          id: "whats-next",
          heading: "4. What mono-agent Actually Is Today",
          subheading: "90+ node types, zero CGO, three interfaces, cross-platform, and 121 releases in 6 months",
          paragraphs: [
            "As of v0.37.0 (September 4, 2026), mono-agent is a single static Go binary (zero CGO, no Docker, no Node.js runtime) with 90+ built-in node types (150 with -tags social opt-in build): services like GitHub, Google (Sheets/Gmail/Drive), Stripe, Salesforce, HubSpot, Jira, Linear, Notion, Airtable; databases, HTTP, data transforms; and comms like Gmail, Outlook, Slack, Telegram, Discord (source: README:24).",
            "The workflow engine is a DAG executor with Kahn topological sort cycle detection, template expressions {{variable.path}} with dot notation, per-node on_error semantics (stop, continue, skip, error_branch), honest run statuses (partial failures surface as SUCCESS_WITH_ERRORS, never green), and webhook/cron/manual triggers. Hybrid storage: JSON workflow files + SQLite, with full execution history (source: README:24, 132-138).",
            "Three interfaces: visual canvas editor (Wails desktop GUI), 70+-command CLI with JSON output everywhere, and built-in MCP server for AI agent safe operation (source: README:26). Browser automation via bundled Chrome extension bridge to drive logged-in sessions (social platform nodes opt-in via -tags social per README:28-29). All data stays on machine; crash reports default to local files under ~/.monoagent/crashes/, filing to GitHub requires MONOAGENT_CRASH_REPORT=1 and monomind CLI on PATH (CHANGELOG.md:148-150).",
            "Release cadence: first commit March 3, 2026 (2026-03-03T00:26:17+01:00); first release (v0.1.0 annotated tag) April 2, 2026 (2026-04-02T16:13:53+02:00); v0.37.0 September 4, 2026—121 tagged versions across 6 months. Notable bursts: v0.33.0-v0.35.0 (3 releases in 1h 37m), v0.20.0 (17-commit vault in 1 day), v0.31.0-v0.37.0 (7 major releases in 10 days) (source: git tag -l, git log).",
          ],
          image: {
            src: "/images/blog/gemini_1788597025_0.png",
            alt: "Cross-platform release artifacts showing Linux arm64, macOS, Windows binaries",
            caption: "v0.37.0 (Sept 4, 2026): Linux/arm64 + webkit2gtk-4.1 support. Single static Go binary, zero CGO, no Docker—runs on macOS, Windows, Linux x64/arm64.",
          },
          keyTakeaways: [
            "90+ built-in node types (150 with -tags social); zero CGO, no Docker, no Node.js runtime (source: README:24-25)",
            "Three interfaces: Wails GUI (visual canvas), 70+-command CLI (JSON everywhere), MCP server (11 tools for AI agents) (README:26)",
            "121 tagged releases from March 3 to Sept 4, 2026 (6 months)—velocity story, not vaporware (source: git tag -l, git log)",
            "mono-agent is open source; usage policy at docs/USAGE_POLICY.md (own accounts only, approval gates, platform ToS apply per README:34-42)",
          ],
        },
      ],
      conclusion: [
        "mono-agent isn't a future roadmap or a conceptual prototype—it's a shipping product with 121 tagged releases across 6 months, live integrations (Agent Exec Protocol adoption v0.31.0 same day as monomind 2.10.0), and production-ready trust features (MIT license, SECURITY.md, CI, encrypted vault, MCP server, REST API). The velocity is real: v0.20.0 shipped a complete encrypted vault in 17 commits in one day, v0.33.0-v0.35.0 shipped a REST API in 3 releases over 1h 37m, and v0.32.0 hardened the platform with four review waves and 9 security remediations.",
        "What makes mono-agent different from cloud workflow platforms is the local-first posture: single static Go binary, zero CGO, embedded SQLite, no Docker, no telemetry, all data stays on your machine. What makes it different from self-hosted n8n is the deployment simplicity: download one binary, run it, no Node.js runtime or container orchestration required.",
        "mono-agent is open source. The repository is at github.com/monoes/mono-agent, the usage policy is at docs/USAGE_POLICY.md, and the full architectural docs are in the docs/ directory.",
      ],
    },
  },
  {
    slug: "introducing-monoclip",
    title: "MonoClip: The Clipboard Manager That Speaks MCP",
    subtitle: "AI-native clipboard manager with mclip CLI + MCP server, cross-platform (macOS/Windows/Linux with Wayland), Tauri 2, and monomind crash reporting integration",
    excerpt: "MonoClip is an AI-native clipboard manager: mclip CLI for any AI, mclip mcp for Claude Desktop/Cursor/Windsurf, cross-platform (macOS/Windows/Linux with Wayland support), fully automatic updates, and Tauri 2 for small binaries and fast startup.",
    date: "September 5, 2026",
    readTime: "6 min read",
    featured: false,
    tags: ["Release", "mono-clip", "AI Integration", "MCP"],
    author: {
      name: "Monoes Team",
      role: "mono-clip Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1788597031_0.png",
      alt: "MonoClip UI showing grid of clipboard items with thumbnails and AI integration",
      caption: "MonoClip: AI-native clipboard manager with mclip CLI, MCP server, and cross-platform support (macOS/Windows/Linux with Wayland).",
    },
    content: {
      introduction: [
        "Most clipboard managers are either platform-locked utilities or heavy Electron apps. MonoClip is different: it's an AI-native clipboard manager built with Tauri 2 (README states roughly 8 MB binary, 30 MB RAM, sub-200ms startup compared to typical Electron apps), with a mclip CLI that generates markdown context for any AI and a mclip mcp MCP server for Claude Desktop, Cursor, and Windsurf.",
        "Starting as a macOS-only app (v0.1.0), MonoClip evolved to full cross-platform support: Windows (v0.2.10), Linux (v0.2.12) with Wayland support via XDG Desktop Portal. This post walks through the product's evolution: v0.2.0's AI integration (mclip context + mclip mcp with 8 tools), cross-platform journey, v0.2.9's fully automatic updates, and v0.2.12's monomind crash reporting integration.",
      ],
      sections: [
        {
          id: "ai-native-clipboard",
          heading: "1. AI-Native from Day One: mclip context and mclip mcp (v0.2.0)",
          subheading: "CLI for markdown context blocks, MCP server with 8 tools for Claude Desktop/Cursor/Windsurf",
          paragraphs: [
            "v0.2.0 introduced mclip CLI bundled with the app, installing to ~/.local/bin with commands for list, add, remove, pin, unpin, and folder operations (commit 6c734f0 'feat: add mclip CLI bundled with the app'). The same release added AI integration via commit 4e9b2ed 'feat: add mclip context and mclip mcp for AI integration': mclip context generates a markdown context block for any AI (not just MCP-compatible ones), and mclip mcp runs a JSON-RPC stdio MCP server with 8 tools.",
            "The 8 MCP tools (documented in README:262-292, verified in src-tauri/src/bin/mclip.rs:433-675) are: list_clips, add_clip, get_clip, remove_clip, pin_clip (boolean parameter covers pin/unpin), list_folders, create_folder, delete_folder. This makes MonoClip among the first Monoes products with native MCP support. Integration is documented with setup instructions for Claude Desktop, Cursor, and Windsurf—each editor's MCP config points to mclip mcp as a stdio server.",
            "The CLI implementation is at src-tauri/src/bin/mclip.rs (currently 831 lines). Beyond text, v0.2.0 also added image and file clipboard support via commit 83ea5f6 'feat: add image and file/folder clipboard support + reliability fixes', documented in README:51-52: 'Copy an image—see the thumbnail. Copy a file or folder in Finder—get the full path.'",
          ],
          image: {
            src: "/images/blog/gemini_1788597032_0.png",
            alt: "mclip CLI and MCP server integration diagram showing connection to Claude Desktop, Cursor, Windsurf",
            caption: "mclip CLI (markdown context for any AI) + mclip mcp (JSON-RPC stdio MCP server with 8 tools for Claude Desktop/Cursor/Windsurf)—v0.2.0.",
          },
          codeBlock: {
            filename: "terminal",
            language: "bash",
            code: `# Generate markdown context block for any AI (not MCP-specific)
mclip context

# Run MCP server (stdio JSON-RPC) for Claude Desktop/Cursor/Windsurf
mclip mcp

# CLI commands: list, add, remove, pin, folders
mclip list --limit 10
mclip add "text to save"
mclip pin <clip-id>
mclip folder create "AI Prompts"`,
          },
          keyTakeaways: [
            "v0.2.0: mclip CLI + mclip context (markdown for any AI) + mclip mcp (MCP server) (source: commits 6c734f0, 4e9b2ed)",
            "8 MCP tools: list_clips, add_clip, get_clip, remove_clip, pin_clip (boolean covers pin/unpin), list_folders, create_folder, delete_folder (README:262-292, mclip.rs:433-675)",
            "Among the first Monoes products with native MCP support—integrates with Claude Desktop, Cursor, Windsurf",
            "Image and file clipboard support: thumbnails for images, full paths for files/folders (commit 83ea5f6, README:51-52)",
          ],
        },
        {
          id: "cross-platform-evolution",
          heading: "2. Cross-Platform Evolution: macOS → Windows → Linux with Wayland",
          subheading: "Windows support (v0.2.10), Linux with Wayland via XDG Desktop Portal (v0.2.12)",
          paragraphs: [
            "MonoClip started macOS-only: v0.1.0 shipped only for Apple Silicon (aarch64.dmg per gh release asset list). v0.2.10 added Windows support via commit 9a239fc 'feat: add Windows release target and cross-platform build support', with full implementation in commit 90e58be: HOME → USERPROFILE fallback for DB/images/crash reports, Win32 SendInput for Ctrl+V auto-paste and Ctrl+C selection capture, mclip installs to %USERPROFILE%\\.monoclip\\bin + user PATH via registry, platform-aware UI (Ctrl vs Cmd shortcuts), and updater picking .exe/.msi assets.",
            "v0.2.12 brought Linux support via commit a5f3824 'feat: add Linux release support (AppImage, deb, rpm)' with all three bundle formats for x86_64 (AppImage self-updates; deb/rpm point to release page). The same release added Wayland global shortcuts via commit cd52078 'fix: make master shortcut changes take effect live, add Wayland support': XDG Desktop Portal GlobalShortcuts interface via ashpd library (src-tauri/src/shortcuts/portal.rs:18, Cargo.toml shows ashpd 0.13), requiring compositor backend support (GNOME 48+, KDE Plasma 6.4+ documented in README:136-137; COSMIC not yet supported). X11 path unchanged via tauri-plugin-global-shortcut. Known limitation: folder shortcuts still X11-only (README:136-137).",
            "Cross-platform clipboard specifics: macOS uses NSPasteboard changeCount polling (reliability fixed in v0.2.7/v0.2.8 via commits 7ffa94f, 52e25d4); Windows uses Win32 SendInput for auto-paste and Ctrl+C for selection capture; Linux X11 works fully, Wayland master shortcut via XDG portal (folder shortcuts X11-only), no auto-paste (user must Ctrl+V manually). Linux system deps documented at README:153-159.",
          ],
          image: {
            src: "/images/blog/gemini_1788597033_0.png",
            alt: "Cross-platform evolution timeline showing macOS, Windows, Linux with Wayland support",
            caption: "Platform evolution: macOS-only (v0.1.0) → Windows (v0.2.10) → Linux with Wayland (v0.2.12).",
          },
          quote: {
            text: "Wayland support via XDG Desktop Portal GlobalShortcuts (ashpd)—requires GNOME 48+, KDE Plasma 6.4+; COSMIC not yet supported. Folder shortcuts still X11-only. We're being explicit about the gaps.",
            author: "README:136-137",
          },
          keyTakeaways: [
            "v0.1.0: macOS-only (Apple Silicon aarch64.dmg) (source: gh release asset list)",
            "v0.2.10: Windows support (commit 9a239fc)—USERPROFILE fallback, Win32 SendInput, registry PATH, .exe/.msi updater",
            "v0.2.12: Linux (AppImage/deb/rpm for x86_64, commit a5f3824) + Wayland (XDG Portal GlobalShortcuts via ashpd, commit cd52078)",
            "Wayland limitation: GNOME 48+, KDE Plasma 6.4+ required; folder shortcuts X11-only; COSMIC not supported (README:136-137)",
          ],
        },
        {
          id: "automatic-updates-and-reliability",
          heading: "3. Fully Automatic Updates and Cross-Product Integration",
          subheading: "Zero-touch updates (v0.2.9), monomind crash reporting (v0.2.12), and critical reliability fixes",
          paragraphs: [
            "v0.2.9 introduced fully automatic updates via commit 061359a 'feat: fully automatic update—download, install, relaunch without user intervention'. The updater supports both Homebrew and direct-install paths, downloads the DMG, mounts it, copies to /Applications, unmounts, and relaunches—showing progress toasts to the user but requiring no manual steps.",
            "v0.2.12 added monomind integration for crash reporting via commit f27dc43 'feat: auto-report uncaught panics as GitHub issues'. The panic hook implementation at src-tauri/src/crash_report.rs (110 lines, registered from lib.rs) attempts to shell out to monomind report-crash --repo monoes/mono-clip --title <title> --body <body>, trying monomind on PATH first with a 20-second timeout, then falling back to npx -y monomind report-crash, and finally saving crashes to ~/.monoclip/crashes/{timestamp}.md locally if monomind isn't installed—no data leaves the machine without monomind present. The real implementation uses std::env::var_os(\"HOME\").or_else(|| USERPROFILE) for cross-platform path handling, not literal tilde expansion.",
            "Earlier reliability fixes were critical for clipboard capture: v0.2.7 rewrote NSPasteboard changeCount handling via commit 7ffa94f 'fix: reliable clipboard capture using NSPasteboard changeCount', and v0.2.8 prevented watcher thread death via commit 52e25d4 'fix: prevent watcher thread death causing permanent clipboard capture loss'. v0.2.13 (current version) fixed a critical mclip executable issue: commit 3c70ca1 'fix: mclip shipped non-executable in every release bundle'—the bundled mclip binary was 644 (not executable) in all prior Unix releases because the build step creates a 644 placeholder, then cp preserves destination mode. Fixed with explicit chmod +x after copy, affecting all platforms (macOS, Linux)—v0.2.12 and earlier had broken mclip.",
          ],
          image: {
            src: "/images/blog/gemini_1788597034_0.png",
            alt: "monomind crash reporting integration showing panic hook and fallback to local crash files",
            caption: "monomind crash reporting (v0.2.12): panic hook → monomind report-crash (if on PATH) → npx fallback → local ~/.monoclip/crashes/*.md if monomind absent.",
          },
          keyTakeaways: [
            "v0.2.9: Fully automatic updates—download, install, relaunch without user intervention (commit 061359a)",
            "v0.2.12: monomind crash reporting integration (commit f27dc43, src-tauri/src/crash_report.rs 110 lines)—monomind on PATH → npx fallback → local file if absent",
            "Critical reliability fixes: v0.2.7 NSPasteboard changeCount (commit 7ffa94f), v0.2.8 watcher thread death prevention (commit 52e25d4)",
            "v0.2.13: Fixed mclip non-executable in all prior Unix releases (commit 3c70ca1)—v0.2.12 and earlier had broken mclip",
          ],
        },
      ],
      conclusion: [
        "MonoClip isn't a future roadmap or a platform-locked niche tool—it's a shipping, cross-platform, AI-native clipboard manager with 15 tagged releases. The evolution is real: macOS-only (v0.1.0) → Windows support (v0.2.10) → Linux with Wayland (v0.2.12), with AI integration (mclip CLI + MCP server with 8 tools) shipping in v0.2.0 and monomind crash reporting integration in v0.2.12.",
        "The honest gaps: Wayland support requires GNOME 48+ or KDE Plasma 6.4+ (COSMIC not yet supported), folder shortcuts are still X11-only on Linux, and Linux has no auto-paste (user must Ctrl+V manually). v0.2.13 fixed a critical bug where mclip shipped non-executable in all prior Unix releases—so v0.2.12 and earlier had broken CLI on macOS/Linux.",
        "MonoClip is built with Tauri 2: README states roughly 8 MB binary vs typical 150 MB Electron, 30 MB RAM vs 300 MB, sub-200ms startup vs typical 2s. Tech stack: Svelte 5 (runes) + Vite + Tailwind CSS 3 frontend, Rust backend, SQLite (rusqlite, WAL mode), tauri-plugin-clipboard-manager, tauri-plugin-global-shortcut, tauri-plugin-autostart (README:295-322). Repository at github.com/monoes/mono-clip.",
      ],
    },
  },

  // --- GRAPH ENGINEERING DEEP DIVE (Andrew Ng playbook adaptation) ---
  {
    slug: "graph-engineering-multi-agent-systems",
    title: "Graph Engineering for Multi-Agent Systems: How Monomind Makes Agent Organizations Programmable",
    subtitle: "Andrew Ng's July 2026 playbook reframes multi-agent AI as graph engineering - nodes, edges, and graphs that restructure themselves as work unfolds. Here is how Monomind's org runtime implements it, with the honest gaps called out.",
    excerpt: "Loops make agent behavior programmable; graphs make agent organizations programmable. A close look at how Monomind adapted Andrew Ng's graph engineering playbook into a dynamic work graph with split, merge, cancel, structured handoffs, and cost-efficient planner-and-workers patterns.",
    date: "August 12, 2026",
    readTime: "12 min read",
    featured: true,
    tags: ["Architecture", "Graph Engineering", "Multi-Agent", "Monomind"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1786531382_0.png",
      alt: "Two overlapping graphs - a stable org-graph of named agent roles in gold, and a dynamic work-graph of tasks that split and merge as dashed lines, on an ivory editorial canvas",
      caption: "Graph engineering runs two graphs at once: a stable org-graph (who) and a dynamic work-graph (what, right now). Monomind hosts both inside a single OrgDaemon process.",
    },
    content: {
      introduction: [
        "For most of the last two years, the conversation around AI agents has been about prompts - getting a single model to do one thing well. Then it became about loops - trigger, act, verify, retry - turning one agent's behavior into a repeatable cycle. In July 2026, Andrew Ng's team published a short playbook called \"Graph Engineering for Multi-Agentic Systems\" that argues the next stage is already here, and it is not about either of those things. It is about graphs.",
        "The thesis is compact enough to fit in one sentence: loops make agent behavior programmable, but graphs make agent organizations programmable. A loop is a subroutine. A graph is a program. Once you are running more than one agent, the interesting engineering is no longer what any single agent does on its turn - it is how the agents are wired together, what flows along the wires, and how the wiring itself changes while the work is happening.",
        "Monomind's org runtime was already built around that intuition: real, provider-backed agent sessions coordinated through an append-only event bus and gated by per-role policy. A few commits ago we took the playbook's seven concepts and turned them into concrete machinery inside that runtime. This article is an honest walk through what that adaptation looks like in code, where it lands cleanly, and where the playbook's ambitions are still scaffolding rather than working behavior.",
      ],
      sections: [
        {
          id: "from-loops-to-graphs",
          heading: "1. The Three-Stage Progression: Prompts, Loops, Graphs",
          subheading: "Why the unit of engineering moved from a string to a cycle to a graph",
          paragraphs: [
            "The playbook lays out a progression, and it is worth restating because it explains why the abstractions in Monomind's org runtime look the way they do. Prompt engineering controls one model response; its primitive is a string. Loop engineering controls one agent's behavior cycle - trigger, act, verify, retry - and its primitive is the loop. Graph engineering controls the organization of multiple agents; its primitive is a graph of nodes (agents) and edges (dependencies and handoffs).",
            "Each stage does not replace the previous one - it contains it. A graph node still runs a loop, and that loop still issues prompts. What changes is the unit a developer reasons about. When you have one agent, you tune its loop. When you have eight, tuning eight loops in isolation is the wrong scale of problem - you need to engineer the topology that connects them, the contracts that cross the edges, and the rules that govern what happens when a node fails or the work itself changes shape.",
            "That last point is the important one. Most production multi-agent systems are described as graphs, but under the hood they are frozen graphs: a fixed pipeline defined before the run starts, executed top to bottom. The playbook's argument is that a real work graph is not frozen. It restructures itself while work is happening - branches split when scope expands, parallel paths merge when they converge early, nodes disappear when evidence makes them moot. Engineering that restructuring, not just the initial topology, is what graph engineering actually means.",
          ],
          quote: {
            text: "Loops make agent behavior programmable. Graphs make agent organizations programmable.",
            author: "Graph Engineering for Multi-Agentic Systems playbook (Ng, July 2026)",
          },
          keyTakeaways: [
            "Prompt → loop → graph is a progression of scale, not replacement: a graph node still runs a loop that issues prompts.",
            "The hard part of multi-agent engineering is not the initial topology - it is engineering how the topology changes mid-run.",
            "A frozen pipeline calling itself a graph is the common anti-pattern the playbook is arguing against.",
          ],
        },
        {
          id: "two-graphs-not-one",
          heading: "2. Two Graphs, Not One: Who Versus What-Right-Now",
          subheading: "The org-graph is stable and answers who; the work-graph is ephemeral and answers what, right now",
          paragraphs: [
            "The single most useful idea in the playbook is that a production multi-agent system runs two distinct graphs at the same time, and confusing them is the source of a lot of brittle designs. The org-graph is structural and stable: long-lived agents with named roles, defined reporting lines, zone ownership, and preserved memory. The work-graph is dynamic and ephemeral: task nodes that exist only as long as the work exists, with edges that split, merge, and dissolve as runtime evidence arrives.",
            "Monomind's org runtime has always been split exactly along this line, even before the playbook landed. The org-graph lives in the OrgDef - a config file at .monomind/orgs/<name>.json that declares roles (id, title, type, reports_to), their per-role policy, and the provider each role runs on. That file changes between runs, not during them: redeployment changes the org-graph, runtime does not. The work-graph lives in TaskDag, an in-memory directed-acyclic-graph of tasks that is born empty at the start of each run and is mutated continuously as the run unfolds.",
            "Before the playbook adaptation, TaskDag was honest but limited: it could add a task, complete one, or fail one. That is enough to express a static plan, which is exactly the frozen-pipeline shape the playbook pushes back against. The adaptation graduates TaskDag into a genuine dynamic work graph by giving it three new operations that match how real work restructures itself: split, merge, and cancel.",
          ],
          codeBlock: {
            filename: ".monomind/orgs/example.json (org-graph, stable)",
            language: "json",
            code: `{
  "name": "example",
  "roles": [
    {
      "id": "advisor",
      "title": "Advisor (Planner)",
      "type": "boss",
      "reports_to": null,
      "provider": { "kind": "subscription" }
    },
    {
      "id": "worker-1",
      "title": "Worker 1",
      "type": "specialist",
      "reports_to": "advisor",
      "adapter_config": { "model": "claude-haiku-4-5-20251001" }
    }
  ]
}`,
          },
          keyTakeaways: [
            "The org-graph (roles, reporting lines, policy) is stable across a run; the work-graph (tasks, dependencies) is ephemeral and mutable.",
            "Monomind separates them cleanly: OrgDef is the org-graph, TaskDag is the work-graph, and neither is stored in the other.",
            "Pre-adaptation TaskDag could only add, complete, or fail - the static-pipeline shape the playbook argues against.",
          ],
        },
        {
          id: "dynamic-work-graph",
          heading: "3. The Dynamic Work Graph: Split, Merge, Cancel",
          subheading: "Three operations that restructure the DAG while it is running - with dependency rewiring and cycle detection",
          paragraphs: [
            "The centerpiece of the adaptation is three new operations on TaskDag, each mapping to a concrete runtime trigger. split(parentId, children) handles scope expansion: when a task turns out to be bigger than expected, a role splits it into parallel children. The parent moves to a terminal 'split' status, every child inherits the parent's dependencies, and - critically - every downstream task that depended on the parent is automatically rewired to depend on all of the children. The children carry a splitFrom field pointing back to the parent, so the lineage is auditable even after the parent is gone.",
            "merge(sourceId, targetId) is the symmetric operation for early convergence: when two parallel branches produce overlapping work, a role merges one into the other. The source moves to 'merged' with a mergedInto pointer, its dependencies are unioned into the target's, and downstream tasks are rewired from the source to the target. cancel(taskId, reason) handles the case where new evidence makes a planned task moot: the task moves to 'cancelled' and, because cancelled is a satisfied state, anything that was waiting on it is immediately unblocked and dispatched.",
            "What makes these safe to call mid-run, rather than a way to corrupt a DAG, is that each one does an honest cycle check after rewiring. If a split or merge would introduce a cycle, the operation is rolled back and throws - the parent's status is restored, the new children are deleted, and the run continues as if the call never happened. The DAG never enters an inconsistent state, even when an agent proposes a restructuring that would have created a loop.",
          ],
          image: {
            src: "/images/blog/gemini_1786531423_0.png",
            alt: "An isometric directed acyclic graph reorganizing itself - a parent node splitting into three children, two branches merging into one, and one node dissolving to show cancellation, with dependency arrows rewiring",
            caption: "split, merge, and cancel restructure the work graph at runtime. Children inherit the parent's deps; downstream tasks are rewired to all children; cancelled tasks satisfy their dependents so downstream is unblocked.",
          },
          codeBlock: {
            filename: "agent tool calls (session.ts)",
            language: "json",
            code: `// Scope expands - split into parallel children
{ "tool": "org_task_split",
  "args": { "parentId": "task-3",
            "children": [
              { "title": "Extract entities", "assignee": "entity-extractor" },
              { "title": "Extract relationships", "assignee": "relationship-resolver" }
            ] } }

// Parallel branches converge early - fold one into the other
{ "tool": "org_task_merge",
  "args": { "sourceId": "task-5", "targetId": "task-6" } }

// Evidence made a planned task moot - cancel and unblock downstream
{ "tool": "org_task_cancel",
  "args": { "taskId": "task-2", "reason": "source doc already covered this" } }`,
          },
          keyTakeaways: [
            "split() rewires downstream tasks to depend on ALL children; children carry a splitFrom lineage pointer.",
            "merge() unions the source's deps into the target and rewires downstream to the target; source gets a mergedInto pointer.",
            "cancel() treats 'cancelled' as a satisfied state, so dependents are immediately promoted to ready and dispatched.",
            "Every split and merge runs cycle detection on the result and rolls back atomically if it would introduce a loop.",
          ],
        },
        {
          id: "structured-handoffs",
          heading: "4. Structured Handoffs: Typed Envelopes Across Node Boundaries",
          subheading: "Replacing freeform messages with a schema for context, artifacts, decisions, and next action",
          paragraphs: [
            "An edge in a work graph is only as good as what crosses it. The playbook's handoff-protocol concept is that the package a downstream agent receives should be a typed structure - context, artifacts produced, decisions made, and the next action expected - rather than a blob of freeform text the upstream agent happened to write. Miss a field on a freeform message and the downstream agent acts without information it needed; miss a field on a typed envelope and the schema rejects it before delivery.",
            "Monomind encodes this as OrgHandoffSchema, a Zod-validated envelope with four compartments. contextPackage is an array of {source, summary} slices that give the receiver the background without forcing it to re-read everything. artifacts is an array of {path, description} references to the files or outputs the handoff is about. decisions is an array of {text, rationale} records so the reasoning behind a choice travels with it, not just the outcome. nextAction is the one required field - a concrete statement of what the receiver is expected to do next.",
            "It is worth being precise about how far this goes. The schema exists, validates, and is the documented shape for org_send payloads; the agents in the advisor-orchestrator template are explicitly instructed to report results with a structured handoff. The envelope makes a handoff machine-checkable and far less lossy than prose. But Monomind does not yet force every inter-role message through this schema at the transport level - a role can still send a plain message. The typed handoff is the recommended, schema-backed shape, not a hard runtime gate.",
          ],
          image: {
            src: "/images/blog/gemini_1786531460_0.png",
            alt: "Typed context-package envelopes flowing along thin gold lines between agent nodes, each envelope carrying labeled compartments for context, artifacts, decisions, and next action",
            caption: "OrgHandoffSchema is a typed envelope: contextPackage, artifacts, decisions, nextAction. The schema rejects a malformed handoff before delivery; a freeform message cannot guarantee that.",
          },
          codeBlock: {
            filename: "OrgHandoffSchema (types.ts)",
            language: "typescript",
            code: `export const OrgHandoffSchema = z.object({
  taskId: z.string().optional(),
  contextPackage: z.array(
    z.object({ source: z.string(), summary: z.string() })
  ).default([]),
  artifacts: z.array(
    z.object({ path: z.string(), description: z.string().optional() })
  ).default([]),
  decisions: z.array(
    z.object({ text: z.string(), rationale: z.string().optional() })
  ).default([]),
  nextAction: z.string(),   // the only required field
});`,
          },
          keyTakeaways: [
            "OrgHandoffSchema has four compartments: contextPackage, artifacts, decisions, and the required nextAction.",
            "Each slice/artifact/decision carries its own source/path/rationale so provenance travels with the handoff.",
            "The schema validates and is the documented org_send shape, but plain messages are still allowed - it is a recommended envelope, not yet a transport-level gate.",
          ],
        },
        {
          id: "work-graph-generators",
          heading: "5. Work Graph Generators: org_plan_graph",
          subheading: "Proposing a full work graph in one call, with cross-reference resolution between named tasks",
          paragraphs: [
            "The playbook's fourth concept is the work-graph generator: logic that takes an incoming task and produces the graph - deciding which nodes to spawn, what order to run them in, and where parallelism is safe. Without it, a coordinator role has to create tasks one at a time and figure out dependencies as it goes, which is slow and token-expensive. With it, a planner can declare the whole shape of the work in a single tool call and let the runtime materialize it.",
            "Monomind implements this as org_plan_graph. A role submits an array of task specs, each with a local name, a title, an assignee, and an after array referencing other specs by name. The runtime runs a fixed-point resolution loop: it walks the pending specs repeatedly, creating each one only once every name in its after array has either been created in this same plan or already exists in the DAG. The after field accepts either a local plan name or a pre-existing task id, so a plan can build on work that is already in flight rather than only on itself.",
            "If the loop exhausts itself with specs still pending - meaning the plan contained a forward reference it could not resolve - org_plan_graph returns a structured error naming the unresolved specs, alongside the tasks it did manage to create. Because each individual add runs TaskDag's built-in cycle detection, a plan whose after-edges form a cycle is rejected mid-build rather than producing a corrupt graph. It is the same dynamic work graph, just populated in one batch instead of node by node.",
          ],
          codeBlock: {
            filename: "org_plan_graph - propose a full graph in one call",
            language: "json",
            code: `{
  "tool": "org_plan_graph",
  "args": {
    "tasks": [
      { "name": "ingest",  "title": "Ingest source documents",  "assignee": "entity-extractor",   "after": [] },
      { "name": "resolve", "title": "Resolve coreferences",      "assignee": "relationship-resolver", "after": ["ingest"] },
      { "name": "validate","title": "Validate against glossary", "assignee": "ontology-validator", "after": ["resolve"] },
      { "name": "learn",   "title": "Commit graph to org memory","assignee": "kg-lead",            "after": ["validate"] }
    ]
  }
}

// unresolved forward references come back as a structured error:
{ "error": "unresolved dependencies in plan: learn",
  "created": [ { "name": "ingest", "id": "task-1", "status": "ready" } ] }`,
          },
          keyTakeaways: [
            "org_plan_graph takes named task specs with after-edges and resolves them in a fixed-point loop.",
            "after accepts a local plan name OR an existing task id, so plans can extend a graph already in flight.",
            "Unresolved references return a structured error plus the tasks that did create successfully - the plan is not all-or-nothing.",
          ],
        },
        {
          id: "observability-and-failure-routing",
          heading: "6. Observability and Failure Routing - and an Honest Gap",
          subheading: "Per-node tracing and per-node failure rules: what shipped, and what is still scaffolding",
          paragraphs: [
            "Two of the playbook's concepts - graph observability (per-node traces: which nodes ran, in what order, at what latency and token cost) and per-node failure routing (retry, fallback, escalate rules per node, not just per role) - are the ones where the adaptation is most partial, and it would be dishonest to pretend otherwise. We added the shape of both, and we want to be explicit about how far each one actually goes.",
            "On observability, the BusEvent type union now includes a 'trace' event kind, and the event interface carries traceNodeId, traceDurationMs, traceTokensIn, and traceTokensOut fields for per-node execution traces. The OrgBus itself is type-agnostic - it is an append-only JSONL log with in-process fanout, and it will faithfully persist and fan out any trace event it is handed. What is not there yet is an emitter: no code in the org runtime currently produces a 'trace' event. The pathway is an open extension point for future OpenTelemetry and cost-tracking work, not a live feature you can read off a dashboard today.",
            "Failure routing is in the same state, one layer down. FailureRoutingSchema - retry (maxAttempts, backoffMs), fallbackAssignee, escalate - is attached to the org's run_config and validates cleanly, so you can write a config that declares a per-role fallback. But no runtime code reads run_config.failure_routing yet to actually retry, fall back, or escalate. What does work end-to-end is the older, coarser-grained circuit_breaker: after a configurable number of consecutive non-success session results from a role (default five), the circuit trips, the role's mailbox is closed, and an audit event records it. That is enforced today; per-node failure routing is the documented next step on top of it.",
          ],
          quote: {
            text: "If a blog post intends to describe retry, fallback, escalate, or trace emission as functioning behavior, those statements would not match the source as of this commit. We would rather say that clearly than have you find out otherwise.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "BusEvent has a 'trace' type and four trace* fields, and OrgBus will carry them - but no code emits trace events yet. It is a forward-compatible extension point, not a live feature.",
            "FailureRoutingSchema (retry / fallbackAssignee / escalate) validates and is accepted by run_config, but no runtime code reads it yet - it is configured-but-not-enforced.",
            "circuit_breaker IS fully wired: after N consecutive failures (default 5) the role's mailbox closes and an audit event fires.",
          ],
        },
        {
          id: "patterns-advisor-orchestrator-and-zone-defense",
          heading: "7. Patterns: Advisor-Orchestrator, Zone Defense, and a Multi-Agent KG Pipeline",
          subheading: "First-class org templates that encode the playbook's recurring graph shapes",
          paragraphs: [
            "The playbook closes with three named patterns. Advisor-orchestrator puts one expensive planner node in front of several cheap worker nodes - the planner decomposes and synthesizes, the workers execute - and reports roughly ninety-two percent of single-agent quality at about sixty-three percent of the cost. Zone defense gives long-lived specialists stable domain ownership so they accumulate context over time. Multi-LLM council fixes the topology and adds anti-groupthink deliberation gates. The adaptation ships two of these as first-class org templates you can create with a single command.",
            "The advisor-orchestrator template is a three-role org: an advisor (boss, default frontier model) that reads the full task context, calls org_plan_graph to propose the work graph in one shot, and synthesizes worker outputs; and two workers (on claude-haiku-4-5, the fast model) that execute assigned tasks, report results via a structured handoff, and flag scope expansion for org_task_split. The model split is not decorative - it is the economics. Verification and mechanical work spend roughly a third of the tokens of a frontier model for checklist-shaped work, so the template routes accordingly.",
            "The kg-extraction template is a four-role multi-agent pipeline for pulling a validated knowledge graph out of source documents: a kg-lead boss decomposes the work and calls org_learn with the final validated graph, an entity-extractor reads chunks and pulls entities, a relationship-resolver resolves coreferences and emits typed source-relation-target edges, and an ontology-validator (on the fast model) checks edges against the existing glossary and rejects malformed triples before they reach org_learn. It is the playbook's zone-defense idea applied to a concrete extraction problem - each specialist owns one well-bounded step and hands off a typed package to the next.",
          ],
          image: {
            src: "/images/blog/gemini_1786531501_0.png",
            alt: "An advisor-orchestrator pattern - one large central gold planner node radiating thin espresso lines to several smaller fast worker nodes arranged around it, each worker returning results to the planner",
            caption: "The advisor-orchestrator template: one frontier-model planner decomposes and synthesizes; cheap fast-model workers execute. The model split is the economics - mechanical work spends a third of the tokens.",
          },
          codeBlock: {
            filename: "terminal",
            language: "bash",
            code: `# Create either pattern as a runnable org in one command
npx monomind@latest org create my-planner --template advisor-orchestrator
npx monomind@latest org create my-kg      --template kg-extraction

# Then run it - the advisor will call org_plan_graph to propose the work graph
npx monomind@latest org run my-planner --goal "<your objective>"`,
          },
          keyTakeaways: [
            "advisor-orchestrator: one frontier-model planner + fast-model workers; the template wires org_plan_graph and org_task_split into the role responsibilities directly.",
            "kg-extraction: a 4-role zone-defense pipeline (lead, entity-extractor, relationship-resolver, ontology-validator) ending in org_learn.",
            "FAST_MODEL is claude-haiku-4-5-20251001; review/QA/worker roles use it, coordinators keep the default strongest model.",
          ],
        },
      ],
      conclusion: [
        "Graph engineering is a useful frame because it names the thing that was already hard about multi-agent systems - not the agents, but the wiring, and especially the wiring that changes while the work is happening. Monomind's adaptation takes the playbook's seven concepts and lands five of them as fully-wired machinery: the two-graphs split (OrgDef and TaskDag), the dynamic work graph (split, merge, cancel with rewiring and cycle detection), the work-graph generator (org_plan_graph), structured handoffs (OrgHandoffSchema), and two first-class org templates (advisor-orchestrator and kg-extraction). Sixty-one tests in tests/orgrt cover the new behavior, and a live four-agent release-pipeline run exercised org_plan_graph, auto-dispatch, and structured handoffs end to end.",
        "The remaining two concepts - per-node trace emission and per-node failure routing - are present as schema and validated extension points but are not enforced at runtime yet, and this article says so plainly rather than dressing them up as shipped features. The circuit breaker, which is enforced, does the coarser-grained version of the job today. If you want to see the working parts in code, everything lives under packages/@monomind/cli/src/orgrt/, the source-of-truth doc is docs/graph-engineering-playbook.md, and Monomind is Apache-2.0 licensed and open source.",
      ],
    },
  },

  // --- 5 REAL RELEASE ARTICLES (chronological) ---
  {
    slug: "monomind-v22-org-runtime-v2",
    title: "Monomind v2.2: Org Runtime v2 - Real Agent Sessions, Not Scripted Prompts",
    subtitle: "A daemon-hosted architecture where every role in an org is a live, provider-backed agent session, governed by an in-process policy engine and streamed over an append-only event bus.",
    excerpt: "Monomind v2.2 replaces the old prompt-orchestrated org flow with Org Runtime v2: a persistent OrgDaemon that hosts real agent sessions per role, connected by an append-only OrgBus event log and gated by a per-role PolicyEngine.",
    date: "July 17, 2026",
    readTime: "8 min read",
    featured: false,
    tags: ["Release", "v2.2", "Org Runtime", "Monomind"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/agent-network-architecture.jpg",
      alt: "Abstract network diagram of interconnected agent nodes feeding into a central daemon process",
      caption: "Org Runtime v2: a single OrgDaemon process hosting multiple orgs, each with independently governed role sessions connected by a shared event bus.",
    },
    content: {
      introduction: [
        "Earlier versions of Monomind's org feature worked by having a single Claude Code boss agent, running under the Task tool, prompt its way through a org's roles and manually post updates to a dashboard. It worked, but every role's behavior lived inside one shared prompt context, and there was no structural boundary between what one role could see, call, or spend versus another.",
        "Monomind v2.2, released July 17, 2026, replaces that flow with Org Runtime v2. The core change is architectural: each role in an org is now a real, independently-running provider-backed agent session, hosted inside a long-lived OrgDaemon process, coordinated through an append-only event log, and constrained by a per-role policy engine. This post walks through the three pieces that make that possible.",
      ],
      sections: [
        {
          id: "orgdaemon-and-real-sessions",
          heading: "1. OrgDaemon: One Process, Many Orgs, Real Sessions",
          subheading: "Every role is a live agent session, not a scripted turn in a shared prompt",
          paragraphs: [
            "At the center of Org Runtime v2 is OrgDaemon, a process that can host multiple orgs concurrently. Each org is defined by a config file at .monomind/orgs/<name>.json, and each role within that config gets its own agent session - a real, provider-backed session, not a simulated or scripted stand-in inside a shared conversation.",
            "The execution path for a role is straightforward: runAgentSession() sets up the session, hands off to runOneSession() to run a single turn, which in turn calls into the underlying runner's run() method to actually talk to the provider. Because each role's session is a distinct object with its own state, one role's context window, tool calls, and conversation history never bleed into another's.",
            "This matters because it's what makes the rest of the system - the event bus, the mailbox, the policy engine - possible in the first place. You can't govern or audit a role's behavior if that role doesn't have a clean, separately addressable execution context.",
          ],
          image: {
            src: "/images/blog/art1-multi-agent-dag.jpg",
            alt: "Diagram showing a central daemon process branching into several independent agent session nodes, each labeled with a distinct role",
            caption: "Each role defined in an org config becomes its own provider-backed agent session inside the OrgDaemon process - no shared prompt context between roles.",
          },
          codeBlock: {
            filename: ".monomind/orgs/sample-team.json",
            language: "json",
            code: `{
  "name": "sample-team",
  "roles": [
    {
      "name": "lead",
      "provider": "claude-code",
      "policy": {
        "tools": { "allow": ["Read", "Edit", "Bash"] }
      }
    },
    {
      "name": "reviewer",
      "provider": "claude-code",
      "policy": {
        "tools": { "allow": ["Read"] }
      }
    }
  ]
}`,
          },
          keyTakeaways: [
            "OrgDaemon hosts multiple orgs in a single long-lived process.",
            "Each role gets its own real, provider-backed agent session - not a scripted turn inside a shared prompt.",
            "Session execution flows through runAgentSession() → runOneSession() → runner.run().",
          ],
        },
        {
          id: "orgbus-and-mailbox",
          heading: "2. OrgBus and Mailbox: How Roles Actually Communicate",
          subheading: "An append-only event log replaces the old dashboard curl posts",
          paragraphs: [
            "In the v1 flow, keeping a dashboard in sync meant the boss agent manually curl-posting status updates as it went. Org Runtime v2 removes that entirely. Every meaningful event in an org's lifecycle - a role starting, a message being sent, a tool call happening - is written to OrgBus, an append-only JSONL event log with in-process fanout.",
            "Because OrgBus is append-only, both the dashboard and any historical view of the org are reading from the same source of truth: nothing is summarized or re-derived after the fact. Messages between roles are delivered through a per-role Mailbox, so a role only ever sees the messages actually addressed to it, rather than the full firehose of the org's activity.",
            "The dashboard itself runs on port 4242 and is auto-launched by a Claude Code SessionStart hook - there's no separate CLI command to start it. It discovers running daemons through .monomind/control.json, which is how it finds the right OrgBus stream to tail.",
          ],
          image: {
            src: "/images/blog/art1-live-telemetry.jpg",
            alt: "Live telemetry-style visualization of an append-only event stream feeding multiple downstream consumers",
            caption: "OrgBus writes every org event to an append-only JSONL log with in-process fanout - the dashboard and history views both read from this single stream.",
          },
          codeBlock: {
            filename: "orgbus-event.jsonl",
            language: "json",
            code: `{"ts":"2026-07-17T14:02:31Z","org":"sample-team","role":"lead","type":"message.sent","to":"reviewer"}
{"ts":"2026-07-17T14:02:33Z","org":"sample-team","role":"reviewer","type":"session.started"}`,
          },
          keyTakeaways: [
            "OrgBus is an append-only JSONL event log with in-process fanout - the single source of truth for org activity.",
            "Per-role Mailbox delivers only the messages addressed to that role.",
            "The dashboard on :4242 is auto-launched by a SessionStart hook and discovers daemons via .monomind/control.json.",
          ],
        },
        {
          id: "policy-engine-and-migration",
          heading: "3. PolicyEngine: In-Process Governance, and Migrating from v1",
          subheading: "Tool limits, file scope, web access, and token budgets - enforced per role, with an audit trail",
          paragraphs: [
            "Each role session in Org Runtime v2 runs behind its own PolicyEngine. This is real, in-process enforcement, not documentation of intended behavior: tool allow/deny lists, file scope restrictions, web access control, and token budget caps are all checked before a role's session is permitted to act, and every decision is written to an audit trail.",
            "This is a direct consequence of the OrgDaemon architecture - because each role is a distinct session rather than a turn inside one shared prompt, the policy engine has a clean boundary to attach to. A role restricted to Read-only tools genuinely cannot invoke Edit or Bash; there's no shared context for it to reach around the restriction through.",
            "The old v1 flow - the Task-tool boss agent driving everything through prompts and manual dashboard posts - is now legacy. It's still reachable via /mastermind:runorgv1 for org configs that haven't been migrated yet, and the org migrate command converts v1 configs into the v2 shape shown earlier in this post.",
          ],
          image: {
            src: "/images/blog/art1-audit-queue.jpg",
            alt: "Queue-style visualization of policy decisions being logged in sequence, each tagged with a role and an allow or deny outcome",
            caption: "Every PolicyEngine decision - tool call, file access, web request, budget check - is written to a per-role audit trail.",
          },
          quote: {
            text: "Governance has to live inside the session boundary, not around it - otherwise it's just a label on a config file.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "PolicyEngine enforces tool allow/deny lists, file scope, web access, and token budget caps per role, with a full audit trail.",
            "Policy enforcement is possible precisely because each role runs as a separate real session, not a shared prompt turn.",
            "The v1 flow is legacy, reachable via /mastermind:runorgv1; org migrate converts v1 configs to v2.",
          ],
        },
      ],
      conclusion: [
        "Org Runtime v2 didn't add new prompts or new marketing surface area to Monomind's org feature - it replaced the execution model underneath it. Real per-role sessions, an append-only event bus, and in-process policy enforcement are the foundation every org run has been built on since v2.2. Monomind is Apache-2.0 licensed and available on GitHub.",
      ],
    },
  },
  {
    slug: "monomind-v23-local-memory-engine",
    title: "Monomind 2.3.1: Removing LanceDB, Going Local-First for Memory",
    subtitle: "600MB of native vector-DB dependencies out, local SQLite and in-process embeddings in",
    excerpt: "In the 2.3.1 release, monomind fully removed its LanceDB vector backend in favor of local SQLite storage and local MiniLM embeddings via transformers.js - no cloud vector database, no API key, no native binary bloat.",
    date: "July 18, 2026",
    readTime: "5 min read",
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    tags: ["Release", "v2.3", "Memory", "Local-First"],
    featured: false,
    coverImage: {
      src: "/images/blog/gemini_1786439651_0.png",
      alt: "A single embedded database file glowing on a local machine, replacing a large disconnected cloud vector database stack",
      caption: "2.3.1 replaces a cloud-shaped vector database dependency with a single local SQLite file.",
    },
    content: {
      introduction: [
        "Monomind's memory system used to depend on LanceDB - an embedded vector database shipped via @lancedb/lancedb and apache-arrow. It worked, but it carried roughly 600MB of native dependencies, which made installs heavier and cross-platform builds more fragile than they needed to be.",
        "In the 2.3.1 release (July 18, 2026), we removed LanceDB entirely. Memory storage now runs on local SQLite, with local embeddings computed in-process. Nothing about how memory is used changed - what changed is what's running underneath it.",
      ],
      sections: [
        {
          id: "why-remove-lancedb",
          heading: "Why LanceDB had to go",
          subheading: "Native dependency weight without a matching payoff for a local-first tool",
          paragraphs: [
            "LanceDB gave monomind a working vector store early on, but it came bundled with apache-arrow and native binaries that added significant install weight - around 600MB - for a tool meant to run comfortably on a developer's own machine.",
            "For a project whose whole premise is local-first operation, a heavy native dependency chain is friction: slower installs, more platform-specific failure modes, and a bigger attack surface to keep updated. 2.3.1 removes that dependency chain outright rather than trying to slim it down.",
          ],
          image: {
            src: "/images/blog/gemini_1786439694_0.png",
            alt: "A stack of heavy native library blocks (labeled vector DB, Arrow) being lifted away from a lightweight local application core",
            caption: "LanceDB and apache-arrow are gone - no native vector-DB dependency chain remains in the memory backend.",
          },
          keyTakeaways: [
            "LanceDB (@lancedb/lancedb + apache-arrow) is fully removed as of 2.3.1",
            "That dependency chain accounted for roughly 600MB of native install weight",
          ],
        },
        {
          id: "sqlite-and-local-embeddings",
          heading: "SQLite storage, local embeddings",
          subheading: "Text and vectors live in one local database file",
          paragraphs: [
            "In place of LanceDB, monomind now stores memory text and embedding vectors in local SQLite, using better-sqlite3 as the primary driver. Where native SQLite binaries can't load - certain platform or environment combinations - monomind falls back to sql.js, a WASM build of SQLite, to keep memory working without a native compile step.",
            "Embeddings themselves are computed locally too: monomind runs MiniLM/HuggingFace models in-process via transformers.js. There's no call out to a hosted embeddings API and no API key required to generate them - the model runs on your own hardware, on your own data.",
            "There's also a pure-JS HNSW vector index in the codebase, but it's worth being precise about what it is: a dormant fallback path, used only if native SQLite binary loading fails on a given system. It is not the active index and not a co-equal part of the standard retrieval path - SQLite is.",
          ],
          codeBlock: {
            language: "bash",
            code: `# store and retrieve memory using local SQLite + local embeddings - no external services
npx monomind@latest memory store --key "pattern-auth" --value "JWT with refresh tokens" --namespace patterns
npx monomind@latest memory search --query "authentication patterns" --namespace patterns
npx monomind@latest memory stats`,
            filename: "terminal",
          },
          image: {
            src: "/images/blog/gemini_1786439733_0.png",
            alt: "A small local server rack with a single database icon and an embedding model running entirely on-device, no cloud connection lines",
            caption: "Text and embedding vectors are stored together in local SQLite; embeddings are computed on-device via transformers.js.",
          },
          keyTakeaways: [
            "Primary backend: local SQLite (better-sqlite3), with sql.js WASM as a cross-platform fallback",
            "Embeddings run locally via MiniLM/HuggingFace models through transformers.js - no API key needed",
            "The pure-JS HNSW index exists only as a dormant fallback for native SQLite load failures, not the active index",
          ],
        },
        {
          id: "retrieval-and-package",
          heading: "How retrieval works now",
          subheading: "Dense embeddings plus lexical search, and a standalone package",
          paragraphs: [
            "Retrieval in monomind combines dense embedding similarity with lexical BM25 search, fusing the two so memory search can match on both semantic meaning and exact keywords. This logic sits on top of the SQLite-backed storage described above.",
            "The underlying memory engine is also published independently as @monoes/memory on npm (currently at v1.0.14), for anyone who wants the storage and embedding layer outside of the full monomind CLI.",
            "Monomind itself is Apache-2.0 licensed. That hasn't changed with this release - only the memory backend has.",
          ],
          image: {
            src: "/images/blog/gemini_1786439785_0.png",
            alt: "Two search paths - a semantic embedding path and a keyword/lexical search path - converging into one local result set",
            caption: "Memory search fuses dense embedding similarity with lexical BM25 matching over the same local SQLite store.",
          },
          quote: {
            text: "Removing LanceDB wasn't about chasing a benchmark - it was about matching the dependency footprint to what a local-first tool should actually require.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "Retrieval fuses dense embedding search with lexical BM25 matching",
            "The memory engine is also available standalone as @monoes/memory (npm, v1.0.14)",
            "Monomind is Apache-2.0 licensed",
          ],
        },
      ],
      conclusion: [
        "2.3.1 is a backend migration, not a new feature - LanceDB is out, local SQLite and in-process embeddings are in. The result is a lighter, more portable memory system with no cloud vector database and no API key in the loop.",
        "This release is also the foundation for what comes next: later 2.3.x and 2.4/2.5 releases build the Second Brain document-knowledge features on top of this same local storage layer - that's a story for the next post.",
      ],
    },
  },
  {
    slug: "monomind-v25-second-brain",
    title: "Second Brain: A Local Knowledge Base That Reads Your Docs So You Don't Have To",
    subtitle: "How monomind v2.5 turns your project's Markdown, PDFs, and Office files into semantic search results the model can actually use",
    excerpt: "monomind's Second Brain indexes your project's documents into a local, semantic search engine and injects the most relevant excerpts into every prompt - no manual retrieval, no cloud calls beyond a one-time model download, and a CI-enforced 80% recall bar to keep it honest.",
    date: "July 18, 2026",
    readTime: "6 min read",
    featured: false,
    tags: ["Release", "v2.5", "Second Brain", "RAG"],
    author: { name: "Monoes Team", role: "Monomind Core", avatar: "/images/community/robot-avatar.webp" },
    coverImage: {
      src: "/images/blog/gemini_1786353879_0.png",
      alt: "Abstract visualization of documents flowing into a searchable knowledge index",
      caption: "Second Brain turns a folder of project documents into a locally searchable knowledge base.",
    },
    content: {
      introduction: [
        "Most of what a coding agent needs to know isn't in the code - it's in the README nobody reread, the PDF spec someone attached to a ticket, the design doc buried three folders deep. monomind v2.5 ships Second Brain, a local document knowledge base that indexes those files and retrieves the relevant pieces automatically, on every prompt.",
        "It's not a new UI to learn or a workflow to remember. If your project has documents in it, Second Brain activates on `monomind init` and starts working in the background.",
      ],
      sections: [
        {
          id: "how-it-works",
          heading: "Ingest once, retrieve automatically",
          subheading: "From raw files to heading-aware chunks",
          paragraphs: [
            "Second Brain reads across roughly 19 file extensions - Markdown, TXT, PDF, DOCX, EPUB, and other common formats. Google Drive files are exported to Office formats before ingestion so they go through the same pipeline as everything else.",
            "As of 2.3.2, chunking is heading-aware: instead of slicing documents into arbitrary fixed-length blocks, it splits along document structure, which keeps related content together and makes individual chunks more meaningful as retrieval units.",
            "You can drive ingestion directly with the CLI, or let a hook do it per-prompt: a retrieval step pulls the top relevant excerpts and injects them as `[SECOND_BRAIN]` context before the model responds. The always-on dashboard keeps that retrieval path warm, with lookups landing around 60ms.",
          ],
          image: {
            src: "/images/blog/gemini_1786439826_0.png",
            alt: "Documents of different formats being chunked and organized by heading structure",
            caption: "Heading-aware chunking, added in 2.3.2, keeps related content together instead of splitting on arbitrary boundaries.",
          },
          codeBlock: {
            language: "bash",
            code: `# Ingest a document into the project's knowledge base
monomind doc ingest ./docs/architecture.pdf

# Search it directly from the CLI
monomind doc search --query "how does retrieval merge project and global results"

# List everything currently indexed
monomind doc list`,
            filename: "terminal",
          },
          keyTakeaways: [
            "Second Brain activates automatically on `monomind init` when documents are present - no manual setup",
            "Roughly 22 supported file extensions, including Markdown, TXT, PDF, DOCX, and EPUB",
            "Heading-aware chunking (since 2.3.2) keeps document structure intact in each retrieved chunk",
            "A per-prompt hook injects top-matching excerpts as `[SECOND_BRAIN]` context automatically",
          ],
        },
        {
          id: "global-brain",
          heading: "One brain per project, one brain for everything",
          subheading: "Project and global knowledge, merged at query time",
          paragraphs: [
            "Every project gets its own local index, but monomind also maintains a global, cross-project brain at `~/.monomind/global-brain` (the location is configurable via `MONOMIND_GLOBAL_BRAIN_DIR`). It's deliberately kept as a sibling of the per-project store, so it's never accidentally swept up by `cleanup --data`.",
            "Ingesting a path outside the current project routes to the global brain automatically - there's no separate command to remember. At query time, retrieval merges results from both stores: when a project result and a global result tie, the project result wins, and global hits are labeled `[global]` so you always know where an excerpt came from.",
            "For programmatic access, the MCP server exposes `knowledge_search` (which accepts a `store: \"project\" | \"global\"` filter when you want to search just one), plus `knowledge_ingest` and `knowledge_remove` for adding and retracting documents. `knowledge_remove` hides a document from search immediately and is reversible by re-ingesting it. Telemetry about queries - never prompt text - is logged locally to `.monomind/metrics/second-brain.jsonl`.",
          ],
          image: {
            src: "/images/blog/gemini_1786353959_0.png",
            alt: "Two interconnected knowledge stores, one local and one shared across projects, merging into a single search result",
            caption: "Project and global knowledge stores are queried together, with project results winning ties and global hits clearly labeled.",
          },
          quote: {
            text: "Retrieval merges project and global stores automatically - project wins ties, global hits are labeled [global] - so you never have to remember which brain you're searching.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "Global brain lives at ~/.monomind/global-brain, kept separate from project data on purpose",
            "Ingesting a path outside the project routes to the global brain automatically",
            "Retrieval merges both stores; project results win ties, global hits are labeled [global]",
            "MCP tools: knowledge_search (with a store filter), knowledge_ingest, knowledge_remove",
          ],
        },
        {
          id: "quality-and-privacy",
          heading: "Measured, not just marketed",
          subheading: "A CI-enforced recall bar and a single outbound call",
          paragraphs: [
            "It's easy to ship a search feature and never check whether it actually finds the right thing. monomind maintains a paraphrase golden-set eval - a fixed set of query/document pairs phrased differently than the source text - and enforces an 80% recall bar in CI. If retrieval quality regresses below that bar, the build fails.",
            "On the network side, Second Brain's only outbound call is a one-time fetch of the embedding model (roughly 90MB) from HuggingFace the first time you index a document. After that, indexing and retrieval run locally.",
            "The full CLI surface is under `monomind doc`, with subcommands for ingest, search, list, export, remove, reconcile, and eval - so you can inspect, audit, and re-run quality checks against your own indexed documents at any time.",
          ],
          image: {
            src: "/images/blog/gemini_1786439974_0.png",
            alt: "A quality gate checkmark next to a search results panel, representing an automated evaluation bar",
            caption: "An 80% recall bar on a paraphrase golden-set eval is enforced in CI before changes to retrieval ship.",
          },
          codeBlock: {
            language: "json",
            code: `{
  "tool": "knowledge_search",
  "arguments": {
    "query": "how is the global brain kept separate from cleanup --data",
    "store": "global"
  }
}`,
            filename: "mcp-call.json",
          },
          keyTakeaways: [
            "80% recall bar on a paraphrase golden-set eval is enforced in CI",
            "The embedding model (~90MB) is fetched once from HuggingFace on first index - the feature's only outbound call",
            "monomind doc supports ingest, search, list, export, remove, reconcile, and eval",
            "monomind is Apache-2.0 licensed",
          ],
        },
      ],
      conclusion: [
        "Second Brain doesn't ask you to change how you work - it activates when documents show up in your project and stays out of the way otherwise. Local indexing, a merged project/global search, a CI-enforced recall bar, and one clearly-scoped outbound network call: that's the whole feature.",
        "If you're running monomind v2.5 or later, run monomind doc list to see what's already indexed, or monomind doc ingest a file and try a search.",
      ],
    },
  },
  {
    slug: "monomind-v28-antigravity-multiplatform",
    title: "monomind 2.8.0: Google Antigravity Support Arrives",
    subtitle: "monomind grows up into a genuinely multi-platform agent CLI",
    excerpt: "monomind 2.8.0 adds native Google Antigravity support - GEMINI.md, .gemini rules, helper scripts, and a status bar integration - generated by default from monomind init, alongside opt-in opencode and Kimi Code support.",
    date: "July 31, 2026",
    readTime: "4 min read",
    featured: false,
    tags: ["Release", "v2.8", "Antigravity", "Multi-Platform"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1786354047_0.png",
      alt: "Developer terminal showing monomind init generating configuration files for multiple AI coding platforms",
      caption: "monomind init now speaks Antigravity by default.",
    },
    content: {
      introduction: [
        "monomind started as a CLI and MCP server built around Claude Code. With 2.8.0, that changes in a meaningful way: monomind now generates native, working configuration for Google Antigravity out of the box, and the underlying provider system took its first real step toward supporting non-Anthropic model backends.",
        "This release isn't about adding a flag behind a feature gate - Antigravity is now the default output of monomind init. If you're on Claude Code, opencode, or Kimi Code, nothing changes for you. If you're on Antigravity, monomind now understands your editor natively.",
      ],
      sections: [
        {
          id: "why-antigravity",
          heading: "Why Antigravity, and why default",
          subheading: "Multi-platform is a first-class goal, not an afterthought",
          paragraphs: [
            "monomind is fundamentally a CLI plus an MCP server - the same core plugs into any editor or agent platform that speaks MCP. Claude Code has always been the primary, best-supported target, but the project has steadily added others: opencode, Kimi Code, and now Google Antigravity.",
            "Antigravity gets first-class treatment in 2.8.0 rather than an opt-in flag like opencode (--opencode) or Kimi Code (--kimicode). Running monomind init with no platform flags now produces Antigravity-native files automatically: a GEMINI.md project brief, a .gemini/rules/ directory, helper scripts under .gemini/helpers/statusline.*, and a .gemini/settings.json that wires it all together.",
          ],
          image: {
            src: "/images/blog/gemini_1786440020_0.png",
            alt: "Split view of configuration files generated for different AI coding editors from a single CLI command",
            caption: "One init command, editor-native output - GEMINI.md, .gemini/rules/, and settings.json for Antigravity.",
          },
          keyTakeaways: [
            "Antigravity config generation is monomind init's default behavior, not a flag",
            "opencode and Kimi Code remain additive opt-in flags (--opencode, --kimicode)",
            "Generated files include GEMINI.md, .gemini/rules/, .gemini/helpers/statusline.*, and .gemini/settings.json",
          ],
        },
        {
          id: "status-bar-and-providers",
          heading: "A status bar, and new provider kinds under the hood",
          paragraphs: [
            "Beyond config files, Antigravity users get a status bar integration through the generated helper scripts - a small but concrete piece of editor-native tooling that reflects what monomind is doing as you work.",
            "On the org runtime side, 2.8.0 introduces gemini and openai as provider kinds. It's worth being precise about what that means: these are authentication and environment kinds - for example, wiring up a GEMINI_API_KEY - not a dedicated Gemini execution runner. There is no GeminiAgentRunner in this release. What did land alongside the provider kinds is the Antigravity execution runner itself. monomind's set of execution runners (Claude, opencode, Kimi Code, Vercel AI SDK, Codex, and Antigravity) has been built up incrementally across releases; 2.8.0 is the release where Antigravity's runner and the gemini/openai provider kinds arrived, not the release where all of them shipped at once.",
          ],
          codeBlock: {
            language: "bash",
            filename: "terminal",
            code: `# Default: generates Antigravity-native config (GEMINI.md, .gemini/rules/, .gemini/settings.json)
monomind init

# Opt in to opencode config alongside the default output
monomind init --opencode

# Opt in to Kimi Code config alongside the default output
monomind init --kimicode`,
          },
          image: {
            src: "/images/blog/gemini_1786439933_0.png",
            alt: "Terminal status bar widget showing live monomind activity inside an editor",
            caption: "The Antigravity status bar integration, generated from .gemini/helpers/statusline.*.",
          },
          quote: {
            text: "Antigravity's runner and the new gemini/openai provider kinds are the concrete pieces that shipped in 2.8.0 - everything else on the multi-platform roadmap keeps building from here.",
            author: "Monomind Core Team",
          },
        },
        {
          id: "whats-next",
          heading: "What this means if you're not on Antigravity",
          paragraphs: [
            "If you're using Claude Code, opencode, or Kimi Code, this release changes nothing about your workflow - monomind init still produces the same output it always has for you, gated behind the same flags.",
            "For teams standardizing on Google's editor, 2.8.0 is the first release where monomind treats Antigravity as a peer to Claude Code rather than an edge case, and it sets up the provider layer for further non-Anthropic backend work down the line.",
          ],
          image: {
            src: "/images/blog/gemini_1786440460_0.png",
            alt: "Diagram-style illustration of a single CLI connecting to multiple editor icons via MCP",
            caption: "monomind's MCP core stays the same across every editor it supports.",
          },
          keyTakeaways: [
            "gemini/openai provider kinds configure auth and environment, not a new agent runner",
            "The Antigravity execution runner shipped in 2.8.0; the other runners arrived across earlier and later releases",
            "monomind is Apache-2.0 licensed",
          ],
        },
      ],
      conclusion: [
        "2.8.0 is a focused release: real Antigravity support, generated by default, plus the provider groundwork for more backends to come. Nothing here is speculative - it's the config files, helper scripts, and runner code monomind actually ships.",
        "If you install monomind fresh today, run monomind init and you'll see the Antigravity files land automatically. Add --opencode or --kimicode if you need those platforms too.",
      ],
    },
  },
  {
    slug: "monomind-v29-hardening-review-swarm",
    title: "Monomind 2.9.0: A Review-and-Hardening Release",
    subtitle: "233 files, ~92,000 lines, 28 fixes, and a test suite that finally hits zero failures",
    excerpt: "Monomind 2.9.0 is the result of a full internal audit: a 7-agent review swarm went through 233 files (~92,000 lines), fixed 28 issues with regression tests, filed 11 more as tracked GitHub issues, and took the test suite from 820 passing / 13 failing to 884 passing / 0 failing.",
    date: "August 6, 2026",
    readTime: "7 min read",
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    tags: ["Release", "v2.9", "Security", "Reliability"],
    featured: false,
    coverImage: {
      src: "/images/blog/gemini_1786439547_0.png",
      alt: "Abstract visualization of a code review pipeline scanning through layers of source files",
      caption: "A full-codebase review pass: 233 files, roughly 92,000 lines, audited end to end.",
    },
    content: {
      introduction: [
        "Monomind 2.9.0 isn't a feature release in the usual sense. It's a hardening release: we pointed a 7-agent review swarm at the entire CLI package - 233 files, approximately 92,000 lines - and had it look for bugs, security gaps, and reliability holes rather than new capabilities.",
        "That process turned up 39 issues total. We fixed 28 of them in this release, each with a regression test so they can't silently come back. The remaining 11 were lower-priority or needed more design work, so they're filed as GitHub issues #62 through #73 for future releases.",
        "The test suite tells the same story in numbers: before this work it was 820 passing and 13 failing. It's now 884 passing and 0 failing.",
      ],
      sections: [
        {
          id: "how-the-review-worked",
          heading: "How the review swarm actually works",
          subheading: "In-process coordination, not a distributed system",
          paragraphs: [
            "It's worth being precise about what \"7-agent review swarm\" means here, because the term invites the wrong mental model. Monomind's swarm and hive-mind coordination system is explicitly experimental and in-process: it runs multiple Claude Code agents inside one process on one machine, coordinated by CLI-tracked state. There's no networking between separate machines, and no real distributed system underneath it.",
            "The \"consensus\" strategies - including the one labeled raft - are in-process vote-count thresholds among those agents, not real Raft leader election or log replication. That's a meaningful distinction: it means the review swarm is a structured way of running several focused audit passes over the same codebase and reconciling their findings by majority vote, not a fault-tolerant distributed review network.",
            "For this release, that in-process coordination pattern was pointed at the codebase itself - each agent auditing different files and classes of issue, with findings reconciled and then fixed with accompanying regression tests.",
          ],
          image: {
            src: "/images/blog/gemini_1786439887_0.png",
            alt: "Multiple parallel review threads converging on a single shared codebase diagram",
            caption: "Several in-process review passes over the same codebase, reconciled by majority vote - not a distributed consensus protocol.",
          },
          keyTakeaways: [
            "7 agents audited 233 files (~92,000 lines) in one coordinated in-process pass",
            "Swarm/hive-mind coordination is in-process only - no cross-machine networking",
            "\"Consensus\" here means vote-count thresholds, not leader election or log replication",
          ],
        },
        {
          id: "security-and-robustness-fixes",
          heading: "What actually got fixed",
          subheading: "Security hardening and crash-safety, not new features",
          paragraphs: [
            "On the security side: a command-injection vulnerability in cap-documents.ts was fixed. The terminal_execute tool is now an explicit opt-in gate rather than something available by default. The dashboard and org server now bind to 127.0.0.1 only, instead of listening on all interfaces. Crash-reporter output redaction was hardened so secrets and PII scrubbing is actually reliable rather than nominally implemented. And a fast-uri CVE was patched via a dependency bump.",
            "On the robustness side: state writes are now atomic, which prevents corruption if the process crashes mid-write. SQLite's busy_timeout is set to 5000ms to handle concurrent access without immediate failures. Git operations now carry a 30000ms timeout instead of hanging indefinitely. And an approval mutex was added to close a race condition in the approval flow.",
            "Two smaller but practical additions round out the release: monomind init now writes a runnable .monomind/orgs/sample-team.json, so a new install has a working example immediately instead of an empty config. The CLI statusline also gained a staleness indicator for the monograph knowledge graph, and a global Documents dashboard tab was added.",
          ],
          codeBlock: {
            language: "json",
            filename: ".monomind/orgs/sample-team.json",
            code: `{
  "name": "sample-team",
  "description": "Runnable starter org created by monomind init",
  "agents": [
    { "id": "coder", "type": "coder" },
    { "id": "reviewer", "type": "reviewer" },
    { "id": "tester", "type": "tester" }
  ]
}`,
          },
          quote: {
            text: "The goal wasn't new features. It was making sure the code we already shipped does what we said it does - and fixing it, with a test, when it didn't.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "Command-injection fix in cap-documents.ts; terminal_execute is now opt-in, not default",
            "Dashboard and org server now bind to 127.0.0.1 only",
            "Atomic state writes, 5000ms SQLite busy_timeout, 30000ms git timeout, and an approval mutex",
          ],
        },
        {
          id: "by-the-numbers",
          heading: "By the numbers, and what's next",
          subheading: "28 fixed, 11 filed, 0 failing tests",
          paragraphs: [
            "The net result: 28 of the 39 issues found were fixed in 2.9.0, each backed by a regression test. The other 11 were judged lower-priority or needing further design and are tracked as GitHub issues #62 through #73, so they're visible and won't get lost.",
            "The test suite moved from 820 passing / 13 failing to 884 passing / 0 failing - 64 new tests added along the way, mostly covering the 28 fixes directly.",
            "Monomind remains Apache-2.0 licensed. One more thing worth knowing if you haven't looked at it before: crash reporting is on by default, not opt-in. If a tool hard-crashes, monomind can file a GitHub issue on that tool's repository with the relevant diagnostic output, redacting secrets and PII first. If you'd rather not have that, it's a single command: monomind crash-reporting disable.",
          ],
          image: {
            src: "/images/blog/gemini_1786440260_0.png",
            alt: "A test suite dashboard showing a checklist trending toward all green with zero red items remaining",
            caption: "The test suite went from 820 passing / 13 failing to 884 passing / 0 failing over the course of this review.",
          },
          keyTakeaways: [
            "28 of 39 found issues fixed and tested in 2.9.0; 11 filed as GitHub issues #62–#73",
            "Test suite: 820 passing / 13 failing → 884 passing / 0 failing",
            "Crash reporting is on by default (opt-out via monomind crash-reporting disable), with secrets/PII redaction",
          ],
        },
      ],
      conclusion: [
        "There's no headline feature in this release, and that's the point. 2.9.0 is what happens when you stop and check your own work: audit the codebase you already shipped, fix what's actually broken, and prove it with tests instead of a changelog line.",
        "Monomind is Apache-2.0 licensed and open source. If you want to see what's still open, GitHub issues #62 through #73 are the honest list of what we found but haven't fixed yet.",
      ],
    },
  },

  // --- 3 DEEP-DIVE TECHNICAL / SERVICES ARTICLES ---
  {
    slug: "deterministic-multi-agent-orchestration",
    title: "Inside Org Runtime v2: How Monomind Coordinates Real Agent Sessions",
    subtitle: "An event-bus backbone, per-role policy gates, and a human-in-the-loop that actually pauses execution - the real architecture behind Monomind's multi-agent orchestration.",
    excerpt: "Monomind's org runtime doesn't simulate a team of agents with a scripted DAG - it runs real, provider-backed AI sessions coordinated through an append-only event log and gated by per-role policy engines. Here's how OrgDaemon, OrgBus, and PolicyEngine actually work.",
    date: "August 8, 2026",
    readTime: "10 min read",
    featured: false,
    tags: ["Architecture", "Multi-Agent", "Monomind", "Org Runtime"],
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/autonomous-network-harmony.jpg",
      alt: "Multi-Agent Org Runtime Architecture Topology",
      caption: "OrgDaemon hosts multiple named orgs in a single process, each with its own set of live, provider-backed agent sessions.",
    },
    content: {
      introduction: [
        "Most descriptions of 'multi-agent orchestration' either mean a single prompt pretending to be several personas, or a rigid pipeline scheduler that treats agents as steps in a graph. Monomind's org runtime v2 is neither. Every role you define in an org config is a real, provider-backed agent session - it calls an actual model through an actual SDK, has its own tools, and can be paused, gated, or handed off to a human mid-task.",
        "The core of this system is OrgDaemon, which hosts multiple named orgs inside a single process. Underneath each org sits an append-only event log, a mailbox per role, and a policy engine per role. None of this is a DAG scheduler enforcing a pre-planned execution graph - it's an event-driven runtime where roles act, message each other, and get gated by policy in real time.",
      ],
      sections: [
        {
          id: "orgbus-and-policy-engine",
          heading: "1. OrgBus and PolicyEngine: The Real Isolation Boundary",
          subheading: "An append-only event log for coordination, and a per-role policy engine for governance",
          paragraphs: [
            "Every org runs on top of OrgBus, an append-only JSONL event log with in-process fanout. It's the backbone for everything that happens inside an org: messages between roles, dashboard sync over SSE, and the durable history a run leaves behind. Conceptually it behaves like an event-sourced log rather than a database - every event that happens during a run is appended, never mutated, and anything subscribed to the bus (the dashboard, other roles, the daemon itself) gets it as it happens.",
            "Messages between roles are delivered through a per-role Mailbox, an async queue that each role's agent session reads from between turns. This is how a coordinator role hands off work to a worker role, or how a worker reports back - org_send on one end, a mailbox delivery on the other.",
            "Governance doesn't come from sandboxed containers or schema-validated node transitions - it comes from a PolicyEngine instantiated per role. Each role's PolicyEngine enforces tool allow/deny lists, file scope restrictions, web access control, and a per-role token budget cap. Every decision the PolicyEngine makes - what it allowed, what it denied, and why - is written to an audit trail, so after a run you can see exactly which tool calls a role attempted and which ones the policy blocked.",
          ],
          image: {
            src: "/images/blog/art1-multi-agent-dag.jpg",
            alt: "OrgBus event log and per-role PolicyEngine diagram",
            caption: "OrgBus fans out append-only events to every subscriber, while each role's PolicyEngine independently gates tool use, file scope, and token budget.",
          },
          codeBlock: {
            filename: ".monomind/orgs/example.json",
            language: "json",
            code: `{
  "name": "example",
  "roles": [
    {
      "name": "coordinator",
      "runner": "claude",
      "policy": {
        "allowedTools": ["org_send", "org_task", "ask_human"],
        "deniedTools": ["bash"],
        "fileScope": ["./docs/**"],
        "webAccess": false,
        "tokenBudget": 200000
      }
    },
    {
      "name": "worker",
      "runner": "claude",
      "policy": {
        "allowedTools": ["org_send", "org_task_done", "ask_human"],
        "fileScope": ["./src/**"],
        "webAccess": false,
        "tokenBudget": 500000
      }
    }
  ]
}`,
          },
          keyTakeaways: [
            "OrgBus is an append-only JSONL event log with in-process fanout, not a database - it's the coordination and history backbone for the whole org.",
            "Each role gets its own PolicyEngine enforcing tool allow/deny lists, file scope, web access, and a token budget cap, with a full audit trail of every allow/deny decision.",
            "Every role is a real agent session, not a scripted node - six pluggable AgentRunner backends (Claude Agent SDK, opencode, Kimi Code, Vercel AI SDK, Codex CLI, Google Antigravity) implement the same interface, so the underlying model is swappable without touching org config structure.",
          ],
        },
        {
          id: "human-in-the-loop",
          heading: "2. Human-in-the-Loop: Approvals, Gates, and Questions",
          subheading: "Concrete CLI mechanisms for pausing a role until a human decides",
          paragraphs: [
            "Human oversight in the org runtime isn't a conceptual 'audit queue' - it's a set of specific, CLI-visible mechanisms that actually block execution. When a role needs a decision it can't make on its own, it has a real tool for that: ask_human. Calling it appends a question to the org's pending-questions state and fires a question event on the bus, which the dashboard picks up immediately over SSE.",
            "From there, a human runs monomind org questions <name> to see what's pending and monomind org answer <name> <question-id> \"<text>\" to deliver an answer back into the role's session - the role genuinely waits for that reply before continuing.",
            "For irreversible or high-stakes actions, roles use decision gates instead: org_gate creates a hard-blocking checkpoint, and a human resolves it with monomind org gates to list pending gates and monomind org gate-approve or monomind org gate-reject to decide. There's a separate, more general approval flow too - monomind org approve and monomind org deny act on pending approvals raised during a run. All three mechanisms (questions, gates, approvals) pause real execution; none of them are simulated.",
          ],
          image: {
            src: "/images/blog/art1-audit-queue.jpg",
            alt: "Human-in-the-loop approval flow in the org dashboard",
            caption: "A role's ask_human call surfaces as a pending question in monomind org questions - the session genuinely blocks until monomind org answer delivers a reply.",
          },
          quote: {
            text: "A gate that doesn't block execution isn't a gate - it's a suggestion. org_gate stops the role's session until a human runs org gate-approve or org gate-reject.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "ask_human plus monomind org questions / org answer is a real pause-and-resume mechanism for a role that needs a human decision.",
            "org_gate plus monomind org gates / org gate-approve / org gate-reject hard-blocks execution on irreversible actions until a human resolves the gate.",
            "monomind org approve / org deny handle the general approval queue - three distinct, composable mechanisms, not one invented audit threshold.",
          ],
        },
        {
          id: "cross-run-memory-and-security",
          heading: "3. Cross-Run Memory and Network Defaults",
          subheading: "Learning from past runs, and a runtime that doesn't listen on every interface by default",
          paragraphs: [
            "An org's improvement over time doesn't come from a benchmark score - it comes from org_complete and org_recall. When a boss role calls org_complete, the outcome of that run is recorded; the next time the same org runs, its roles are briefed on what happened last time. org_recall lets any role query that cross-run history directly, so an org can avoid repeating a mistake or reuse a decision it already made in a previous run. That's the project's real self-improvement loop.",
            "On the operational side, since 2.9.0 both the dashboard and the org server bind to 127.0.0.1 only, not all network interfaces - a role's session, the event bus, and the approval UI aren't exposed to the network by default. It's a small detail, but it's the kind of default that matters if you're running orgs on a shared machine.",
            "It's worth separating this from Monomind's swarm/hive-mind layer, which is a related but distinct coordination mode used for things like code review swarms. The project labels it experimental: it runs in-process only with no cross-machine networking, and 'consensus' there means a vote-count threshold, not real distributed consensus - no leader election, no log replication. Org runtime's PolicyEngine and OrgBus are the production mechanism; swarm consensus is a separate, explicitly experimental one.",
          ],
          image: {
            src: "/images/blog/art1-live-telemetry.jpg",
            alt: "Dashboard showing org run history and bound-to-localhost network status",
            caption: "org_complete records a run's outcome for org_recall to query later; since 2.9.0 the dashboard and org server bind to 127.0.0.1 only.",
          },
          keyTakeaways: [
            "org_complete records what happened in a run; org_recall lets future runs of the same org query that history - the real cross-run learning mechanism.",
            "Since 2.9.0, the dashboard and org server bind to 127.0.0.1 only, not all interfaces.",
            "Swarm/hive-mind consensus is a separate, explicitly experimental in-process vote-count mechanism - don't confuse it with the org runtime's production PolicyEngine.",
          ],
        },
      ],
      conclusion: [
        "Org runtime v2 isn't a DAG scheduler with a confidence score bolted on - it's an event-bus-backed runtime where every role is a live agent session, governed by a per-role PolicyEngine, and interruptible by a human through three concrete mechanisms: questions, gates, and approvals. Six pluggable agent runners mean the model behind any role is swappable without changing how the org is structured.",
        "Monomind is Apache-2.0 licensed and open source. Explore the org runtime source under packages/@monomind/cli/src/orgrt/, or read the full architecture doc in the repository.",
      ],
    },
  },
  {
    slug: "why-we-built-monomind-local-first-ai",
    title: "Why We Built Monomind: The Case for Local-First Open Source AI",
    subtitle: "Keep orchestration, memory and tooling on your machine; send only the model calls to the AI provider you choose.",
    excerpt: "Cloud AI platforms trade your data and your budget for convenience. Here's why we built Monomind as a local-first, open-source engine instead.",
    date: "August 2, 2026",
    readTime: "8 min read",
    author: {
      name: "Monoes Team",
      role: "Monomind Core",
      avatar: "/images/community/robot-avatar.webp",
    },
    tags: ["Open Source", "Monomind", "Privacy"],
    featured: false,
    coverImage: {
      src: "/images/blog/art2-sovereign-server.jpg",
      alt: "Local First Sovereign Server Hardware",
      caption: "Monomind runs its core memory, orchestration, and tooling locally, on hardware you control.",
    },
    content: {
      introduction: [
        "Over the past few years, developers experimenting with AI coding agents have run into the same wall: prototypes look great, but putting proprietary code, internal docs, or customer data through a third-party API stops being an easy call the moment legal, security, or a cautious engineer asks where that data actually goes.",
        "At the same time, every long-running agent loop - the kind that reads files, calls tools, and iterates - burns tokens against a metered API, and it's hard to predict what a given session will cost until the bill arrives. At Monoes, we built Monomind to take a different path: a local-first, open-source CLI and MCP server that keeps orchestration, memory, and tooling on your machine, and connects to whichever AI provider you choose to bring.",
      ],
      sections: [
        {
          id: "sovereign-vps-isolation",
          heading: "1. Data Sovereignty: Local by Default",
          subheading: "Orchestration and memory run on your machine, not ours",
          paragraphs: [
            "Monomind is a CLI plus an MCP server. Instead of routing your project through a hosted platform, it runs as a local process that plugs into whichever coding agent you're already using - Claude Code by default, and also opencode, Google Antigravity, and Kimi Code, all through the standard Model Context Protocol. There's no Monoes-hosted platform in between your code and your editor.",
            "The memory layer that gives agents context - your project's history, embeddings, and search index - is stored locally too: SQLite (via better-sqlite3, with a sql.js WebAssembly fallback if the native binary can't load) plus local MiniLM embeddings for semantic search. None of that indexing or retrieval work requires a network call.",
            "Because Monomind isn't tied to a single hosted backend, you're also not locked into one AI vendor. It's bring-your-own-key: you use whatever subscription or API access you already have for the model calls it does make, and you can swap the underlying coding agent without re-architecting your setup.",
          ],
          image: {
            src: "/images/blog/agent-network-architecture.jpg",
            alt: "Local orchestration architecture diagram",
            caption: "Figure 1: Monomind's CLI and MCP server run locally and speak MCP to your coding agent of choice.",
          },
          codeBlock: {
            filename: "memory-search-example.sh",
            language: "bash",
            code: `# Local semantic search over your project's memory store - no network call
npx monomind@latest memory search --query "authentication patterns" --namespace patterns

# Inspect what's actually being stored
npx monomind@latest memory list --namespace patterns --limit 10`,
          },
          keyTakeaways: [
            "Monomind's orchestration and memory search run as a local process - no hosted platform sits between your code and your agent.",
            "The memory backend is local SQLite plus local embeddings; a pure-JS HNSW index exists purely as a dormant fallback if native SQLite fails to load, not a primary search path.",
            "MCP support for Claude Code, opencode, Google Antigravity, and Kimi Code means no lock-in to a single AI provider.",
          ],
        },
        {
          id: "cost-predictability-and-economics",
          heading: "2. The Economics of Running Locally",
          subheading: "You already pay for your model access - Monomind doesn't add a second toll",
          paragraphs: [
            "Metered AI platforms charge for more than model inference - they often meter the orchestration layer around it too: every intermediate tool call, every retry, every piece of context an agent re-reads. That's a second bill stacked on top of whatever you're already paying your model provider.",
            "Because Monomind's orchestration, indexing, and memory retrieval run locally instead of through a hosted service, they don't add their own per-call metering on top of your model provider's bill. Your marginal cost is whatever your BYOK model access already costs - Monomind itself doesn't tax the loop.",
            "That's a meaningfully lower and more predictable marginal cost for iterative, tool-heavy agent work, even without a specific dollar figure attached to it - the honest version of the claim doesn't need a fabricated benchmark to hold up.",
          ],
          image: {
            src: "/images/blog/automated-paperwork-value.jpg",
            alt: "Local document ingestion running on a workstation",
            caption: "Figure 2: Local indexing and retrieval - no per-call metering layered on top of your existing model subscription.",
          },
          quote: {
            text: "If the orchestration layer around your agent is itself a metered SaaS product, you're paying twice for the same loop. We built Monomind so that layer runs on your own hardware instead.",
            author: "Monomind Core Team",
          },
          keyTakeaways: [
            "Monomind doesn't meter orchestration, indexing, or memory retrieval on top of your model provider's bill.",
            "It's BYOK - you bring the API key or subscription for the model calls it makes.",
            "No fabricated cost or benchmark figures here: the honest claim is 'lower marginal cost,' not a specific dollar amount.",
          ],
        },
        {
          id: "open-source-extensibility",
          heading: "3. An Extensible, Apache-2.0 Open-Source Ecosystem",
          subheading: "Inspect it, extend it, self-host it - without a restrictive license",
          paragraphs: [
            "Monomind is released under the Apache-2.0 license, which gives you the freedom to read, modify, self-host, and build on the code, along with an explicit patent grant - a meaningfully different, and for many teams more comfortable, guarantee than a closed platform's terms of service.",
            "The CLI and MCP tool surface are built to be extended: new tool integrations, custom agent roles, and workflow automation can be layered on top of the existing TypeScript codebase without waiting on a vendor roadmap.",
            "One honest caveat worth stating plainly: Monomind ships with crash reporting enabled by default. If a tool hits a hard crash, it can file a GitHub issue on that tool's own repository via the GitHub API, with secrets and PII redacted before anything is sent - it never phones a Monoes-controlled server. You can turn it off entirely with monomind crash-reporting disable. We'd rather say that clearly than claim 'zero data ever leaves your machine' and have you find out otherwise.",
          ],
          image: {
            src: "/images/blog/flow-state-telemetry.jpg",
            alt: "Open source contribution activity artwork",
            caption: "Figure 3: Built in the open under Apache-2.0 - extend it, fork it, or self-host it on your own terms.",
          },
          keyTakeaways: [
            "Monomind is Apache-2.0, not MIT - open, extensible, and with an explicit patent grant.",
            "Crash reporting is on by default and opt-out (monomind crash-reporting disable); when it fires, it files a redacted GitHub issue on the relevant tool's own repo, never a Monoes-controlled server.",
            "No hosted telemetry backend exists to opt out of in the first place - the honest privacy story is 'no vendor telemetry server,' not 'zero network calls, ever.'",
          ],
        },
      ],
      conclusion: [
        "The thesis behind Monomind hasn't changed: local-first, sovereign AI tooling that doesn't lock you into one vendor or meter your orchestration loop on top of your model bill. What's changed in this piece is a commitment to only make claims we can actually stand behind - accurate licensing, an honest description of the memory architecture, and a clear-eyed account of the one outbound call the tool does make by default.",
        "Explore the open-source Monomind engine on GitHub, or read the docs to see how it plugs into Claude Code, opencode, Google Antigravity, or Kimi Code.",
      ],
    },
  },
  {
    slug: "zero-rip-and-replace-erp-automation",
    title: "Zero Rip-and-Replace: A Non-Invasive Approach to Automating Legacy-System Processes",
    subtitle: "What a Monoes Workforce engagement looks like when the process to automate - like accounts payable or vendor reconciliation - lives inside a legacy ERP or CRM.",
    excerpt: "Replacing a legacy ERP takes years and carries real operational risk. Here's how a Workforce engagement is designed to automate the process instead - operating over existing UIs and APIs, with human approval built in from day one.",
    date: "July 24, 2026",
    readTime: "8 min read",
    featured: false,
    tags: ["Workforce", "Services", "Enterprise"],
    author: {
      name: "Monoes Team",
      role: "Monoes Workforce",
      avatar: "/images/community/robot-avatar.webp",
    },
    coverImage: {
      src: "/images/blog/gemini_1786440191_0.png",
      alt: "Workspace representing a legacy back-office process",
      caption: "Legacy back-office processes - like accounts payable - are often the highest-ROI candidates for a Workforce engagement, precisely because they're the most manual.",
    },
    content: {
      introduction: [
        "For most enterprise organizations, the software that runs the business - an ERP, a CRM, an accounting suite - isn't going anywhere. It's deeply customized, it's load-bearing, and replacing it is a multi-year, multi-million-dollar undertaking that few teams are willing to greenlight just to fix one slow process.",
        "But the processes that run on top of that software are often still manual: someone re-keying invoice data, cross-checking a purchase order in one tab against a PDF in another, chasing an approval over email. That gap - between a system nobody wants to touch and a process everybody wishes were faster - is what a Monoes Workforce engagement is built to close. This post walks through how we'd approach that kind of engagement, and the design philosophy behind it. We don't have a completed case study to point to yet - we're intentionally building our first ones in the open, with founding clients, rather than claiming results we haven't earned.",
      ],
      sections: [
        {
          id: "non-invasive-by-design",
          heading: "1. Non-Invasive by Design: Working Over Interfaces, Not Inside Databases",
          subheading: "Why we build connectors that operate the way a person does, rather than rewriting backend logic",
          paragraphs: [
            "Modifying a legacy system's backend - custom scripts, direct database writes, undocumented internal APIs - is exactly the kind of work that voids support contracts and introduces compliance risk. It's also usually unnecessary for the problem at hand.",
            "The architecture we configure per engagement is deliberately layered: a Workflow (a deterministic controller for the overall process), Agents (reasoning bounded to a specific step, like reading an invoice), Policies (versioned, auditable rules set by the client - for example, what dollar threshold requires human sign-off), and Connectors (the swappable bridge into a client's actual systems - their ERP, their CRM, their inbox). Connectors are built to operate the same surfaces a person already uses: existing UI sessions, existing REST endpoints, existing exports. No backend rewrite, no new database schema.",
            "That non-invasive posture is also what makes a Discovery engagement possible before anything is built: we can map an existing process end-to-end - where the data lives, where the approvals happen, where the manual work actually is - without touching production systems at all.",
          ],
          image: {
            src: "/images/blog/gemini_1786440080_0.png",
            alt: "Document review workspace",
            caption: "The kind of process a Discovery engagement maps: documents moving between systems, with manual checks at each handoff.",
          },
          codeBlock: {
            filename: "process-definition-illustrative.json",
            language: "json",
            code: `// Illustrative shape only - the kind of process definition
// a Discovery engagement report might capture, not a shipped
// product feature or a real integration with any named vendor.
{
  "process": "vendor_invoice_intake",
  "workflow": "deterministic_controller",
  "steps": [
    { "agent": "read_invoice", "bounded_to": "single_document" },
    { "agent": "match_purchase_order", "bounded_to": "single_document" }
  ],
  "policy": {
    "version": 1,
    "require_human_approval_above": "<client-defined threshold>"
  },
  "connector": {
    "category": "ERP",
    "mode": "existing_ui_or_api_session"
  }
}`,
          },
          keyTakeaways: [
            "No modification of a client's underlying ERP, CRM, or database schema.",
            "Connectors are built per engagement to operate over a client's existing UI and API surfaces.",
            "Discovery engagements map a process without touching production systems.",
          ],
        },
        {
          id: "trust-earned-in-stages",
          heading: "2. Human Approval First, Autonomy Earned Over Time",
          subheading: "Why engagements typically start at Level 2 - AI executes, a human approves - not full autonomy",
          paragraphs: [
            "We think about engagement maturity across five levels: Manual, AI Copilot, AI Executes with Human Approval, Autonomous Execution, and Autonomous Exception Handling. A new engagement typically starts at Level 2 - the system does the work, but a person reviews and approves before anything final happens. Autonomy is earned upward from there, as the policy proves itself against real cases.",
            "Policies are set per client, not assumed. 'An invoice over a given dollar amount needs a human sign-off' is a real, common policy - but the threshold, the escalation path, and who the approver is are all decisions the client makes, versioned and auditable, not a default baked into the product.",
            "Practically, this means the first weeks of a rollout look less like 'the process is automated' and more like 'the process is drafted by the system and checked by a person' - with the review burden shrinking as the policy earns trust, not disappearing on day one.",
          ],
          image: {
            src: "/images/blog/human-ai-partnership.jpg",
            alt: "Human reviewing work alongside an automated process",
            caption: "Engagements start with a human in the approval loop - autonomy is earned as the policy proves itself, not assumed from the outset.",
          },
          keyTakeaways: [
            "Engagements start at Level 2: AI executes, a human approves.",
            "Approval thresholds and escalation rules are set per client, not a universal default.",
            "Autonomy expands only as the configured policy demonstrates it's earned that trust.",
          ],
        },
        {
          id: "how-an-engagement-is-scoped",
          heading: "3. How an Engagement Is Actually Scoped and Priced",
          subheading: "Discovery and Expand - a fixed, itemized path rather than open-ended billing",
          paragraphs: [
            "An engagement starts with Discovery, and you pay for it after delivery, not before. A 1-Day Discovery ($3,000) studies a single process and delivers process documentation, an org chart, a ranked bottleneck report, a suggested solution for each bottleneck and an automation for each. A 5-Day Discovery ($12,000) delivers the same across departments, plus a ranked opportunity backlog and an implementation roadmap.",
            "Small and mid-sized businesses can instead choose SME Discovery (from $15,000, scaling with the number of processes): process discovery and charting only, at a fixed price agreed before work starts and also paid after delivery. Discovery then moves into Expand & Build Trust (roughly one to three months, taking the automations live and raising the human-in-the-loop level as warranted), and eventually Scale, as an ongoing engagement. Implementation is always quoted as a fixed, itemized amount, never open-ended time-and-materials billing.",
            "We're currently running this as a founding client program: three slots, 20% off implementation, and direct access to the person building it - no account-manager layer - in exchange for being a named reference once the first worker is live. We're upfront that we don't have a completed case study yet, because we haven't built one; the founding client program is how the first ones get built, honestly.",
          ],
          image: {
            src: "/images/blog/gemini_1786440132_0.png",
            alt: "Workspace where a process is reviewed and refined",
            caption: "Implementation is scoped from the Discovery report into a fixed, itemized quote - not open-ended billing.",
          },
          keyTakeaways: [
            "Discovery is paid after delivery: 1-Day ($3,000) covers one process; 5-Day ($12,000) covers departments and adds a ranked backlog and roadmap.",
            "SME Discovery (from $15,000) covers process discovery and charting only, paid after delivery; implementation is scoped from the research as a fixed, itemized quote - never open-ended.",
            "The founding client program trades a discount and direct access for being a named reference once a worker is live.",
          ],
        },
      ],
      conclusion: [
        "A legacy system doesn't have to be replaced for the process running on top of it to get faster. The point of a non-invasive, human-approved-first engagement is that it can start small, prove itself against real cases, and expand only as far as the client wants to take it.",
        "If a manual process in your ERP, CRM, or back office sounds like a fit, a 1-Day or 5-Day Discovery is the place to start - it maps the process and the opportunity before anything is built, and you pay after delivery.",
      ],
    },
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function getAllBlogPosts(): BlogPost[] {
  return BLOG_POSTS;
}
