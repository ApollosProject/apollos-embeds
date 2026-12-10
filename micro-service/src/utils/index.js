// Hosts on the apex domain (apollos.church, www.apollos.church) name no
// church. Sending "www" as x-church makes the API fail every request, which
// left a blank page (APO-20377), so treat them as having no church slug.
const NON_CHURCH_SUBDOMAINS = ['', 'www'];

export const getChurchSlug = (host) => {
  let subdomain =
    process.env.NODE_ENV === 'production'
      ? (host || '').split('.').slice(0, -2).join('.')
      : process.env.NEXT_PUBLIC_CHURCH_SLUG;

  if (process.env.NODE_ENV !== 'production' && !subdomain) {
    subdomain = 'apollos-demo';
  }
  if (NON_CHURCH_SUBDOMAINS.includes(subdomain)) return null;
  return subdomain.replace(/-/g, '_');
};
