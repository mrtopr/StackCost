import type { ArticleDiagram as ArticleDiagramType, ArticleDiagramNode } from "@/lib/types";

const NODE_WIDTH = 620;
const NODE_X = 80;
const CENTER_X = NODE_X + NODE_WIDTH / 2;
const TOP_PAD = 28;
const GAP = 46;

function wrap(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

function nodeTheme(kind: ArticleDiagramNode["kind"]) {
  switch (kind) {
    case "start":
    case "end":
      return { fill: "#e6f2ea", stroke: "#14532d", title: "#14532d", detail: "#2f5e42" };
    case "decision":
      return { fill: "#fef9ec", stroke: "#b45309", title: "#92400e", detail: "#78350f" };
    default:
      return { fill: "#fffdf8", stroke: "#cfc6b4", title: "#181715", detail: "#5c574d" };
  }
}

export function ArticleDiagram({ diagram }: { diagram: ArticleDiagramType }) {
  const nodes = diagram.nodes;
  if (!nodes.length) return null;

  const rows: { node: ArticleDiagramNode; y: number; height: number; lines: string[]; detailLines: string[] }[] = [];
  let cursor = TOP_PAD;
  for (const node of nodes) {
    const lines = wrap(node.label, 52);
    const detailLines = node.detail ? wrap(node.detail, 72) : [];
    const height = 40 + lines.length * 19 + detailLines.length * 16;
    rows.push({ node, y: cursor, height, lines, detailLines });
    cursor += height + GAP;
  }
  const height = cursor - GAP + TOP_PAD + 8;
  const rowIndex = new Map(rows.map((row, index) => [row.node.id, index]));

  const edges =
    diagram.edges && diagram.edges.length > 0
      ? diagram.edges
      : rows.slice(0, -1).map((row, index) => ({
          from: row.node.id,
          to: rows[index + 1].node.id,
          label: undefined,
        }));

  return (
    <figure className="overflow-hidden rounded-2xl border border-[#e2d9c8] bg-[#faf6ee] shadow-sm">
      {diagram.title && (
        <div className="border-b border-[#ece4d5] bg-[#f1ebe0] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#5c574d]">
          {diagram.title}
        </div>
      )}
      <svg
        viewBox={`0 0 780 ${height}`}
        role="img"
        aria-label={diagram.caption || diagram.title || "Process flowchart"}
        className="h-auto w-full"
      >
        <defs>
          <marker id="diagram-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#14532d" />
          </marker>
        </defs>

        {edges.map((edge, index) => {
          const fromIdx = rowIndex.get(edge.from);
          const toIdx = rowIndex.get(edge.to);
          if (fromIdx === undefined || toIdx === undefined) return null;
          const from = rows[fromIdx];
          const to = rows[toIdx];
          const startY = from.y + from.height;
          const endY = to.y;
          const label = edge.label ? (
            <g key={`label-${index}`}>
              <rect
                x={CENTER_X - Math.min(edge.label.length * 3.5 + 12, 170)}
                y={startY + (endY - startY) / 2 - 10}
                width={Math.min(edge.label.length * 7 + 12, 340)}
                height={20}
                rx={5}
                fill="#fffdf8"
                stroke="#e2d9c8"
              />
              <text
                x={CENTER_X}
                y={startY + (endY - startY) / 2 + 4}
                textAnchor="middle"
                fontFamily="ui-monospace, monospace"
                fontSize="11"
                fontWeight="700"
                fill="#14532d"
              >
                {edge.label}
              </text>
            </g>
          ) : null;

          if (toIdx === fromIdx + 1) {
            return (
              <g key={`edge-${index}`}>
                <line
                  x1={CENTER_X}
                  y1={startY}
                  x2={CENTER_X}
                  y2={endY - 8}
                  stroke="#14532d"
                  strokeWidth="2"
                  markerEnd="url(#diagram-arrow)"
                />
                {label}
              </g>
            );
          }

          const sideX = 34;
          return (
            <g key={`edge-${index}`}>
              <path
                d={`M ${NODE_X} ${startY - from.height / 2} H ${sideX} V ${endY - 20} H ${NODE_X - 8}`}
                fill="none"
                stroke="#14532d"
                strokeWidth="2"
                strokeDasharray="5 4"
                markerEnd="url(#diagram-arrow)"
              />
              {label}
            </g>
          );
        })}

        {rows.map((row) => {
          const theme = nodeTheme(row.node.kind);
          const textStart = row.y + 26;
          return (
            <g key={row.node.id}>
              <rect
                x={NODE_X}
                y={row.y}
                width={NODE_WIDTH}
                height={row.height}
                rx={14}
                fill={theme.fill}
                stroke={theme.stroke}
                strokeWidth="1.6"
              />
              {row.node.kind === "decision" && (
                <text x={NODE_X + 16} y={row.y + 24} fontSize="13" fill={theme.title}>
                  ◇
                </text>
              )}
              {row.lines.map((line, lineIdx) => (
                <text
                  key={lineIdx}
                  x={CENTER_X}
                  y={textStart + lineIdx * 19}
                  textAnchor="middle"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                  fontSize="14"
                  fontWeight="700"
                  fill={theme.title}
                >
                  {line}
                </text>
              ))}
              {row.detailLines.map((line, lineIdx) => (
                <text
                  key={`d-${lineIdx}`}
                  x={CENTER_X}
                  y={textStart + row.lines.length * 19 + lineIdx * 16}
                  textAnchor="middle"
                  fontFamily="ui-sans-serif, system-ui, sans-serif"
                  fontSize="12"
                  fill={theme.detail}
                >
                  {line}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      {diagram.caption && (
        <figcaption className="border-t border-[#ece4d5] bg-[#fffdf8] px-4 py-2 text-xs text-[#5c574d]">
          {diagram.caption}
        </figcaption>
      )}
    </figure>
  );
}
