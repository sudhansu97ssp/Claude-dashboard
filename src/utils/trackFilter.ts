import type { PrepSuite, TrackId, TrackScope } from '../types/certification';

export const SUITE_TRACKS: Record<PrepSuite, TrackId[]> = {
  CLAUDE: ['CCAR-F', 'CCAR-P'],
  JFS: ['JFS-CORE', 'JFS-ARCH'],
};

export const isJfsTrack = (trackId: TrackId): boolean =>
  trackId === 'JFS-CORE' || trackId === 'JFS-ARCH';

export const getSuiteForTrack = (trackId: TrackId): PrepSuite =>
  isJfsTrack(trackId) ? 'JFS' : 'CLAUDE';

export const matchesTrack = (scope: TrackScope, activeTrack: TrackId): boolean => {
  if (scope === 'ALL') return true;
  if (scope === 'BOTH') return !isJfsTrack(activeTrack);
  if (scope === 'JFS_BOTH') return isJfsTrack(activeTrack);
  return scope === activeTrack;
};

export const matchesSuite = (scope: TrackScope, activeTrack: TrackId): boolean => {
  if (scope === 'ALL') return true;
  if (isJfsTrack(activeTrack)) {
    return scope === 'JFS-CORE' || scope === 'JFS-ARCH' || scope === 'JFS_BOTH';
  }
  return scope === 'CCAR-F' || scope === 'CCAR-P' || scope === 'BOTH';
};
