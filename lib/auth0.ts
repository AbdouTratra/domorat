export type ConfigurationAuth0 = {
  domain: string;
  clientId: string;
  clientSecret: string;
  appUrl: string;
};

export function configurationAuth0(): ConfigurationAuth0 | null {
  const domain = process.env.AUTH0_DOMAIN?.trim()
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
  const clientId = process.env.AUTH0_CLIENT_ID?.trim();
  const clientSecret = process.env.AUTH0_CLIENT_SECRET?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, '');
  if (!domain || !clientId || !clientSecret || !appUrl) return null;
  return { domain, clientId, clientSecret, appUrl };
}

export function urlCallback(configuration: ConfigurationAuth0) {
  return `${configuration.appUrl}/api/auth/auth0/callback`;
}
