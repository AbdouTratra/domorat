// Page d'accueil : Hero + grille de catégories + produits populaires
import Link from 'next/link';
import Image from 'next/image';
import {
  Tv, Wrench, Sofa, BedDouble, ChefHat, Refrigerator, Wind,
  Truck, ShieldCheck, Warehouse,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { CATEGORIES, formatPrix } from '@/lib/constants';
import { jsonLdOrganisation, jsonLdSiteWeb } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

const ICONES: Record<string, React.ComponentType<{ className?: string }>> = {
  Tv, Wrench, Sofa, BedDouble, ChefHat, Refrigerator, Wind,
};

export const dynamic = 'force-dynamic';

export default async function Accueil() {
  // Produits mis en avant (les plus récents en stock)
  const produits = await prisma.product.findMany({
    where: { stock: { gt: 0 } },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  return (
    <div>
      {/* Données structurées : organisation (logo/contact) + boîte de recherche dans Google */}
      <JsonLd data={jsonLdOrganisation()} />
      <JsonLd data={jsonLdSiteWeb()} />
      {/* ---------- BANDEAU RÉDUCTION PAR MONTANT + FIDÉLITÉ ---------- */}
      <div className="bg-accent-500 text-white text-center py-2.5 px-4 text-sm font-semibold">
        🛒 −5 % dès 200 € et −20 % dès 999 € (frais de livraison inclus) · 🏅 1 badge de fidélité par
        commande = −5 % sur un futur achat
      </div>

      {/* ---------- HERO ---------- */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide mb-6">
              <Warehouse className="w-4 h-4" /> Stockage en entrepôt disponible
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-5">
              Tout pour la maison et le bricolage, <span className="text-accent-500">à votre rythme.</span>
            </h1>
            <p className="text-blue-100 text-lg mb-8">
              Électronique, outillage, literie, gros électroménager… Payez maintenant avec{' '}
              <strong>Stripe</strong> ou <strong>PayPal</strong>, ou par <strong>virement après facture</strong>.
              Réductions automatiques dès 3 articles différents : −5 %, −10 % dès 5, −15 % dès 10, −20 % dès 20.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/produits"
                className="bg-accent-500 hover:bg-accent-600 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition"
              >
                Découvrir le catalogue
              </Link>
              <Link
                href="/compte"
                className="bg-white/10 hover:bg-white/20 border border-white/30 text-white font-semibold px-8 py-3.5 rounded-xl transition"
              >
                Espace client
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- GARANTIES ---------- */}
      <section className="max-w-7xl mx-auto px-4 -mt-8">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icone: ShieldCheck, titre: 'Paiement sécurisé', texte: 'Stripe : carte, Apple Pay, 3D Secure.' },
            { icone: Truck, titre: 'Livraison rapide', texte: 'Expédition sous 48 h, suivi en temps réel.' },
            { icone: Warehouse, titre: 'Stockage en entrepôt', texte: 'Commandez maintenant, recevez quand vous voulez.' },
          ].map((g) => (
            <div key={g.titre} className="bg-white rounded-2xl shadow-sm border p-5 flex gap-4 items-start">
              <div className="w-11 h-11 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center shrink-0">
                <g.icone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">{g.titre}</h3>
                <p className="text-sm text-slate-500">{g.texte}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- GRILLE DE CATÉGORIES ---------- */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Explorez nos catégories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {CATEGORIES.map((c) => {
            const Icone = ICONES[c.icone];
            return (
              <Link
                key={c.valeur}
                href={`/produits?categorie=${c.valeur}`}
                className="group bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-center gap-3 hover:border-brand-500 hover:shadow-lg transition"
              >
                <div className="w-14 h-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
                  {Icone && <Icone className="w-7 h-7" />}
                </div>
                <span className="text-sm font-semibold text-center text-slate-700 group-hover:text-brand-700">
                  {c.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- PRODUITS POPULAIRES ---------- */}
      <section className="max-w-7xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Nouveautés &amp; best-sellers</h2>
          <Link href="/produits" className="text-brand-600 hover:text-brand-700 font-semibold text-sm">
            Tout voir →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {produits.map((p) => (
            <Link
              key={p.id}
              href={`/produits/${p.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {p.images[0] ? (
                  <Image
                    src={p.images[0]}
                    alt={p.nom}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                ) : (
                  <p className="absolute inset-0 p-4 text-xs text-slate-500 line-clamp-6">{p.description}</p>
                )}
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400 font-medium uppercase">{p.marque}</p>
                <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 mb-2">{p.nom}</h3>
                <p className="text-lg font-bold text-brand-600">{formatPrix(p.prix)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
