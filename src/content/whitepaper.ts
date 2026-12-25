export interface Source {
  id: string;
  title: string;
  who: string;
  method: string;
  caution: string;
  url: string;
}

/**
 * Every figure in the white paper points at one of these. Each figure was read at the linked page on 2026-12-25 ("doctors" in its abstract only).
 * Before adding one, do the same, and write down what a careful reader would hold against it.
 */
export const sources: Source[] = [
  {
    id: "ardent",
    title: "Accounts Payable Metrics that Matter in 2023",
    who: "Ardent Partners",
    method: "Survey of 184 finance and accounts payable leaders, collected in 2022.",
    caution: "Published through a software vendor. The best group is defined by low cost and speed, so this shows the size of the gap, not what caused it.",
    url: "https://www.medius.com/media/q3cnt2ny/ardent-partners-ap-metrics-that-matter-report-medius.pdf",
  },
  {
    id: "kfw",
    title: "Study on the compliance burden of small and mid-size firms",
    who: "KfW Research, 2025",
    method: "Representative panel of about 10,000 firms in Germany.",
    caution: "Germany only, estimated by the firms themselves. Half of them report 15 hours a month or less.",
    url: "https://www.kfw.de/About-KfW/Newsroom/Latest-News/Pressemitteilungen-Details_847424.html",
  },
  {
    id: "support",
    title: "Generative AI at Work",
    who: "Brynjolfsson, Li and Raymond, Quarterly Journal of Economics, 2025",
    method: "5,172 customer support agents, followed as the tool was rolled out in stages.",
    caution: "Not a randomized trial. The most skilled agents saw small drops in quality.",
    url: "https://arxiv.org/abs/2304.11771",
  },
  {
    id: "email",
    title: "Shifting Work Patterns with Generative AI",
    who: "Dillon and co-authors, 2026 version",
    method: "Randomized across 66 firms and 7,137 workers.",
    caution: "Some authors work at Microsoft, whose product was tested. Counting everyone who was offered it, the saving was 1.4 hours.",
    url: "https://arxiv.org/html/2504.11436v4",
  },
  {
    id: "metr",
    title: "Impact of Early-2025 AI on Experienced Open-Source Developer Productivity",
    who: "METR, 2025",
    method: "Randomized trial, 16 developers, 246 real tasks.",
    caution: "Small, and about early 2025 tools. METR's February 2026 follow-up points to a speed-up instead, but METR itself calls that data an unreliable signal.",
    url: "https://arxiv.org/abs/2507.09089",
  },
  {
    id: "dbt",
    title: "Evaluation of Microsoft 365 Copilot",
    who: "UK Department for Business and Trade, 2025",
    method: "1,000 licences over three months.",
    caution: "Measuring productivity was not a main aim, and there was no comparison group. It shows no evidence of a gain, which is not proof of none.",
    url: "https://assets.publishing.service.gov.uk/media/68adbe409e1cebdd2c96a19d/dbt-microsoft-365-copilot-evaluation.pdf",
  },
  {
    id: "bcg",
    title: "The Widening AI Value Gap",
    who: "Boston Consulting Group, 2025",
    method: "Survey of 1,250 companies.",
    caution: "Self-reported, from a firm that sells AI consulting.",
    url: "https://media-publications.bcg.com/The-Widening-AI-Value-Gap-October-2025.pdf",
  },
  {
    id: "vaccaro",
    title: "When combinations of humans and AI are useful",
    who: "Vaccaro, Almaatouq and Malone, Nature Human Behaviour, 2024",
    method: "Analysis of more than 100 experiments.",
    caution: "Pairs are compared with the better of the two working alone, not with people alone. They lost on decisions and gained on creating content.",
    url: "https://arxiv.org/abs/2405.06087",
  },
  {
    id: "doctors",
    title: "Automation bias in physicians using AI advice",
    who: "Preprint, 2025",
    method: "Randomized trial with 44 physicians trained in AI.",
    caution: "Small, medical, and we read the summary rather than the full paper.",
    url: "https://sciety.org/articles/activity/10.1101/2025.08.23.25334280",
  },
  {
    id: "redteam",
    title: "Security Challenges in AI Agent Deployment",
    who: "Gray Swan AI and the UK AI Security Institute, 2025",
    method: "Public contest: 1.8 million attacks on 22 agents.",
    caution: "Motivated attackers in a contest, so not a rate you would see in normal use.",
    url: "https://arxiv.org/abs/2507.20526",
  },
  {
    id: "act",
    title: "AI Act, Article 14: Human oversight",
    who: "European Union",
    method: "The law itself.",
    caution: "It covers high-risk systems only. Most invoice or email automation probably falls outside it, so ask your lawyer.",
    url: "https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-14",
  },
];

