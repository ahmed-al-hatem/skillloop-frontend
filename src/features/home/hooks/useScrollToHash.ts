import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Scrolls to the element whose id is in the URL hash (`/#faq`). React Router doesn't do this by
 * itself, so links like "الأسئلة الشائعة" in the footer land on the right section.
 */
export function useScrollToHash() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;
    // Wait one frame: the same click may also change the layout (e.g. the mobile menu closing),
    // and a layout change in the middle cancels a smooth scroll.
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
    // `key` changes on every navigation, so clicking the same link twice scrolls again.
  }, [hash, key]);
}
