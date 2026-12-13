/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'shop.pspasha.ir' },
      { protocol: 'https', hostname: 'pspasha.ir' },
      { protocol: 'https', hostname: 'www.pspasha.ir' },
    ],
  },
};

export default nextConfig;
