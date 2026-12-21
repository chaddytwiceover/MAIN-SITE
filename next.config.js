/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  trailingSlash: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/guestbook/:path*', destination: '/', permanent: true },
      { source: '/whatever/:path*', destination: '/', permanent: true },
    ]
  },
  turbopack: {
    root: __dirname,
  },
}

module.exports = nextConfig
