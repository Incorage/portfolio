import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const isGithubPages = process.env.GITHUB_ACTIONS === "true";
const basePath = isGithubPages ? "/portfolio" : "";

export default function nextConfig(phase: string): NextConfig {
  return {
    output: "export",
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    basePath,
    assetPrefix: basePath,
    env: { NEXT_PUBLIC_PORTFOLIO_BASE_PATH: basePath }
  };
}
