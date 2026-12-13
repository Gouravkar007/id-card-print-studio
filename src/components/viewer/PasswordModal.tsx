import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, X } from 'lucide-react';
import type { PasswordHintType, PasswordPromptState } from '../../types/pdf';

interface PasswordModalProps {
  state: PasswordPromptState;
  onSubmit: (password: string) => void;
  onClose: () => void;
  onHintChange: (hint: PasswordHintType) => void;
}

const HINTS: Record<PasswordHintType, { label: string; example: string }> = {
  aadhaar: {
    label: 'e-Aadhaar',
    example: 'First 4 letters of Name (CAPS) + Birth Year — e.g. RAVI1998',
  },
  pan: {
    label: 'e-PAN',
    example: 'Date of Birth in DDMMYYYY format — e.g. 15081998',
  },
  other: {
    label: 'Other PDF',
    example: 'Enter the document password provided by the issuer.',
  },
};

export function PasswordModal({
  state,
  onSubmit,
  onClose,
  onHintChange,
}: PasswordModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (state.isOpen && !state.isIncorrectRetry) {
      setPassword('');
    }
  }, [state.isOpen, state.isIncorrectRetry]);

  if (!state.isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    onSubmit(password);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Unlock Protected PDF
              </h3>
              <p className="text-xs text-slate-500">
                Decrypted locally in your browser RAM
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Format Hint Tabs */}
        <div className="mt-4 flex gap-1.5">
          {(Object.keys(HINTS) as PasswordHintType[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onHintChange(key)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                state.hintType === key
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {HINTS[key].label}
            </button>
          ))}
        </div>
        <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-slate-200">
          <span className="font-medium text-slate-800">Hint:</span>{' '}
          {HINTS[state.hintType].example}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter PDF password"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {state.errorMessage && (
            <p className="text-xs font-medium text-red-600">{state.errorMessage}</p>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Never saved or uploaded
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!password.trim()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Unlock PDF
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
