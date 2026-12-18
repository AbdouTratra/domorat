// Panier d'achat — store Zustand persisté dans le localStorage
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { remisePourArticlesDistincts, remisePalierPrixPct } from '@/lib/constants';

export interface PanierItem {
  id: string;          // id du produit
  slug: string;
  nom: string;
  prix: number;
  image: string | null;
  quantity: number;
}

interface PanierState {
  items: PanierItem[];
  ouvert: boolean; // panneau latéral (slide-over)
  ajouter: (item: Omit<PanierItem, 'quantity'>, quantity?: number) => void;
  retirer: (id: string) => void;
  changerQuantite: (id: string, quantity: number) => void;
  vider: () => void;
  setOuvert: (ouvert: boolean) => void;
  total: () => number;
  nbArticles: () => number;
  // --- Réductions volume (calculées sur les articles DIFFÉRENTS) ---
  nbArticlesDistincts: () => number;
  sousTotal: () => number;
  remisePct: () => number;
  montantRemise: () => number;
  totalApresRemise: () => number;
  // --- Réduction par montant (−5 % dès 200 €, −20 % dès 999 €, livraison incluse) ---
  remisePalierPrixPct: () => number;
  montantRemisePalierPrix: () => number;
  // --- Total final après toutes les réductions ---
  totalFinal: () => number;
}

export const usePanier = create<PanierState>()(
  persist(
    (set, get) => ({
      items: [],
      ouvert: false,
      ajouter: (item, quantity = 1) =>
        set((state) => {
          const existant = state.items.find((i) => i.id === item.id);
          if (existant) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity }] };
        }),
      retirer: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      changerQuantite: (id, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.id !== id)
              : state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        })),
      vider: () => set({ items: [] }),
      setOuvert: (ouvert) => set({ ouvert }),
      total: () => get().items.reduce((t, i) => t + i.prix * i.quantity, 0),
      nbArticles: () => get().items.reduce((t, i) => t + i.quantity, 0),
      nbArticlesDistincts: () => get().items.length,
      sousTotal: () => get().total(),
      remisePct: () => remisePourArticlesDistincts(get().nbArticlesDistincts()),
      montantRemise: () => (get().sousTotal() * get().remisePct()) / 100,
      totalApresRemise: () => get().sousTotal() - get().montantRemise(),
      remisePalierPrixPct: () => remisePalierPrixPct(get().totalApresRemise()),
      montantRemisePalierPrix: () => (get().totalApresRemise() * get().remisePalierPrixPct()) / 100,
      totalFinal: () => get().totalApresRemise() - get().montantRemisePalierPrix(),
    }),
    { name: 'domorat-panier' }
  )
);
