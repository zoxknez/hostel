export const bookingStatuses = ['PENDING','CONFIRMED','CANCELLED','COMPLETED','NO_SHOW'] as const;
export type BookingStatus = typeof bookingStatuses[number];
export const occupancyStatuses = ['PENDING','CONFIRMED'];
export function isStatus(value: unknown): value is BookingStatus {
    return typeof value === 'string' && bookingStatuses.some(status => status === value);
}
export function isOccupying(status: string) { return occupancyStatuses.includes(status); }
const permitted: Record<BookingStatus, readonly BookingStatus[]> = {
    PENDING: ['CONFIRMED','CANCELLED'],
    CONFIRMED: ['COMPLETED','CANCELLED','NO_SHOW'],
    CANCELLED: ['PENDING'],
    COMPLETED: [],
    NO_SHOW: [],
};
export function canTransition(from: string, to: BookingStatus) {
    return isStatus(from) && (from === to || permitted[from].includes(to));
}
export function parseStayDate(value: unknown) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const day = new Date(value + 'T00:00:00.000Z');
    return Number.isFinite(day.getTime()) && day.toISOString().slice(0,10) === value ? day : null;
}
export function nightsBetween(start: Date, end: Date) {
    return Math.round((end.getTime()-start.getTime())/86_400_000);
}
export function rangesOverlap(a: Date,b: Date,c: Date,d: Date) {
    return a<d && b>c;
}
export function hotelToday(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    const get = (key:string) => parts.find(part=>part.type===key)?.value;
    return parseStayDate([get('year'),get('month'),get('day')].join('-'))!;
}
export function nextTimestamps(existing: {status:string;confirmedAt:Date|null;cancelledAt:Date|null},to: BookingStatus, now = new Date()) {
    if (existing.status === to) return {confirmedAt:existing.confirmedAt,cancelledAt:existing.cancelledAt};
    return {
        confirmedAt:to==='CONFIRMED'?now:existing.confirmedAt,
        cancelledAt:to==='CANCELLED'?now:to==='PENDING'?null:existing.cancelledAt,
    };
}
