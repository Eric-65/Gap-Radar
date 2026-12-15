/** @type {import('next').NextConfig} */
const nextConfig = {
  // ImageSlot checks /public/images at render time; ship those files with server functions.
  outputFileTracingIncludes: { '/**': ['./public/images/**/*'] },
  images: { formats: ['image/avif', 'image/webp'] },
};

export default nextConfig;
