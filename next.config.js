/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
import "./src/env.js";

import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import("next").NextConfig} */
const config = {
  // Self-contained server for the Docker image (decision A3: VPS). Harmless elsewhere.
  output: "standalone",
  // Not needed at runtime; keeps the bundle smaller.
  outputFileTracingExcludes: { "*": ["node_modules/typescript/**"] },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default withNextIntl(config);
