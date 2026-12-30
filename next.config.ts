import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  async redirects() {
    return [
      { source: "/technology", destination: "/services/ai-business-solutions", permanent: true },
      { source: "/business-solutions", destination: "/services/ai-business-solutions", permanent: true },
      { source: "/about", destination: "/team", permanent: true },
      // Reviews are not shown for now, so this is temporary.
      { source: "/reviews", destination: "/", permanent: false },
      { source: "/partners", destination: "/careers", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
