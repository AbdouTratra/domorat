// Back-office /admin — généré depuis le schéma Prisma par next-admin.
// Accès réservé au rôle ADMIN (le reste du site n'y a pas accès).
import { redirect } from 'next/navigation';
import { NextAdmin } from '@premieroctet/next-admin';
import { getNextAdminProps } from '@premieroctet/next-admin/appRouter';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { options } from '../options';

type Props = { params: { nextadmin?: string[] }; searchParams: Record<string, string | string[] | undefined> };

export default async function PageAdmin({ params, searchParams }: Props) {
  const user = await utilisateurCourant();
  if (!user || user.role !== 'ADMIN') redirect('/connexion?suivant=/admin');

  const adminProps = await getNextAdminProps({
    params: params.nextadmin ?? [],
    searchParams,
    basePath: '/admin',
    apiBasePath: '/api/admin',
    prisma,
    options,
    locale: 'fr',
  });

  return <NextAdmin {...adminProps} />;
}
