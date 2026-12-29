/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // The icon pack is a static page: public/jelly-icons/index.html
  async rewrites() {
    return [
      { source: "/jelly-icons", destination: "/jelly-icons/index.html" },
    ];
  },
};

module.exports = nextConfig;
