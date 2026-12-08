import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { requireAdminRequest } from '@/lib/admin-session';
import { canTransition, isOccupying, isStatus, nextTimestamps } from '@/lib/booking-policy';
import type { BookingStatus } from '@/lib/booking-policy';
import { BookingWriteError, roomConflict, withRoomWrite } from '@/lib/booking-write';

async function change(id:string,status:BookingStatus,notes?:string|null) {
    const row=await prisma.booking.findUnique({where:{id},select:{roomId:true}});
    if(!row) throw new BookingWriteError(404,'Booking not found.');
    return withRoomWrite(row.roomId,async tx=>{
        const current=await tx.booking.findUnique({where:{id},include:{room:true}});
        if(!current) throw new BookingWriteError(404,'Booking not found.');
        if(!canTransition(current.status,status)) throw new BookingWriteError(409,'This status change is not allowed.');
        if(isOccupying(status)&&status!==current.status) {
            if(!current.room.isActive) throw new BookingWriteError(409,'Room is no longer available.');
            const conflict=await roomConflict(tx,current.roomId,current.checkIn,current.checkOut,id);
            if(conflict) throw new BookingWriteError(409,conflict);
        }
        return tx.booking.update({where:{id},data:{status,...nextTimestamps(current,status),
            ...(notes!==undefined?{internalNotes:notes}:{}),
        },include:{room:true}});
    });
}

function failure(error:unknown) {
    if(error instanceof BookingWriteError) return NextResponse.json({error:error.message},{status:error.status});
    return NextResponse.json({error:'Could not save the booking update.'},{status:500});
}

type Context={params:Promise<{id:string}>};
export async function PATCH(request:NextRequest,{params}:Context) {
    const denied=await requireAdminRequest(request);
    if(denied)return denied;
    const body=await request.json().catch(()=>null);
    if(!body || !isStatus(body.status) || (body.internalNotes!=null &&
        (typeof body.internalNotes!=='string' || body.internalNotes.length>4000))) {
        return NextResponse.json({error:'Invalid status or notes.'},{status:400});
    }
    const {id}=await params;
    try {return NextResponse.json(await change(id,body.status,
        typeof body.internalNotes==='string'?body.internalNotes.trim()||null:undefined));}
    catch(error){return failure(error);}
}

// Compatibility for old clients. Cancels an active booking without deleting its history.
export async function DELETE(request:NextRequest,{params}:Context) {
    const denied=await requireAdminRequest(request);
    if(denied)return denied;
    const {id}=await params;
    try {return NextResponse.json(await change(id,'CANCELLED'));}
    catch(error){return failure(error);}
}
