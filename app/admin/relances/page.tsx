import { redirect } from 'next/navigation';
import RelancesAdmin from '@/components/admin/RelancesAdmin';
import { utilisateurCourant } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function PageRelancesAdmin() {
  const user = await utilisateurCourant();
  if (!user) redirect('/connexion?suivant=/admin/relances');
  if (user.role !== 'ADMIN') redirect('/compte');

  return <RelancesAdmin />;
}
