import { forbidden } from 'next/navigation';

/** Stable 403 address for redirects (e.g. after a permission check fails client-side). */
export default function ForbiddenRoute() {
  forbidden();
}
