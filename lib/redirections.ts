export type RoleSession = 'CLIENT' | 'ADMIN';

export function destinationConnexion(suivant?: string): string {
  if (!suivant || !suivant.startsWith('/') || suivant.startsWith('//')) return '/compte';
  if (suivant === '/connexion' || suivant.startsWith('/connexion?')) return '/compte';
  return suivant;
}

export function destinationAutorise(destination: string, role?: RoleSession): string {
  const zoneAdmin = destination === '/admin' || destination.startsWith('/admin/');
  return zoneAdmin && role !== 'ADMIN' ? '/compte' : destination;
}
