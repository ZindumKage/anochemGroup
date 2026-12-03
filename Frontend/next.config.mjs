/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
  // Browser calls /api/* on the Next origin; Next forwards to the backend (keeps the refresh cookie same-origin)
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${process.env.API_URL || "http://localhost:2000/api"}/:path*` }];
  },
};
export default nextConfig;
