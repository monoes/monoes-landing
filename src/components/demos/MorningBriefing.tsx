import { Figure } from "@/components/site/Figure";

const STEPS = [
  { time: "7:00", name: "Reads the news you follow" },
  { time: "7:01", name: "Keeps the stories that matter to you" },
  { time: "7:02", name: "Your AI agent writes the summary" },
  { time: "7:30", name: "You edit it over coffee and approve" },
  { time: "7:31", name: "Sent" },
];

/** The morning briefing template, one step after another. */
export function MorningBriefing() {
  return (
    <Figure className="st-brief" label="Morning briefing, every weekday: it reads the news, keeps what matters, writes a summary, waits for your approval and sends it.">
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.time} style={{ "--i": i } as React.CSSProperties}>
            <time>{s.time}</time>
            <span>{s.name}</span>
          </li>
        ))}
      </ol>
    </Figure>
  );
}
