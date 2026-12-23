/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { formats: ["image/avif", "image/webp"], deviceSizes: [480, 768, 1080, 1440] },
  poweredByHeader: false,
};
export default nextConfig;
