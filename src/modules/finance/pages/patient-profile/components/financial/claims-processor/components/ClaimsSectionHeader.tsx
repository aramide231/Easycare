// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Shared section header used across all four Claims Processor sections.
 *
 * Design: purple filled label badge on the left, then a purple horizontal
 * rule extending to the right edge — no chevron on these sections.
 *
 *   ┌──────────────────┐─────────────────────────────────────
 *   │  CONSULTATION    │——————————————————————————————————————
 *   └──────────────────┘
 */
const ClaimsSectionHeader = ({ label }: { label: string }) => (
  <div className="mb-3 flex items-center gap-0">
    <span className="shrink-0 rounded-sm bg-[#573FD1] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
      {label}
    </span>
    <div className="h-px flex-1 bg-[#573FD1]" />
  </div>
);

export default ClaimsSectionHeader;
