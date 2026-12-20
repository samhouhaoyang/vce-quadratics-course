import { useCallback, useEffect, useState } from 'react';
import { StageId } from '../types/course';

export interface CourseRoute {
  stage: StageId;
  subtab?: string;
}

const STAGE_IDS: StageId[] = ['stage0', 'stage1', 'stage2', 'stage3'];

const STAGE2_ALIASES: Record<string, string> = {
  m1: 'm1-functions-features',
  m2: 'm2-factorising-nfl',
  m3: 'm3-completing-square',
  m4: 'm4-discriminant-formula',
  m5: 'm5-sketching-apps',
};

export function parseHashRoute(hash: string): CourseRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { stage: 'stage0' };
  const [rawStage, rawSub] = clean.split('/');
  const stage = STAGE_IDS.includes(rawStage as StageId) ? (rawStage as StageId) : 'stage0';
  if (!rawSub) return { stage };
  const subtab = stage === 'stage2' ? (STAGE2_ALIASES[rawSub] ?? rawSub) : rawSub;
  return { stage, subtab };
}

export function formatHashRoute(route: CourseRoute): string {
  if (!route.subtab) return `#${route.stage}`;
  if (route.stage === 'stage2') {
    const short = Object.entries(STAGE2_ALIASES).find(([, full]) => full === route.subtab)?.[0];
    return `#stage2/${short ?? route.subtab}`;
  }
  return `#${route.stage}/${route.subtab}`;
}

export function useHashRoute() {
  const [route, setRouteState] = useState<CourseRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { stage: 'stage0' }
  );

  useEffect(() => {
    const onHashChange = () => setRouteState(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setRoute = useCallback((next: CourseRoute) => {
    setRouteState(next);
    if (typeof window !== 'undefined') {
      const targetHash = formatHashRoute(next);
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }
  }, []);

  return { route, setRoute };
}
