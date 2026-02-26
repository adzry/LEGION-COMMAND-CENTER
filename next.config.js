/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/kg/:path*',
        destination: `${process.env.KG_URL || 'http://localhost:8100'}/:path*`,
      },
    ];
  },
};
module.exports = nextConfig;
