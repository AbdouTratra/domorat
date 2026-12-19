/** @type {import('next').NextConfig} */
const nextConfig = {
  // Requis par l'adaptateur OpenNext (déploiement Cloudflare Workers)
  output: 'standalone',
  // Autorise les images distantes (CDN produits, Unsplash pour la démo)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
};

export default nextConfig;
