// Page de connexion / inscription
import { redirect } from 'next/navigation';
import { utilisateurCourant } from '@/lib/auth';
import { configurationAuth0 } from '@/lib/auth0';
import FormulaireAuth from '@/components/ui/FormulaireAuth';
import { destinationAutorise, destinationConnexion } from '@/lib/redirections';

export const dynamic = 'force-dynamic';

export default async function Connexion({
  searchParams,
}: {
  searchParams: { suivant?: string; erreur?: string };
}) {
  const destination = destinationConnexion(searchParams.suivant);
  const user = await utilisateurCourant();
  if (user) redirect(destinationAutorise(destination, user.role));

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      {searchParams.erreur === 'auth0' && (
        <p className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg">
          La connexion Auth0 a échoué. Vérifiez la configuration puis réessayez.
        </p>
      )}
      <FormulaireAuth suivant={destination} auth0={configurationAuth0() !== null} />
    </div>
  );
}
