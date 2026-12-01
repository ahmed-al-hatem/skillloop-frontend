import type { Link } from '../schemas/profile.schema';

/**
 * Platforms for the member's links (design `ProfileMe` + `SocialIcons`). The API only stores
 * `{ name, url }`: the platform is read back from the URL's domain, and `name` = its label
 * (plan §2.1 #11). `one`: at most one link of that platform.
 */
export type LinkPlatform = {
  key: string;
  label: string;
  /** Stroke path on a 24 grid, or a filled path on `viewBox`. */
  icon: string;
  viewBox?: string;
  filled?: boolean;
  /** Domains that identify the platform. `null` = any https link (Portfolio, Other). */
  hosts: readonly string[] | null;
  placeholder: string;
  one: boolean;
  /** Prefix that turns a bare username into the profile URL. */
  userPrefix?: string;
};

export const LINK_PLATFORMS: readonly LinkPlatform[] = [
  {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2a2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6M2 9h4v12H2zM6 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0z',
    hosts: ['linkedin.com'],
    placeholder: 'https://linkedin.com/… or username',
    one: true,
    userPrefix: 'https://linkedin.com/in/',
  },
  {
    key: 'github',
    label: 'GitHub',
    icon: 'M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5c.08-1.25-.27-2.48-1-3.5c.28-1.15.28-2.35 0-3.5c0 0-1 0-3 1.5c-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5c-.39.49-.68 1.05-.85 1.65S8.93 17.38 9 18v4M9 18c-4.51 2-5-2-7-2',
    hosts: ['github.com'],
    placeholder: 'https://github.com/… or username',
    one: true,
    userPrefix: 'https://github.com/',
  },
  {
    key: 'twitter',
    label: 'Twitter',
    icon: 'M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6c2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4c-.9-4.2 4-6.6 7-3.8c1.1 0 3-1.2 3-1.2',
    hosts: ['twitter.com', 'x.com'],
    placeholder: 'https://x.com/… or username',
    one: true,
    userPrefix: 'https://x.com/',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: 'M349.33 69.33a93.62 93.62 0 0 1 93.34 93.34v186.66a93.62 93.62 0 0 1-93.34 93.34H162.67a93.62 93.62 0 0 1-93.34-93.34V162.67a93.62 93.62 0 0 1 93.34-93.34zm0-37.33H162.67C90.8 32 32 90.8 32 162.67v186.66C32 421.2 90.8 480 162.67 480h186.66C421.2 480 480 421.2 480 349.33V162.67C480 90.8 421.2 32 349.33 32M377.33 162.67a28 28 0 1 1 28-28a27.94 27.94 0 0 1-28 28M256 181.33A74.67 74.67 0 1 1 181.33 256A74.75 74.75 0 0 1 256 181.33m0-37.33a112 112 0 1 0 112 112a112 112 0 0 0-112-112',
    viewBox: '0 0 512 512',
    filled: true,
    hosts: ['instagram.com'],
    placeholder: 'https://instagram.com/… or username',
    one: true,
    userPrefix: 'https://instagram.com/',
  },
  {
    key: 'dribbble',
    label: 'Dribbble',
    icon: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM19.13 5.09C15.22 9.14 10 10.44 2.25 10.94m19.5 1.9c-6.62-1.41-12.14 1-16.38 6.32M8.56 2.75c4.37 6 6 9.42 8 17.72',
    hosts: ['dribbble.com'],
    placeholder: 'https://dribbble.com/… or username',
    one: true,
    userPrefix: 'https://dribbble.com/',
  },
  {
    key: 'medium',
    label: 'Medium',
    icon: 'M12 5v16M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z',
    hosts: ['medium.com'],
    placeholder: 'https://medium.com/… or username',
    one: true,
    userPrefix: 'https://medium.com/@',
  },
  {
    key: 'devto',
    label: 'Dev.to',
    icon: 'M13 21h8M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
    hosts: ['dev.to'],
    placeholder: 'https://dev.to/… or username',
    one: true,
    userPrefix: 'https://dev.to/',
  },
  {
    key: 'portfolio',
    label: 'Portfolio',
    icon: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20',
    hosts: null,
    placeholder: 'https://…',
    one: true,
  },
  {
    key: 'other',
    label: 'Other',
    icon: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
    hosts: null,
    placeholder: 'https://…',
    one: false,
  },
];

const byKey = new Map(LINK_PLATFORMS.map((platform) => [platform.key, platform]));
const OTHER = byKey.get('other')!;

/** `example.com` from `https://www.example.com/x` (also without the scheme). */
export function hostOf(url: string) {
  const match = url.trim().match(/^(?:[a-z]+:\/\/)?(?:www\.)?([^/\s?#:]+)/i);
  return match ? match[1].toLowerCase() : '';
}

/** The platform whose domain matches the URL, if any. */
export function detectPlatform(url: string) {
  const host = hostOf(url);
  return LINK_PLATFORMS.find((p) =>
    p.hosts?.some((domain) => host === domain || host.endsWith(`.${domain}`)),
  );
}

/** The platform of a saved link: its domain, else its name (Portfolio), else Other. */
export function platformOf(link: Pick<Link, 'name' | 'url'>) {
  return (
    detectPlatform(link.url) ??
    LINK_PLATFORMS.find((p) => !p.hosts && p.label.toLowerCase() === link.name.toLowerCase()) ??
    OTHER
  );
}
