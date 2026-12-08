import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStayDate, nightsBetween, rangesOverlap, canTransition, nextTimestamps, isOccupying } from '../lib/booking-policy.ts';

test('strict hotel calendar dates, including leap days',()=>{
 assert.equal(parseStayDate("2026-02-29"),null);
 assert.equal(parseStayDate("2024-02-29").toISOString(),"2024-02-29T00:00:00.000Z");
 assert.equal(parseStayDate("2026-12-18T12:00:00Z"),null);
});
test('checkout is exclusive and cross-DST count stays exact',()=>{
 const d=parseStayDate;
 assert.equal(nightsBetween(d("2027-03-27"),d("2027-03-30")),3);
 assert.equal(rangesOverlap(d("2026-12-20"),d("2026-12-23"),d("2026-12-23"),d("2026-12-25")),false);
 assert.equal(rangesOverlap(d("2026-12-20"),d("2026-12-23"),d("2026-12-22"),d("2026-12-25")),true);
});
test('terminal statuses and occupancy are distinct',()=>{
 assert(canTransition("PENDING","CONFIRMED"));
 assert(canTransition("CANCELLED","PENDING"));
 assert(!canTransition("COMPLETED","CONFIRMED"));
 assert(!canTransition("PENDING","NO_SHOW"));
 assert(canTransition("COMPLETED","COMPLETED"));
 assert(!isOccupying("NO_SHOW")); assert(isOccupying("CONFIRMED"));
});
test('saving notes preserves decision timestamps',()=>{
 const a=new Date("2026-12-08"),b=new Date("2026-12-09");
 assert.deepEqual(nextTimestamps({status:"CONFIRMED",confirmedAt:a,cancelledAt:null},"CONFIRMED",b),{confirmedAt:a,cancelledAt:null});
 assert.deepEqual(nextTimestamps({status:"CONFIRMED",confirmedAt:a,cancelledAt:null},"CANCELLED",b),{confirmedAt:a,cancelledAt:b});
});
