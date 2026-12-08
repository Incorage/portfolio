import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const basePath = process.env.PORTFOLIO_BASE_PATH ?? "";

export default function nextConfig(phase: string): NextConfig {
  return {
    output: "export",
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    basePath,
    env: { NEXT_PUBLIC_PORTFOLIO_BASE_PATH: basePath }
  };
}
