'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Plus, RefreshCw } from 'lucide-react';
import {
  formatPrix,
  LIBELLES_STATUTS_DEMANDE,
  LIBELLES_TYPES_DEMANDE,
} from '@/lib/constants';

type TypeDemande = keyof typeof LIBELLES_TYPES_DEMANDE;
type StatutDemande = keyof typeof LIBELLES_STATUTS_DEMANDE;
type Prix = string | number;

type Commande = {
  id: string;
  reference: string;
  status: string;
  user: { nom: string; email: string };
};

type Facture = {
  id: string;
  reference: string;
  status: string;
  amount: Prix;
  order: { reference: string };
};

type Demande = {
  id: string;
  type: TypeDemande;
  nom: string;
  email: string;
  message: string;
  statut: StatutDemande;
  createdAt: string;
  order: (Commande & { total: Prix }) | null;
  invoice: (Omit<Facture, 'order'>) | null;
};

const FORM_VIDE = {
  type: 'CONTACT' as TypeDemande,
  nom: '',
  email: '',
  message: '',
  orderId: '',
  invoiceId: '',
  statut: 'NOUVELLE' as StatutDemande,
};

const CHAMP = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500';

export default function RelancesAdmin() {
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [factures, setFactures] = useState<Facture[]>([]);
  const [form, setForm] = useState(FORM_VIDE);
  const [recherche, setRecherche] = useState('');
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [statutEnCours, setStatutEnCours] = useState<string | null>(null);
  const [erreur, setErreur] = useState('');
  const [succes, setSucces] = useState('');

  const charger = useCallback(async () => {
    setErreur('');
    try {
      const res = await fetch('/api/admin/relances', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.erreur ?? 'Impossible de charger les demandes.');
      setDemandes(data.demandes ?? []);
      setCommandes(data.commandes ?? []);
      setFactures(data.factures ?? []);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Impossible de charger les demandes.');
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    void charger();
  }, [charger]);

  function modifier(champ: keyof typeof form, valeur: string) {
    setForm((actuel) => ({ ...actuel, [champ]: valeur }));
  }

  async function creerDemande(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur('');
    setSucces('');
    try {
      const res = await fetch('/api/admin/relances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.erreur ?? 'Création impossible.');
      setSucces('Demande test créée.');
      setForm(FORM_VIDE);
      await charger();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Création impossible.');
    } finally {
      setEnvoi(false);
    }
  }

  async function changerStatut(id: string, statut: StatutDemande) {
    setStatutEnCours(id);
    setErreur('');
    setSucces('');
    try {
      const res = await fetch('/api/admin/relances', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, statut }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.erreur ?? 'Statut non mis à jour.');
      setSucces('Statut mis à jour.');
      await charger();
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Statut non mis à jour.');
    } finally {
      setStatutEnCours(null);
    }
  }

  const demandesVisibles = demandes.filter((demande) => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return true;
    return [demande.id, demande.nom, demande.email, demande.message, demande.order?.reference, demande.invoice?.reference]
      .some((valeur) => valeur?.toLowerCase().includes(terme));
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link href="/admin" className="text-sm text-brand-600 hover:underline">← Administration</Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">Demandes & relances</h1>
          <p className="text-sm text-slate-500">Créez des demandes test et consultez leurs données.</p>
        </div>
        <button onClick={() => void charger()} className="inline-flex items-center gap-2 border rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <RefreshCw className="w-4 h-4" /> Actualiser
        </button>
      </div>

      {erreur && <p className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-xl p-3 mb-4 text-sm"><AlertCircle className="w-4 h-4" />{erreur}</p>}
      {succes && <p className="bg-green-50 text-green-700 border border-green-200 rounded-xl p-3 mb-4 text-sm">{succes}</p>}

      <section className="bg-white rounded-2xl border p-5 mb-8">
        <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2"><Plus className="w-5 h-5 text-brand-600" /> Créer une demande test</h2>
        <form onSubmit={creerDemande} className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="admin-type" className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <select id="admin-type" value={form.type} onChange={(e) => modifier('type', e.target.value)} className={CHAMP}>
                {Object.entries(LIBELLES_TYPES_DEMANDE).map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="admin-nom" className="block text-sm font-medium text-slate-700 mb-1">Nom</label>
              <input id="admin-nom" required maxLength={120} value={form.nom} onChange={(e) => modifier('nom', e.target.value)} className={CHAMP} />
            </div>
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
              <input id="admin-email" type="email" required maxLength={254} value={form.email} onChange={(e) => modifier('email', e.target.value)} className={CHAMP} />
            </div>
          </div>
          <div>
            <label htmlFor="admin-message" className="block text-sm font-medium text-slate-700 mb-1">Message</label>
            <textarea id="admin-message" required maxLength={5000} rows={3} value={form.message} onChange={(e) => modifier('message', e.target.value)} className={CHAMP} />
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="admin-commande" className="block text-sm font-medium text-slate-700 mb-1">Commande {form.type === 'FACTURE' ? '(ou facture requis)' : '(optionnel)'}</label>
              <select id="admin-commande" value={form.orderId} onChange={(e) => modifier('orderId', e.target.value)} className={CHAMP}>
                <option value="">Aucune</option>
                {commandes.map((commande) => <option key={commande.id} value={commande.id}>{commande.reference} — {commande.user.nom}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="admin-facture" className="block text-sm font-medium text-slate-700 mb-1">Facture {form.type === 'FACTURE' ? '(ou commande requis)' : '(optionnel)'}</label>
              <select id="admin-facture" value={form.invoiceId} onChange={(e) => modifier('invoiceId', e.target.value)} className={CHAMP}>
                <option value="">Aucune</option>
                {factures.map((facture) => <option key={facture.id} value={facture.id}>{facture.reference} — {facture.order.reference}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="admin-statut" className="block text-sm font-medium text-slate-700 mb-1">Statut initial</label>
              <select id="admin-statut" value={form.statut} onChange={(e) => modifier('statut', e.target.value)} className={CHAMP}>
                {Object.entries(LIBELLES_STATUTS_DEMANDE).map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={envoi} className="bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl text-sm">
            {envoi ? 'Création…' : 'Créer la demande test'}
          </button>
        </form>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-slate-900">Demandes enregistrées ({demandesVisibles.length})</h2>
          <input
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher une demande…"
            className="w-full sm:w-80 rounded-xl border border-slate-300 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {chargement ? <p className="text-slate-500">Chargement…</p> : demandesVisibles.length === 0 ? (
          <p className="text-slate-500 bg-white border rounded-2xl p-5">Aucune demande trouvée.</p>
        ) : (
          <div className="space-y-4">
            {demandesVisibles.map((demande) => (
              <article key={demande.id} className="bg-white rounded-2xl border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-brand-600">{LIBELLES_TYPES_DEMANDE[demande.type]}</p>
                    <h3 className="font-bold text-slate-900 mt-1">{demande.nom} <span className="font-normal text-slate-500">— {demande.email}</span></h3>
                    <p className="text-xs text-slate-400 mt-1">{new Date(demande.createdAt).toLocaleString('fr-FR')} · {demande.id}</p>
                  </div>
                  <select
                    aria-label={`Statut de la demande ${demande.id}`}
                    value={demande.statut}
                    disabled={statutEnCours === demande.id}
                    onChange={(e) => void changerStatut(demande.id, e.target.value as StatutDemande)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                  >
                    {Object.entries(LIBELLES_STATUTS_DEMANDE).map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
                  </select>
                </div>
                <p className="text-sm text-slate-700 mt-4 whitespace-pre-wrap">{demande.message}</p>
                {(demande.order || demande.invoice) && (
                  <div className="grid md:grid-cols-2 gap-3 mt-4 text-xs">
                    {demande.order && (
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="font-semibold text-slate-700">Commande {demande.order.reference}</p>
                        <p className="text-slate-500 mt-1">{demande.order.user.nom} · {demande.order.user.email}</p>
                        <p className="text-slate-500">Statut : {demande.order.status} · Total : {formatPrix(demande.order.total)}</p>
                      </div>
                    )}
                    {demande.invoice && (
                      <div className="bg-slate-50 rounded-xl p-3">
                        <p className="font-semibold text-slate-700">Facture {demande.invoice.reference}</p>
                        <p className="text-slate-500 mt-1">Statut : {demande.invoice.status} · Montant : {formatPrix(demande.invoice.amount)}</p>
                      </div>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
