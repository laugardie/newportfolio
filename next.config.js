/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // The icon pack lives on Cloudflare Pages
  async redirects() {
    return [
      {
        source: "/jelly-icons",
        destination: "https://jelly-icons.laugardie.com",
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
