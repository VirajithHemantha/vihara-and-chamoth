import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Link2, MessageCircle, ExternalLink } from 'lucide-react';
import {
  WEDDING,
  PREFIXES,
  type Prefix,
  buildInviteLink,
  buildInviteMessage,
  cleanName,
  formatDisplayName,
  formatGreeting,
} from './wedding';

type Generated = {
  prefix: Prefix;
  name: string;
  displayName: string;
  link: string;
  message: string;
};

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  // Fallback for non-HTTPS / older browsers
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export default function Admin() {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2200);
  };

  const livePreviewName = formatDisplayName(prefix, guestName);
  const isStale =
    !!generated && (generated.prefix !== prefix || generated.name !== cleanName(guestName));

  const handleGenerate = (e?: React.FormEvent) => {
    e?.preventDefault();
    const name = cleanName(guestName);
    if (!name) {
      setError('Please enter a guest name.');
      return;
    }
    setError('');
    const displayName = formatDisplayName(prefix, name);
    const link = buildInviteLink(window.location.origin, prefix, name);
    setGenerated({ prefix, name, displayName, link, message: buildInviteMessage(displayName, link) });
  };

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyText(text);
    showToast(ok ? label : 'Copy failed. Please copy manually.');
  };

  return (
    <div className="h-[100dvh] w-full overflow-y-auto bg-theme-50 font-montserrat">
      <div className="mx-auto w-full max-w-2xl px-4 py-10 md:py-16">
        <header className="mb-8 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gold-500">Admin</p>
          <h1 className="mt-2 font-cinzel text-2xl font-bold text-theme-900 md:text-3xl">
            Invitation Link Generator
          </h1>
          <p className="mt-2 font-playball text-2xl text-theme-700">
            {WEDDING.brideName} &amp; {WEDDING.groomName}
          </p>
        </header>

        <form
          onSubmit={handleGenerate}
          className="space-y-6 rounded-2xl border border-theme-200 bg-white p-6 shadow-xl shadow-theme-900/5 md:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
            <div className="flex flex-col gap-2">
              <label htmlFor="prefix" className="text-xs font-bold uppercase tracking-widest text-stone-600">
                Select Prefix
              </label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => setPrefix(e.target.value as Prefix)}
                className="w-full rounded-lg border border-theme-300 bg-white p-3 focus:outline-none focus:ring-2 focus:ring-theme-500"
              >
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="guestName" className="text-xs font-bold uppercase tracking-widest text-stone-600">
                Guest Name
              </label>
              <input
                id="guestName"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Sanjaya"
                autoComplete="off"
                className="w-full rounded-lg border border-theme-300 p-3 focus:outline-none focus:ring-2 focus:ring-theme-500"
              />
            </div>
          </div>

          {/* Live greeting preview */}
          <div className="rounded-xl border border-dashed border-gold-300 bg-gold-100/30 px-4 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-stone-400">Greeting preview</p>
            <p className="mt-1 font-playball text-2xl text-theme-800">
              {livePreviewName ? `${formatGreeting(livePreviewName)} ❤️` : 'Dear … ❤️'}
            </p>
          </div>

          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-theme-800 p-4 font-bold uppercase tracking-widest text-white shadow-md transition-colors hover:bg-theme-900"
          >
            <Link2 className="h-4 w-4" />
            Generate Link
          </button>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && handleCopy(generated.link, 'Link copied!')}
              className="flex items-center justify-center gap-2 rounded-full border border-theme-300 bg-white p-3 text-xs font-bold uppercase tracking-wider text-theme-800 transition-colors hover:bg-theme-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Copy className="h-4 w-4" />
              Copy Link Only
            </button>
            <button
              type="button"
              disabled={!generated}
              onClick={() => generated && handleCopy(generated.message, 'Message copied!')}
              className="flex items-center justify-center gap-2 rounded-full bg-theme-600 p-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-theme-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <MessageCircle className="h-4 w-4" />
              Copy Full Message
            </button>
          </div>
        </form>

        {generated && (
          <section className="mt-8 space-y-6 rounded-2xl border border-theme-200 bg-white p-6 shadow-xl shadow-theme-900/5 md:p-8">
            {isStale && (
              <p className="rounded-lg bg-gold-100 px-3 py-2 text-xs font-semibold text-gold-600">
                The prefix or name has changed. Click <b>Generate Link</b> again to update.
              </p>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-stone-600">Generated Link</p>
              <div className="flex items-start gap-2 rounded-lg bg-stone-100 p-3">
                <span className="flex-1 break-all font-mono text-sm text-stone-700">{generated.link}</span>
                <a
                  href={generated.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-theme-600 hover:text-theme-800"
                  title="Open invitation"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-widest text-stone-600">Message Preview</p>
              <div className="whitespace-pre-wrap rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm leading-relaxed text-stone-700">
                {generated.message}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        }`}
      >
        <div className="flex items-center gap-2 rounded-full bg-theme-900 px-5 py-3 text-sm font-semibold text-white shadow-lg">
          <Check className="h-4 w-4 text-gold-300" />
          {toast}
        </div>
      </div>
    </div>
  );
}
