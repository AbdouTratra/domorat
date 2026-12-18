// API du back-office next-admin (/api/admin/...) — protégée par le rôle ADMIN.
import { createHandler } from '@premieroctet/next-admin/appHandler';
import { prisma } from '@/lib/prisma';
import { utilisateurCourant } from '@/lib/auth';
import { options } from '@/app/admin/options';

const handler = createHandler({ apiBasePath: '/api/admin', prisma, options });

async function gere(req: Request, ctx: { params: { nextadmin?: string[] } }) {
  const user = await utilisateurCourant();
  if (!user || user.role !== 'ADMIN') {
    return new Response(JSON.stringify({ erreur: 'Non autorisé.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  // Next 14 fournit params en objet simple ; le handler attend une Promise (Next 15)
  return handler.run(req, { params: Promise.resolve({ nextadmin: ctx.params?.nextadmin ?? [] }) });
}

export { gere as GET, gere as POST, gere as PUT, gere as DELETE, gere as PATCH };
