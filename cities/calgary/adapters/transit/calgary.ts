import { defineAdapter } from '../../../../server/src/core/adapter.ts';
import { inBounds, type Entity } from '../../../../shared/model.ts';
import { vehiclePositions } from '../../../../server/src/adapters/transit/_gtfs.ts';

/**
 * Calgary Transit GTFS-Realtime vehicle positions.
 *
 * Replaces the generic engine gtfs-rt adapter because Calgary Transit's feed
 * publishes accurate header timestamps (`d.t`) while emitting bogus per-vehicle
 * timestamps (e.g. 608287488 s), which the generic adapter drops as stale.
 */
const VEHICLES_URL = 'https://data.calgary.ca/download/am7c-qe3u/application%2Foctet-stream';

export default defineAdapter({
  id: 'transit-calgary',
  intervalMs: 15e3,
  staleAfterMs: 120e3,
  async poll(ctx) {
    const d = vehiclePositions(await ctx.buffer(VEHICLES_URL, { timeoutMs: 12e3 }));
    const now = Date.now();
    const headerT = d.t && Math.abs(now - d.t) <= 10 * 60e3 ? d.t : undefined;
    if (!headerT) throw new Error('Calgary Transit GTFS-RT header timestamp is missing or stale');

    const out: Entity[] = [];
    for (const v of d.vehicles) {
      if (!v.id || !inBounds(v.lat, v.lon, 0.05)) continue;
      // Fall back to the live feed header timestamp when a vehicle omits or corrupts its own timestamp.
      const t = v.t && Math.abs(now - v.t) <= 10 * 60e3 ? v.t : headerT;
      const route = v.route || undefined;
      out.push({
        id: `transit-calgary:${v.id}`,
        kind: 'bus',
        source: 'transit-calgary',
        basis: 'observed',
        label: route ?? `Vehicle ${v.label ?? v.id}`,
        lat: v.lat,
        lon: v.lon,
        heading: v.bearing,
        speed: v.speed,
        t,
        expires: now + 90e3,
        props: {
          route,
          agency: 'Calgary Transit',
          vehicle: v.label ?? v.id,
          trip: v.trip,
        },
      });
    }

    ctx.setEntities(out);
  },
});
