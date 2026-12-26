import { DEPARTMENT_SLUGS } from "@/lib/department-slugs";

export interface Source {
  id: string;
  title: string;
  who: string;
  method: string;
  url: string;
}

/** Every figure and theorem in the white paper points at one of these. Each was read at the linked page in December 2026. Before adding one, do the same. */
export const sources: Source[] = [
  {
    id: "turing",
    title: "The Church-Turing Thesis",
    who: "Stanford Encyclopedia of Philosophy",
    method: "On Alan Turing's work from 1936: what any step-by-step method has in common, and why a machine can carry it out.",
    url: "https://plato.stanford.edu/entries/church-turing/",
  },
  {
    id: "little",
    title: "Little's law",
    who: "John Little, 1961",
    method: "The proof that work in progress equals arrival rate multiplied by the time each item spends in the system.",
    url: "https://en.wikipedia.org/wiki/Little%27s_law",
  },
  {
    id: "metr",
    title: "Measuring AI Ability to Complete Long Tasks",
    who: "METR, 2025",
    method: "Measured on self-contained software tasks, by the length of task an AI completes half of the time, for models from 2019 to 2025.",
    url: "https://metr.org/blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/",
  },
  {
    id: "gdpval",
    title: "GDPval, GPT-5.5 result",
    who: "OpenAI, 2026",
    method: "Well-specified knowledge work from 44 occupations. The share counts wins and ties, as reported by OpenAI.",
    url: "https://openai.com/index/introducing-gpt-5-5/",
  },
  {
    id: "support",
    title: "Generative AI at Work",
    who: "Brynjolfsson, Li and Raymond, Quarterly Journal of Economics, 2025",
    method: "5,172 customer support agents, followed as an AI assistant was rolled out in stages.",
    url: "https://arxiv.org/abs/2304.11771",
  },
  {
    id: "ardent",
    title: "Accounts Payable Metrics that Matter in 2023",
    who: "Ardent Partners",
    method: "Survey of 184 finance and accounts payable leaders.",
    url: "https://www.medius.com/media/q3cnt2ny/ardent-partners-ap-metrics-that-matter-report-medius.pdf",
  },
];

export const contents = [
  { id: "summary", label: "The idea" },
  { id: "loop", label: "One loop" },
  { id: "understand", label: "AI understands" },
  { id: "waiting", label: "No more waiting" },
  { id: "whole", label: "The whole company" },
  { id: "growth", label: "It keeps growing" },
  { id: "you", label: "Your part" },
  { id: "start", label: "How to start" },
];

/** One turn of the loop for each kind of work, shown in the middle of the ring. */
export const loopJobs = ["Invoice", "Customer email", "Job application", "Stock order", "Sales lead"];

/** The customer's words, cut where AI finds meaning. A piece with a `field` lights up and lands in the list beside it. */
export const message: { text: string; field?: string; value?: string }[] = [
  { text: "Hi! The " },
  { text: "blue lamp", field: "Product", value: "Blue lamp" },
  { text: " from order " },
  { text: "2214", field: "Order", value: "2214" },
  { text: " arrived with " },
  { text: "a crack in it", field: "Problem", value: "Damaged on arrival" },
  { text: ". Could you " },
  { text: "send me a new one", field: "Wants", value: "A replacement" },
  { text: " " },
  { text: "before Friday", field: "Deadline", value: "Friday" },
  { text: "?" },
];

/** Little's law on one inbox: 40 requests arrive every day, around the clock. Open requests = 40 x days each one takes. */
export const PER_DAY = 40;
export const queues = [
  { who: "By hand", time: "3 days each", open: PER_DAY * 3 },
  { who: "With AI workers", time: "1 hour each", open: Math.ceil(PER_DAY / 24) },
];

const SHORT: Record<string, string> = {
  "Inventory & Warehouse Management": "Inventory & Warehouse",
  "HR / Human Capital Management": "HR",
  "Field Service Management": "Field Service",
  "Customer Service & Helpdesk": "Customer Service",
  "Point of Sale / POS": "Point of Sale",
  "Business Intelligence & Reporting": "Reporting",
  "IT & Systems Integration": "IT & Integration",
  "Manufacturing / Production": "Manufacturing",
  "Maintenance / EAM": "Maintenance",
  "Facilities/Real Estate Management": "Facilities",
  "R&D / PLM": "R&D",
};
export const departments = Object.entries(DEPARTMENT_SLUGS).map(([name, slug]) => ({ name: SHORT[name] ?? name, href: `/workforce/capabilities/${slug}` }));

export const roles = [
  { title: "You choose the goals", body: "What to sell, whom to serve, what good looks like. AI workers turn that into daily work." },
  { title: "You set the rules", body: "Spending limits, tone of voice, who may see what. Workers follow them on every case, day and night." },
  { title: "You open the gates", body: "Start by approving the work, then let more of it run alone. At the top level, workers handle the exceptions too." },
];

export const plan = [
  { when: "Week 1", title: "Show it the work", body: "Pick the process that takes most of your week. We follow real cases from start to end and write down the rules." },
  { when: "Weeks 2 to 4", title: "It works beside you", body: "The worker does every case in parallel with your team, and learns your rules from each correction." },
  { when: "Weeks 5 to 8", title: "It goes live", body: "Real cases, in your own systems. You approve the results with one click and watch the queue empty." },
  { when: "Weeks 9 to 12", title: "It runs by itself", body: "Open the gates, one kind of case after another. Then point the next worker at the next process." },
];
