// Page de connexion / inscription
import { redirect } from 'next/navigation';
import { utilisateurCourant } from '@/lib/auth';
import FormulaireAuth from '@/components/ui/FormulaireAuth';
import { destinationAutorise, destinationConnexion } from '@/lib/redirections';

export const dynamic = 'force-dynamic';

export default async function Connexion({
  searchParams,
}: {
  searchParams: { suivant?: string };
}) {
  const destination = destinationConnexion(searchParams.suivant);
  const user = await utilisateurCourant();
  if (user) redirect(destinationAutorise(destination, user.role));

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <FormulaireAuth suivant={destination} />
    </div>
  );
}
