import Link from 'next/link';
import { forwardRef, type AnchorHTMLAttributes } from 'react';
import { PORTAL } from '@/lib/portal';
import { portalOfPath, portalUrl } from '@/lib/portals';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string };

/**
 * A link that works across the IsanoMed portals (section 2.2). Pages of this portal, and pages every
 * portal has, use Next.js navigation; a page that belongs to another portal gets a full link to that
 * portal, so the browser does not try to prefetch it from here.
 */
export const PortalLink = forwardRef<HTMLAnchorElement, Props>(function PortalLink({ href, ...rest }, ref) {
  const owner = href.startsWith('/') ? portalOfPath(href) : null;
  if (owner && owner !== PORTAL) return <a ref={ref} href={portalUrl(owner, href)} {...rest} />;
  return <Link ref={ref} href={href} {...rest} />;
});
