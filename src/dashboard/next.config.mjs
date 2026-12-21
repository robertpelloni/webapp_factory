import { fileURLToPath } from 'url';
import { dirname } from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the Turbopack workspace root to this dashboard so sibling
  // lockfiles (e.g. pnpm-workspace.yaml above the repo) cannot
  // mis-resolve the project directory during `next build`.
  turbopack: {
    root: dirname(fileURLToPath(import.meta.url)),
  },
};

export default nextConfig;
