'use client';

/* Copy on each file: the one thing on a build's page that needs JavaScript, so it only renders once the page is live. It copies
   the text already on the page (the file's <code>; its line numbers sit in a separate gutter), so the text is sent once. */
import { useRef, useState, useSyncExternalStore } from 'react';

const noop = () => () => {};

async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    // The old way: select the text in a hidden box. It moves focus, so put it back where it was.
    const back = document.activeElement as HTMLElement | null;
    const area = document.createElement('textarea');
    area.value = text; area.setAttribute('readonly', ''); area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(area); area.select();
    const ok = document.execCommand('copy'); area.remove(); back?.focus();
    return ok;
  }
}
function CopyIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1.5" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></svg>; }
function TickIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>; }

export function CopyFile({ path, id }: { path: string; id: string }) {
  const live = useSyncExternalStore(noop, () => true, () => false);
  const [state, setState] = useState<'' | 'done' | 'failed'>('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  if (!live) return null;
  async function copy() {
    const ok = await copyText(document.getElementById(id)?.querySelector('code')?.textContent ?? '');
    clearTimeout(timer.current);
    setState(ok ? 'done' : 'failed');
    timer.current = setTimeout(() => setState(''), ok ? 2200 : 4000);
  }
  return <>
    <button type="button" className={`bd-copy${state === 'done' ? ' is-done' : ''}`} onClick={copy}>
      {state === 'done' ? <><TickIcon />Copied</> : state === 'failed' ? <><CopyIcon />Not copied</> : <><CopyIcon />Copy</>}<span className="bd-sr"> {path}</span>
    </button>
    <span className="bd-sr" role="status">{state === 'done' ? `Copied ${path}` : state === 'failed' ? `Could not copy ${path}. Select the text and copy it instead.` : ''}</span>
  </>;
}
