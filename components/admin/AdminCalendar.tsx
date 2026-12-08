'use client';
import { useEffect, useState } from 'react';
import { adminDate, bookingLabel } from './booking-display';
import type { BookingListItem } from '@/lib/types';
import { hotelToday, isOccupying } from '@/lib/booking-policy';
const dayMs=86400000;
const monthLabel=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const monthAt=(d:Date,n=0)=>new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1));

export default function AdminCalendar({demoRows}:{demoRows?:BookingListItem[]}){
    const [month,setMonth]=useState(()=>monthAt(hotelToday()));
    const [rows,setRows]=useState<BookingListItem[]|null>(null);
    const [error,setError]=useState('');
    const [retry,setRetry]=useState(0);
    useEffect(()=>{
        if(demoRows)return;
        const abort=new AbortController();
        void (async()=>{
            try{
                const response=await fetch('/api/bookings',{cache:'no-store',signal:abort.signal});
                if(!response.ok)throw new Error(response.status===401?'Your session expired. Sign in again.':'Could not load the calendar.');
                const data=await response.json();
                if(!Array.isArray(data))throw new Error('Invalid calendar response.');
                if(!abort.signal.aborted)setRows(data);
            }catch(e){if(!abort.signal.aborted)setError(e instanceof Error?e.message:'Could not load the calendar.');}
        })();
        return()=>abort.abort();
    },[demoRows,retry]);
    const items=demoRows??rows;
    if(error)return <div className="ops-message ops-error" role="alert">{error} <button className="ops-button" onClick={()=>{setError('');setRetry(n=>n+1);}}>Retry</button></div>;
    if(!items)return <p className="ops-message" role="status">Loading calendar…</p>;
    const end=monthAt(month,1);
    const today=hotelToday().getTime();
    const days=Array.from({length:(+end-+month)/dayMs},(_,n)=>new Date(+month+n*dayMs));
    const blocks=items.filter(item=>isOccupying(item.status));
    const agenda=blocks.filter(row=>+new Date(row.checkIn)<+end&&+new Date(row.checkOut)>+month)
        .sort((a,b)=>+new Date(a.checkIn)-+new Date(b.checkIn));
    return <section className="ops-calendar" aria-label="Occupancy calendar">
        <div className="ops-head"><div><p className="ops-kicker">Room occupancy</p><h2 aria-live="polite">{monthLabel.format(month)}</h2></div>
            <div className="ops-actions"><button type="button" className="ops-button" onClick={()=>setMonth(m=>monthAt(m,-1))}>Previous month</button>
            <button type="button" className="ops-button" onClick={()=>setMonth(m=>monthAt(m,1))}>Next month</button></div>
        </div>
        <div className="ops-calendar-grid">
            {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><strong key={d}>{d}</strong>)}
            {days.map((day,index)=><div key={+day} className="ops-day" data-today={+day===today} style={index===0?{gridColumnStart:(day.getUTCDay()+6)%7+1}:undefined}>
                <time dateTime={day.toISOString().slice(0,10)}>{day.getUTCDate()}</time>
                {blocks.filter(row=>+new Date(row.checkIn)<=+day&&+new Date(row.checkOut)>+day).map(row=>
                    <span key={row.id} className="ops-status" data-status={row.status}>{row.room?.name??'Room'} · {bookingLabel(row.status)}</span>)}
            </div>)}
        </div>
        <div className="ops-agenda">
            {!agenda.length?<p>No active stays this month.</p>:<ul>{agenda.map(row=><li key={row.id}>
                <strong>{row.room?.name??'Room'}</strong> <span className="ops-status" data-status={row.status}>{bookingLabel(row.status)}</span>
                <small>{adminDate(row.checkIn)} → {adminDate(row.checkOut)}</small>
            </li>)}</ul>}
        </div>
        <p className="ops-caption">Pending and confirmed stays occupy nights. Check-out day is available for a new arrival.</p>
    </section>;
}
