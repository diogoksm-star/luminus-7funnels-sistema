import type { ReactNode } from "react";

function inline(text: string) {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text))) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(
        <strong key={match.index} className="font-semibold text-[var(--text)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      parts.push(
        <code
          key={match.index}
          className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.8em] text-[var(--gold-light)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

function tableBlock(lines: string[], key: string) {
  const rows = lines
    .filter((line) => line.trim().startsWith("|"))
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell)));

  const [head = [], ...body] = rows;

  return (
    <div key={key} className="my-8 overflow-hidden rounded-[1.5rem] border border-white/10">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-white/[0.04]">
          <tr>
            {head.map((cell, index) => (
              <th
                key={index}
                className="border-b border-white/10 px-4 py-3 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[var(--muted)]"
              >
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-white/10 last:border-0">
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 align-top text-[var(--text)]/85">
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const nodes: ReactNode[] = [];
  let list: string[] = [];
  let table: string[] = [];

  function flushList(key: string) {
    if (!list.length) return;
    nodes.push(
      <ul key={key} className="my-5 space-y-2">
        {list.map((item, index) => (
          <li key={index} className="flex gap-3 text-sm leading-relaxed text-[var(--muted)]">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--gold)]" />
            <span>{inline(item)}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  }

  function flushTable(key: string) {
    if (!table.length) return;
    nodes.push(tableBlock(table, key));
    table = [];
  }

  lines.forEach((raw, index) => {
    const line = raw.trim();

    if (line.startsWith("|")) {
      flushList(`list-${index}`);
      table.push(line);
      return;
    }

    flushTable(`table-${index}`);

    if (!line || line === "---") {
      flushList(`list-${index}`);
      return;
    }

    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }

    flushList(`list-${index}`);

    if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={index} className="mt-8 text-xl">
          {inline(line.slice(4))}
        </h3>,
      );
      return;
    }

    if (line.startsWith("## ")) {
      nodes.push(
        <h2 key={index} className="mt-12 text-3xl">
          {inline(line.slice(3))}
        </h2>,
      );
      return;
    }

    if (line.startsWith("# ")) {
      nodes.push(
        <h1 key={index} className="mt-4 text-5xl max-md:text-4xl">
          {inline(line.slice(2))}
        </h1>,
      );
      return;
    }

    if (line.startsWith("> ")) {
      nodes.push(
        <blockquote
          key={index}
          className="my-6 border-l-2 border-[var(--gold)] pl-5 font-display text-2xl font-semibold leading-snug text-[var(--text)]"
        >
          {inline(line.slice(2))}
        </blockquote>,
      );
      return;
    }

    if (/^\d+\.\s/.test(line)) {
      nodes.push(
        <p key={index} className="my-3 text-sm leading-relaxed text-[var(--muted)]">
          {inline(line)}
        </p>,
      );
      return;
    }

    nodes.push(
      <p key={index} className="my-4 text-sm leading-7 text-[var(--muted)]">
        {inline(line)}
      </p>,
    );
  });

  flushList("list-end");
  flushTable("table-end");

  return <article className="max-w-none">{nodes}</article>;
}
