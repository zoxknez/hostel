'use client';

import { useEffect, useRef, useState } from 'react';
import type { BookingListItem } from '@/lib/types';
import type { BookingStatus } from '@/lib/booking-policy';
import BookingDetailsModal from './BookingDetailsModal';
import { adminDate, eur, bookingLabel } from './booking-display';

export type BookingStatusFilter = 'ALL'|BookingStatus;
export type BookingData = {rows:BookingListItem[];save:(id:string,status:BookingStatus,notes:string)=>Promise<void>};
type Props={limit?:number;statusFilter?:BookingStatusFilter;query?:string;demo?:BookingData};
export default function BookingList({limit,statusFilter='ALL',query='',demo}:Props){
    const [rows,setRows]=useState<BookingListItem[]|null>(null);
    const [failure,setFailure]=useState('');
    const [notice,setNotice]=useState('');
    const [retry,setRetry]=useState(0);
    const [selected,setSelected]=useState<BookingListItem|null>(null);
    const focus=useRef<HTMLButtonElement|null>(null);
    const fallback=useRef<HTMLDivElement>(null);

    useEffect(()=>{
        if(demo)return;
        const abort=new AbortController();
        void (async()=>{
            try{
                const res=await fetch('/api/bookings',{cache:'no-store',signal:abort.signal});
                if(!res.ok)throw new Error(res.status===401?'Your session expired. Sign in again.':'Could not load reservations.');
                const response=await res.json();
                if(!Array.isArray(response))throw new Error('Invalid response.');
                if(!abort.signal.aborted)setRows(response);
            }catch(e){if(!abort.signal.aborted)setFailure(e instanceof Error?e.message:'Could not load reservations.');}
        })();
        return()=>abort.abort();
    },[demo,retry]);

    const data=demo?.rows??rows;
    const search=query.trim().toLowerCase();
    const shown=(data??[]).filter(row=>(statusFilter==='ALL'||row.status===statusFilter)&&
        (!search||[row.guestName,row.bookingNumber,row.room?.name].some(x=>x?.toLowerCase().includes(search)))).slice(0,limit);

    async function save(id:string,status:BookingStatus,notes:string){
        if(demo)await demo.save(id,status,notes);
        else {
            const res=await fetch('/api/bookings/'+encodeURIComponent(id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status,internalNotes:notes})});
            const body=await res.json().catch(()=>null);
            if(!res.ok)throw new Error(res.status===401?'Your session expired. Sign in again.':body?.error??'Could not save reservation.');
            setRows(prev=>prev?.map(row=>row.id===id?body:row)??[]);
        }
        setNotice('Changes saved.');
    }
    function close(){
        setSelected(null);
        requestAnimationFrame(()=>{if(focus.current?.isConnected)focus.current.focus();else fallback.current?.focus();});
    }
    return <div className="ops-list" tabIndex={-1} ref={fallback} aria-label="Bookings">
        <div className="ops-sr" role="status">{notice}</div>
        {failure?<div className="ops-error ops-message" role="alert">{failure} <button type="button" className="ops-button" onClick={()=>{setFailure('');setRows(null);setRetry(i=>i+1);}}>Retry</button></div>:
        data===null?<p className="ops-message" role="status">Loading bookings…</p>:
        !shown.length?<p className="ops-message">{data.length?'No bookings match these filters.':'No bookings yet.'}</p>:
        <><div className="ops-list-head" aria-hidden="true"><span>Guest</span><span>Room & dates</span><span>Status</span><span>Room subtotal</span><span>Action</span></div>
        <ul>{shown.map(row=><li key={row.id} className="ops-row">
            <div><strong>{row.guestName}</strong><small>{row.bookingNumber}</small></div>
            <div><strong>{row.room?.name??'Unknown room'}</strong><small>{adminDate(row.checkIn)} → {adminDate(row.checkOut)}</small></div>
            <div><span className="ops-status" data-status={row.status}>{bookingLabel(row.status)}</span></div>
            <div className="ops-amount">{eur(row.totalPrice)}</div>
            <button type="button" className="ops-button" aria-label={`Manage booking ${row.bookingNumber}`} onClick={e=>{focus.current=e.currentTarget;setNotice('');setSelected(row);}}>Manage</button>
        </li>)}</ul></>}
        {selected&&<BookingDetailsModal key={selected.id} booking={selected} onClose={close} onSave={save}/>}
    </div>;
}
