'use client';
import { useState } from 'react';
import { bookingStatuses } from '@/lib/booking-policy';
import BookingList from './BookingList';
import type { BookingData, BookingStatusFilter } from './BookingList';
import { bookingLabel } from './booking-display';

export default function ReservationsWorkspace({demo}:{demo?:BookingData}){
    const [status,setStatus]=useState<BookingStatusFilter>('ALL');
    const [query,setQuery]=useState('');
    return <section className="ops-workspace">
        <header className="ops-head"><div><p className="ops-kicker">Hostel operations</p><h1>Reservations</h1><p>Find a booking, check stay dates, or update its status.</p></div></header>
        <div className="ops-filters">
            <label className="ops-field">Search bookings<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Guest, room or reference"/></label>
            <label className="ops-field">Status<select value={status} onChange={e=>setStatus(e.target.value as BookingStatusFilter)}>
                <option value="ALL">All statuses</option>{bookingStatuses.map(s=><option key={s} value={s}>{bookingLabel(s)}</option>)}
            </select></label>
        </div>
        <BookingList statusFilter={status} query={query} demo={demo}/>
    </section>;
}
