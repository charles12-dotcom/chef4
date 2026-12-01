export function PortionDots({ remaining, total, big }: { remaining: number; total: number; big?: boolean }) {
  const shown = Math.min(total, 120);
  const left = Math.min(remaining, shown);
  return (
    <div className={`dots${big ? " big" : ""}`} role="img" aria-label={`${remaining} of ${total} portions left`}>
      {Array.from({ length: shown }, (_, i) => (
        <span key={i} className={i < left ? "dot" : "dot gone"} />
      ))}
    </div>
  );
}
