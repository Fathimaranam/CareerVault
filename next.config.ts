import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages are pre-built as static HTML where possible, and parts that need
  // fresh data are filled in on request. These two options go together.
  cacheComponents: true,
  partialPrefetching: true,

  // There is no landing or login page yet, so "/" goes to the dashboard.
  // Temporary (not permanent), so browsers do not remember it forever.
  async redirects() {
    return [{ source: "/", destination: "/dashboard", permanent: false }];
  },

  // Lets Turbopack (the Next.js bundler) process Tailwind CSS.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Stop `next dev` from generating an AGENTS.md file. CLAUDE.md is this
  // project's only instruction file. Use `npm audit` for security checks.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
