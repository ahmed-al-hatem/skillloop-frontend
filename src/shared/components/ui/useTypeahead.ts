import { useRef, type KeyboardEvent } from 'react';

const TYPEAHEAD_RESET_MS = 500;

/** A printable key with no modifier (Space excluded: it picks the option). */
export const isTypeaheadKey = (e: KeyboardEvent) =>
  e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey;

/**
 * Listbox typeahead: letters typed within 500ms build a prefix, and `find` returns the index of the
 * next enabled option whose label starts with it (after `from` for a first letter), or -1.
 */
export function useTypeahead(options: readonly { label: string; disabled?: boolean }[]) {
  const state = useRef({ text: '', timer: 0 });

  return (key: string, from: number) => {
    const typed = state.current;
    window.clearTimeout(typed.timer);
    typed.text += key.toLocaleLowerCase();
    typed.timer = window.setTimeout(() => (typed.text = ''), TYPEAHEAD_RESET_MS);
    const start = typed.text.length === 1 ? from + 1 : Math.max(from, 0);
    const ordered = [...options.slice(start), ...options.slice(0, start)];
    const match = ordered.find(
      (o) => !o.disabled && o.label.toLocaleLowerCase().startsWith(typed.text),
    );
    return match ? options.indexOf(match) : -1;
  };
}
