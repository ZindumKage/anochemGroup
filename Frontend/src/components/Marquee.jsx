// A strip that slides across the whole screen from right to left, pauses on hover, and fades at the edges.
// Pure CSS (see .marquee in globals.css). Visitors who prefer reduced motion get a normal scrollable row instead.
export const STRIP_MIN = 4; // fewer items than this are shown centered and still instead (a strip would only repeat them)

const FILL = 8; // cards in one group, so a wide screen is never left empty

// items: [{ key, node }]
export default function Marquee({ items, label }) {
  const reps = Math.max(1, Math.ceil(FILL / items.length));
  const group = Array.from({ length: reps }, (_, r) =>
    items.map((it) => ({ ...it, id: `${it.key}-${r}`, repeat: r > 0 })),
  ).flat();

  return (
    <div
      className="marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
      style={{ "--marquee-duration": `${group.length * 4}s` }}
      role="region"
      aria-label={label}
    >
      <div className="marquee-track">
        {/* two identical groups: the track moves by exactly one group, so the loop has no jump */}
        {[0, 1].map((copy) => (
          <div key={copy} className="flex gap-4 pr-4">
            {group.map((it) => {
              const duplicate = copy === 1 || it.repeat; // only the first copy is read by screen readers and reachable by Tab
              return (
                <div
                  key={it.id}
                  className="shrink-0"
                  aria-hidden={duplicate ? true : undefined}
                  inert={duplicate}
                >
                  {it.node}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
