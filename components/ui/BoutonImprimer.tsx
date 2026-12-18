'use client';

// Bouton d'impression / enregistrement en PDF (utilisé sur les factures et bons de retour)
import { Printer } from 'lucide-react';

export default function BoutonImprimer({ label = 'Imprimer / PDF' }: { label?: string }) {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 py-2 rounded-lg text-xs transition"
    >
      <Printer className="w-3.5 h-3.5" /> {label}
    </button>
  );
}
