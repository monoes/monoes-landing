import { CopyButton } from "./CopyButton";

/**
 * A command window. Lines starting with "$ " are commands, "# " are remarks, the rest is output.
 * `copy` defaults to the commands alone, so a paste never includes the output.
 */
export function Terminal({ title, code, copy }: { title: string; code: string; copy?: string }) {
  const lines = code.split("\n");
  const commands = copy ?? lines.filter((l) => l.startsWith("$ ")).map((l) => l.slice(2)).join("\n");
  return (
    <figure className="st-term">
      <figcaption>
        {title}
        {commands && <CopyButton text={commands} />}
      </figcaption>
      {/* focusable, so the keyboard can scroll a long line into view */}
      <pre tabIndex={0} aria-label={title}>
        {lines.map((line, i) => {
          const end = i < lines.length - 1 ? "\n" : "";
          if (line.startsWith("$ ")) return <b key={i}>{line + end}</b>;
          if (line.startsWith("# ")) return <i key={i}>{line + end}</i>;
          return line + end;
        })}
      </pre>
    </figure>
  );
}
