// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://192.168.2.64:5000/api/:path*",
      },
    ];
  },
};

module.exports = nextConfig;
