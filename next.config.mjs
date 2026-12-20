/** @type {import('next').NextConfig} */
const nextConfig = {
  // Requis par l'adaptateur OpenNext (déploiement Cloudflare Workers)
  output: 'standalone',
  // Inclut le moteur WASM de Prisma (queryCompiler) dans le bundle des fonctions
  // serverless (Vercel) : le file tracing de Next.js ne le copie pas par défaut.
  experimental: {
    outputFileTracingIncludes: {
      '/**': ['./node_modules/.prisma/client/*.wasm'],
    },
  },
  // Autorise les images distantes (CDN produits, Unsplash pour la démo)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
};

export default nextConfig;
