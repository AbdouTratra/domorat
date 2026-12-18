/** @type {import('next').NextConfig} */
const nextConfig = {
  // Autorise les images distantes (CDN produits, Unsplash pour la démo)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
};

export default nextConfig;
