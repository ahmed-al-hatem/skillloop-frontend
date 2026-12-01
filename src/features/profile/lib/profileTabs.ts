/** Tabs of `/me`, kept in `?tab=` (see `ROUTES.profileTab`). The first one is the default. */
export const PROFILE_TABS = ['profile', 'bookings', 'wallet', 'reviews'] as const;
export type ProfileTab = (typeof PROFILE_TABS)[number];

/** Label and 24×24 stroke icon path of each tab (design `ProfileMe`). */
export const PROFILE_TAB_META: Record<ProfileTab, { label: string; icon: string }> = {
  profile: { label: 'الملف', icon: 'M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z' },
  bookings: {
    label: 'حجوزاتي',
    icon: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  },
  wallet: {
    label: 'محفظتي',
    icon: 'M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4',
  },
  reviews: {
    label: 'التقييمات',
    icon: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z',
  },
};
