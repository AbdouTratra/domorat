// Page de connexion / inscription
import { redirect } from 'next/navigation';
import { utilisateurCourant } from '@/lib/auth';
import FormulaireAuth from '@/components/ui/FormulaireAuth';

export const dynamic = 'force-dynamic';

export default async function Connexion({
  searchParams,
}: {
  searchParams: { suivant?: string };
}) {
  // Déjà connecté : redirection vers la page demandée ou l'espace client
  if (await utilisateurCourant()) redirect(searchParams.suivant ?? '/compte');

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <FormulaireAuth suivant={searchParams.suivant ?? '/compte'} />
    </div>
  );
}
