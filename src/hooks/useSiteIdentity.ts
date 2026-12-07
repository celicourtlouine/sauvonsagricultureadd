import { useEffect, useState } from 'react';
import {
  getCachedSiteIdentity,
  loadSiteIdentity,
  subscribeSiteIdentity,
  type SiteIdentity,
} from '@/lib/siteIdentity';

/**
 * Accroche du site partagée par tous les composants qui l'affichent.
 * Une seule requête est faite pour l'ensemble de l'application.
 */
export function useSiteIdentity(): SiteIdentity {
  const [identity, setIdentity] = useState<SiteIdentity>(() => getCachedSiteIdentity());

  useEffect(() => {
    const unsubscribe = subscribeSiteIdentity(setIdentity);
    void loadSiteIdentity();
    return unsubscribe;
  }, []);

  return identity;
}

export default useSiteIdentity;