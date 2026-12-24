import { fileURLToPath } from 'node:url';

const demo = process.env.PRODUCTHUB_LOCAL_DEMO === '1' && !process.env.VERCEL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
  devIndicators: false,
  reactStrictMode: true,
  ...(demo && { distDir: '.next-producthub-demo' })
};

export default nextConfig;