export const contents = [
  { id: "summary", label: "In one minute" },
  { id: "cost", label: "What routine costs" },
  { id: "evidence", label: "Does AI help?" },
  { id: "approval", label: "Approval that works" },
  { id: "model", label: "The model" },
  { id: "first", label: "Your first process" },
  { id: "plan", label: "90 days" },
  { id: "start", label: "How to start" },
  { id: "sources", label: "Sources" },
];

export const evidence = [
  { where: "Customer support", result: "15% more issues solved per hour", verdict: "Gain", source: "support" },
  { where: "Office email", result: "2 fewer hours a week for people who used the tool", verdict: "Gain", source: "email" },
  { where: "Expert developers on code they knew well", result: "19% slower, while believing they were 20% faster", verdict: "Loss", source: "metr" },
  { where: "A UK government department", result: "Time saved, but no evidence of higher productivity", verdict: "No change found", source: "dbt" },
] as const;

export const gateRules = [
  {
    title: "Ask rarely",
    body: "Send people only the cases that carry risk: a large amount, a new supplier, a message to a customer. Fifty approvals an hour is a rubber stamp.",
  },
  {
    title: "Show the reason",
    body: "An approval should show the source document, the rule that applied and what looks odd. A bare yes or no invites a yes.",
  },
  {
    title: "Let rules set the limits",
    body: "What a worker may do is written as a fixed rule outside the model. A clever email cannot talk its way past a rule the model does not control.",
  },
  {
    title: "Plant a mistake now and then",
    body: "Send a wrong case through on purpose. If it gets approved, the gate is not working, and you found out cheaply.",
  },
];

export const invoice = [
  { who: "Worker", step: "Reads the invoice", detail: "Pulls out the supplier, amount, date and order number." },
  { who: "Rule", step: "Checks the supplier and order", detail: "Unknown supplier, or a price that differs from the order: it stops here." },
  { who: "Person", step: "Decides the exceptions", detail: "Sees the invoice, the order and the difference, side by side. Approves, corrects or rejects." },
  { who: "Worker", step: "Posts it and files the record", detail: "Enters it in the accounting system and logs who decided what, and why." },
];

export const firstProcess = [
  "It happens every week, not twice a year",
  "Two people would do it in roughly the same way",
  "You can tell a right result from a wrong one",
  "A mistake can be caught or undone before it costs you",
  "The inputs already arrive in digital form",
  "Someone owns it and wants it gone",
];

export const plan = [
  { when: "Week 1", title: "Measure before you touch it", body: "Count the cases, time a sample by hand, and write down how often it goes wrong today. Without this, nobody can say later whether it worked." },
  { when: "Weeks 2 to 4", title: "Run it in the shadows", body: "The worker does every case, and nobody acts on its answers. Compare them with what your people decided. Fix the rules, not the people." },
  { when: "Weeks 5 to 8", title: "Go live with every result approved", body: "Real cases, and a person signs off on each one. Record every correction. They are your list of missing rules." },
  { when: "Weeks 9 to 12", title: "Open the gate, one kind of case at a time", body: "Let through the kinds that have needed no correction. Keep the rest at the gate. Then measure again, the same way as in week 1." },
];
