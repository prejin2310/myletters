/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  // The floating Next.js dev-tools badge overlaps the mobile editor toolbar.
  // It is useful in framework demos, but not in this product's editing UI.
  devIndicators: false,
  experimental: {
    reactCompiler: true
  }
};

export default nextConfig;
