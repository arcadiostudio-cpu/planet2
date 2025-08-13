/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // ← ESTA LINHA ESTAVA FALTANDO!
  trailingSlash: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true
  },
  experimental: {
    esmExternals: 'loose'
  }
}

export default nextConfig
