/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // The site ships zero remote images at launch; keep the optimizer off so
    // the free Vercel tier never pays image-transformation costs.
    unoptimized: true,
  },
};

export default nextConfig;
