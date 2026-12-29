/** Business icons, drawn in the site's 24px line style. */
const PATHS: Record<string, string> = {
  salon: "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.4 7.8L20 18M8.4 16.2L20 6",
  restaurant: "M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z",
  cafe: "M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1a3 3 0 0 1 0 6h-1.5M8 3v3M12.5 3v3",
  gym: "M7 7v10M4 9.5v5M17 7v10M20 9.5v5M7 12h10",
  "fitness-studio": "M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 9v6M12 10.5l-6 3M12 10.5l6 3M12 15l-7 4h14z",
  "real-estate": "M4 11l8-7 8 7v9H4zM10 20v-5h4v5",
  retail: "M4 9l1.5-5h13L20 9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 12v8h14v-8M10 20v-4h4v4",
  wellness: "M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.400 12 20 12 20zM12 10v5M9.500 12.500h5",
  professional: "M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v2",
  clothing: "M9 4l-6 4 2 4 2-1v9h10v-9l2 1 2-4-6-4a3 3 0 0 1-6 0z",
  beauty: "M9 10h6v10H9zM10 10V7h4v3M10.500 7V4h5M9 14h6",
  electronics: "M5 14v-2a7 7 0 0 1 14 0v2M5 13H4v6h3v-6zM19 13h1v6h-3v-6z",
  home: "M8 4h8l3 8H5zM12 12v7M8 20h8",
  food: "M8 8h8l1 3v9H7v-9zM9 8V4h6v4M7 14h10M7 17h10",
  "digital-products": "M12 4v10M8 10.500l4 4 4-4M5 16v4h14v-4",
  saas: "M4 5h16v14H4zM4 9h16M7 7h.01M10 7h.01M8 13h4M8 16h7",
  software: "M8 8l-4 4 4 4M16 8l4 4-4 4M13.500 5l-3 14",
  "mobile-app": "M7 3h10v18H7zM11 18h2",
  website: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9s1-6.500 3.500-9z",
  courses: "M3 9l9-4 9 4-9 4zM7 11v5c3 2.500 7 2.500 10 0v-5M21 9v5",
  membership: "M3 6h18v12H3zM3 10h18M7 14.500h4M16 14.500h1.500",
  discord: "M8 5c-2 .5-3.500 1.300-3.500 1.300C3 9.500 2.500 13 2.800 17c1.700 1.300 3.700 2 3.700 2l1.300-2.200M16 5c2 .5 3.500 1.300 3.500 1.300 1.500 3.200 2 6.700 1.700 10.700-1.700 1.300-3.700 2-3.700 2l-1.300-2.200M7 16.500c3 1.300 7 1.300 10 0M8 5l.8 1.500c2.100-.4 4.300-.4 6.400 0L16 5M9 12.500h.01M15 12.500h.01",
  gaming: "M7 8h10a4 4 0 0 1 4 4v2.500a3 3 0 0 1-5.500 1.500h-7A3 3 0 0 1 3 14.500V12a4 4 0 0 1 4-4zM8 10.500v3M6.500 12h3M15.500 11h.01M17.500 13h.01",
  creator: "M4 7h11v10H4zM15 11l5-3v8l-5-3",
  influencer: "M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z",
  "online-community": "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19a5.500 5.500 0 0 1 11 0M16 5.500a3 3 0 0 1 0 5M17.500 14a5.500 5.500 0 0 1 3 5",
  "personal-brand": "M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6",
  custom: "M12 5v14M5 12h14",
};

export function StudioGlyph({ name, size = 24 }: { name: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] ?? PATHS.custom} />
    </svg>
  );
}
