import type { BookingStatus } from '@/lib/booking-policy';
export const statusLabels:Record<BookingStatus,string>={PENDING:'Pending',CONFIRMED:'Confirmed',CANCELLED:'Cancelled',COMPLETED:'Completed',NO_SHOW:'No show'};
const fmt=new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR'});
export const adminDate=(v:string|Date)=>fmt.format(new Date(v));
export const eur=(v:number)=>money.format(v);
export const bookingLabel=(status:string)=>statusLabels[status as BookingStatus]??status;
