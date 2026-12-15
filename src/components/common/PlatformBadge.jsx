import { platformStyle } from '../../utils/platforms.js';

export default function PlatformBadge({ platform }) {
  const p = platformStyle(platform);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold"
      style={{ backgroundColor: p.bg, color: p.text, borderColor: p.border }}
    >
      <span className="font-mono text-[11px]" aria-hidden="true">{p.short}</span>
      {p.label}
    </span>
  );
}
