import { defineAdapter, plain } from '../../../../server/src/core/adapter.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';

interface CalgaryCameraRow {
  camera_url?: { url?: string; description?: string };
  camera_location?: string;
  quadrant?: string;
  point?: { type?: string; coordinates?: [number, number] };
}

const ENDPOINT = 'https://data.calgary.ca/resource/k7p9-kppz.json?$limit=1000';
const DATASET_URL = 'https://data.calgary.ca/Transportation-Transit/Traffic-Cameras/k7p9-kppz';

function upgradeHttps(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  const upgraded = trimmed.replace(/^http:\/\/trafficcam\.calgary\.ca\//i, 'https://trafficcam.calgary.ca/');
  try {
    const u = new URL(upgraded);
    return u.protocol === 'https:' ? u.href : undefined;
  } catch {
    return undefined;
  }
}

function cameraId(image: string, fallback: string): string {
  const m = /\/([^/?#]+?)(?:\.[a-z0-9]+)?(?:[?#]|$)/i.exec(image);
  return (m?.[1] || fallback).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
}

export default defineAdapter({
  id: 'calgary-cameras',
  intervalMs: 10 * 60e3,
  staleAfterMs: 60 * 60e3,
  async poll(ctx) {
    const rows = await ctx.json<CalgaryCameraRow[]>(ENDPOINT);
    if (!Array.isArray(rows) || !rows.length) throw new Error('Open Calgary traffic cameras returned no rows');

    const t = Date.now();
    const out: Entity[] = [];
    for (const row of rows) {
      const coords = row.point?.coordinates;
      if (!coords || coords.length < 2) continue;
      const [lon, lat] = coords;
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || !inBounds(lat, lon)) continue;

      const image = upgradeHttps(row.camera_url?.url);
      if (!image) continue;

      const loc = plain(row.camera_location || row.camera_url?.description || 'Traffic camera', 120);
      const quad = row.quadrant ? plain(row.quadrant, 20) : undefined;
      out.push({
        id: `calgary-cameras:${cameraId(image, loc)}`,
        kind: 'camera',
        source: 'calgary-cameras',
        basis: 'observed',
        label: loc,
        lat,
        lon,
        t,
        expires: t + 45 * 60e3,
        props: {
          image,
          ...(quad ? { status: quad } : {}),
          attribution: 'City of Calgary',
          url: DATASET_URL,
        },
      });
    }

    if (!out.length) throw new Error('Open Calgary traffic cameras produced no in-bounds cameras');
    ctx.setEntities(out);
  },
});
