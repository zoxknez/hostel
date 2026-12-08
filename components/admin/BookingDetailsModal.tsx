'use client';

import { useEffect, useRef, useState } from 'react';
import { canTransition, bookingStatuses } from '@/lib/booking-policy';
import type { BookingStatus } from '@/lib/booking-policy';
import type { BookingListItem } from '@/lib/types';
import { statusLabels, adminDate, eur } from './booking-display';

export default function BookingDetailsModal({booking,onClose,onSave}:{
    booking:BookingListItem;
    onClose:()=>void;
    onSave:(id:string,status:BookingStatus,notes:string)=>Promise<void>;
}) {
    const dialog=useRef<HTMLDialogElement>(null);
    const [status,setStatus]=useState(booking.status as BookingStatus);
    const [notes,setNotes]=useState(booking.internalNotes??'');
    const [busy,setBusy]=useState(false);
    const inFlight=useRef(false);
    const [error,setError]=useState('');
    useEffect(()=>{const el=dialog.current; if(!el?.open)el?.showModal(); return ()=>{if(el?.open)el.close();};},[]);

    async function submit(event:React.FormEvent<HTMLFormElement>){
        event.preventDefault();
        if(inFlight.current)return;
        inFlight.current=true;
        setBusy(true);setError('');
        try{await onSave(booking.id,status,notes);onClose();}
        catch(error){setError(error instanceof Error?error.message:'Could not save. Try again.');}
        finally{inFlight.current=false;setBusy(false);}
    }

    return <dialog ref={dialog} className="ops-dialog" aria-labelledby="ops-booking-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}} key={booking.id}>
        <form onSubmit={submit} className="ops-dialog-content">
            <header className="ops-head"><div><p className="ops-kicker">{booking.bookingNumber}</p><h2 id="ops-booking-title">Booking details</h2></div>
                <button type="button" className="ops-button" disabled={busy} onClick={onClose} aria-label="Close booking details" autoFocus>Close</button></header>
            <dl className="ops-detail-grid">
                <div><dt>Guest</dt><dd>{booking.guestName}</dd></div>
                <div><dt>Email</dt><dd>{booking.guestEmail}</dd></div>
                <div><dt>Phone</dt><dd>{booking.guestPhone||'Not provided'}</dd></div>
                <div><dt>Room · Guests</dt><dd>{booking.room?.name??'—'} · {booking.numberOfGuests}</dd></div>
                <div><dt>Check-in · Check-out</dt><dd>{adminDate(booking.checkIn)} → {adminDate(booking.checkOut)}</dd></div>
                <div><dt>Room subtotal</dt><dd>{eur(booking.totalPrice)}</dd></div>
            </dl>
            {booking.specialRequests&&<p className="ops-notice"><strong>Guest request:</strong> {booking.specialRequests}</p>}
            <label className="ops-field">Status<select value={status} onChange={e=>setStatus(e.target.value as BookingStatus)} disabled={busy}>
                {bookingStatuses.filter(s=>canTransition(booking.status,s)).map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}
            </select></label>
            {status==='CANCELLED'&&booking.status!==status&&<p className="ops-notice">Saving cancels the request and releases the dates. Its history stays in the list.</p>}
            <label className="ops-field">Internal notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={4000} rows={3} disabled={busy}/></label>
            {error&&<p className="ops-error" role="alert">{error}</p>}
            <footer className="ops-actions"><button type="button" className="ops-button" disabled={busy} onClick={onClose}>Discard</button>
                <button className="ops-button ops-primary" disabled={busy||status===booking.status&&notes===(booking.internalNotes??'')}>{busy?'Saving…':'Save changes'}</button>
            </footer>
        </form>
    </dialog>;
}
