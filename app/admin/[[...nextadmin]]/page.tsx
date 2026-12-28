// Back-office /admin — généré depuis le schéma Prisma par next-admin.
// Accès réservé au rôle ADMIN (le reste du site n'y a pas accès).
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { NextAdmin } from '@premieroctet/next-admin';
import { getNextAdminProps } from '@premieroctet/next-admin/appRouter';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { options } from '../options';

type Props = {
  params: Promise<{ nextadmin?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PageAdmin({ params, searchParams }: Props) {
  const user = await utilisateurCourant();
  if (!user || user.role !== 'ADMIN') redirect('/connexion?suivant=/admin');

  const [{ nextadmin }, resolvedSearchParams] = await Promise.all([params, searchParams]);

  const adminProps = await getNextAdminProps({
    params: nextadmin ?? [],
    searchParams: resolvedSearchParams,
    basePath: '/admin',
    apiBasePath: '/api/admin',
    prisma,
    options,
    locale: 'fr',
  });

  return (
    <>
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <Link href="/admin/relances" className="text-sm font-semibold text-brand-600 hover:underline">
            Gérer les demandes et relances →
          </Link>
        </div>
      </div>
      <NextAdmin {...adminProps} />
    </>
  );
}
