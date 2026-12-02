import { useEffect, useRef, useState } from 'react';

/** `copy(key, text)` writes to the clipboard; `copied` is that key for 2 seconds (for «تم النسخ»). */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return false;
    }
    setCopied(key);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 2000);
    return true;
  }

  return { copied, copy };
}
