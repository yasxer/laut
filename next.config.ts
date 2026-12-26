import type { NextConfig } from "next";

// Plain static files in out/: they run on any free host, with no server to pay for.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
