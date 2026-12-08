'use client';
import { useState } from 'react';
import { canTransition, hotelToday, isOccupying, nextTimestamps, rangesOverlap } from '@/lib/booking-policy';
import type { BookingStatus } from '@/lib/booking-policy';
import type { BookingListItem } from '@/lib/types';
import ReservationsWorkspace from './ReservationsWorkspace';
import AdminCalendar from './AdminCalendar';

function seeded():BookingListItem[]{
    const today=hotelToday(), day=(count:number)=>new Date(+today+count*86400000);
    return (['PENDING','CONFIRMED','CANCELLED','NO_SHOW','COMPLETED'] as const).map((status,i)=>({
        id:'demo-reservation-'+i, bookingNumber:'DEMO-'+(101+i),
        roomId:'demo-room-'+(i%2+1),room:{id:'demo-room-'+(i%2+1),name:i%2?'Four-bed room':'Private double'},
        guestName:['Demo Guest A','Demo Guest B','Demo Guest C','Demo Guest D','Demo Guest E'][i],
        guestEmail:'guest-'+i+'@example.invalid',guestPhone:'',guestCountry:null,numberOfGuests:i%2+1,
        checkIn:day(i<3?i:-i),checkOut:day(i<3?i+2:1-i),nights:i<3?2:1,pricePerNight:36,totalPrice:i<3?72:36,
        status,specialRequests:i===0?'Synthetic example: late arrival.':null,internalNotes:null,
        createdAt:day(-14),updatedAt:day(-14),confirmedAt:status==='CONFIRMED'?day(-13):null,cancelledAt:status==='CANCELLED'?day(-11):null,
    }));
}
export default function BookingDemo(){
    const [rows,setRows]=useState(seeded);
    const [view,setView]=useState<'list'|'calendar'>('list');
    async function save(id:string,status:BookingStatus,notes:string) {
        const row=rows.find(r=>r.id===id);
        if(!row||!canTransition(row.status,status))throw new Error('This status change is not allowed.');
        if(isOccupying(status)&&status!==row.status&&rows.some(r=>r.id!==id&&r.roomId===row.roomId&&
            isOccupying(r.status)&&rangesOverlap(r.checkIn,r.checkOut,row.checkIn,row.checkOut))) {
            throw new Error('Room no longer available for selected dates.');
        }
        setRows(current=>current.map(r=>r.id===id?{...r,status,internalNotes:notes.trim()||null,...nextTimestamps(r,status),updatedAt:new Date()}:r));
    }
    return <div className="ops-workspace ops-preview">
        <aside className="ops-notice"><strong>Test admin · synthetic reservations only.</strong> Changes stay on this page and reset on reload. No database writes or emails.</aside>
        <nav aria-label="Demo views" className="ops-actions">
            <button className="ops-button" type="button" aria-pressed={view==='list'} onClick={()=>setView('list')}>Reservations</button>
            <button className="ops-button" type="button" aria-pressed={view==='calendar'} onClick={()=>setView('calendar')}>Occupancy calendar</button>
        </nav>
        {view==='list'?<ReservationsWorkspace demo={{rows,save}}/>:<AdminCalendar demoRows={rows}/>}
    </div>;
}
