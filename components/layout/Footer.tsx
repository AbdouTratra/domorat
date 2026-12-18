import Link from 'next/link';
import { Wrench } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8 text-sm">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
              <Wrench className="w-4 h-4" />
            </div>
            <span className="text-white font-bold">Domorat</span>
          </div>
          <p>Tout pour la maison et le bricolage, livré chez vous ou conservé en entrepôt.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Aide</h4>
          <ul className="space-y-1.5">
            <li><Link href="/compte/commandes" className="hover:text-white">Suivi de commande</Link></li>
            <li><Link href="/compte/retours" className="hover:text-white">Retours &amp; remboursements</Link></li>
            <li><Link href="/compte/factures" className="hover:text-white">Mes factures</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-2">Paiement</h4>
          <p>Stripe (carte bancaire, Apple Pay, Google Pay), PayPal, ou virement bancaire après facture — sans délai imposé, expédition dès réception des fonds.</p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs">
        © {new Date().getFullYear()} Domorat — Tous droits réservés.
      </div>
    </footer>
  );
}
