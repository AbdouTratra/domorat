// Page contact : coordonnées et formulaire de demande test enregistré en base
import { Mail, Phone, MapPin, Clock } from 'lucide-react';
import FormulaireDemande from '@/components/ui/FormulaireDemande';

export const metadata = {
  title: 'Contact — Domorat',
  description: 'Contactez le service client Domorat : e-mail, téléphone et adresse postale.',
};

export default function PageContact() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Nous contacter</h1>
      <p className="text-slate-500 mb-8">
        Notre service client vous répond du lundi au vendredi, de 9h à 17h.
      </p>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Mail className="w-5 h-5 text-brand-600" /> E-mail</h2>
          <p className="text-sm text-slate-600 mb-2">Pour toute question sur une commande, un retour ou une facture :</p>
          <a href="mailto:contact@domorat.com" className="text-brand-600 font-semibold underline">contact@domorat.com</a>
          <p className="text-xs text-slate-500 mt-2">Réponse sous 24 h ouvrées.</p>
        </div>
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Phone className="w-5 h-5 text-brand-600" /> Téléphone</h2>
          <p className="text-sm text-slate-600 mb-2">Du lundi au vendredi :</p>
          <a href="tel:+33757754048" className="text-brand-600 font-semibold underline">+33 7 57 75 40 48</a>
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 9h – 17h</p>
        </div>
        <div className="bg-white rounded-2xl border p-6 md:col-span-2">
          <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-brand-600" /> Adresse postale</h2>
          <p className="text-sm text-slate-600">
            DOMORAT SAS<br />
            Service client<br />
            Paris, France
          </p>
          <p className="text-xs text-slate-500 mt-3">
            Questions fréquentes : consultez notre <a href="/faq" className="text-brand-600 underline">FAQ</a> —
            livraison : <a href="/livraison" className="text-brand-600 underline">zones et délais</a> —
            retours : <a href="/retours" className="text-brand-600 underline">politique de retours</a>.
          </p>
        </div>
      </div>

      <FormulaireDemande />
    </div>
  );
}
