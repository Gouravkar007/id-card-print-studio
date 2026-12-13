import { ShieldCheck } from 'lucide-react';

/** Visible indicator confirming all PDF unlocking & processing happens locally. */
export function PrivacyBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20">
      <ShieldCheck className="h-3.5 w-3.5" />
      100% Client-Side
    </span>
  );
}
