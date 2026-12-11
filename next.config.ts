import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  outputFileTracingIncludes: {
    "/api/backoffice/periods/setup": ["./supabase/setup-all.sql"],
    "/api/backoffice/delivery/setup": ["./supabase/member-delivery-access.sql"],
    "/api/backoffice/zakat-import/setup": ["./supabase/zakat-recipient-import.sql", "./supabase/qurban-management.sql"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
