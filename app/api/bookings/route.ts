import { isBookingDemo } from '@/lib/booking-demo';
import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { sendBookingConfirmationEmail } from '@/lib/email';
import { requireAdminRequest } from '@/lib/admin-session';
import { getHostelSettings } from '@/lib/settings';
import { hotelToday, nightsBetween, parseStayDate } from '@/lib/booking-policy';
import { BookingWriteError, roomConflict, withRoomWrite } from '@/lib/booking-write';

// GET: List all bookings (for admin)
export async function GET(request: NextRequest) {
    const unauthorizedResponse = await requireAdminRequest(request);
    if (unauthorizedResponse) {
        return unauthorizedResponse;
    }

    try {
        const bookings = await prisma.booking.findMany({
            include: {
                room: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        return NextResponse.json(bookings);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
    }
}

// POST: Receive a booking request. Only the committed request triggers email.
export async function POST(request: NextRequest) {
    if (isBookingDemo()) return NextResponse.json({ demo: true });
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body!=='object' || Array.isArray(body)) {
        return NextResponse.json({error:'Invalid request.'},{status:400});
    }
    const data=body as Record<string,unknown>;
    const string=(key:string)=>typeof data[key]==='string'?(data[key] as string).trim():'';
    const roomId=string('roomId'),guestName=string('guestName'),guestEmail=string('guestEmail').toLowerCase();
    const guestPhone=string('guestPhone'),guestCountry=string('guestCountry'),specialRequests=string('specialRequests');
    const start=parseStayDate(data.checkIn),end=parseStayDate(data.checkOut);
    const count=typeof data.numberOfGuests==='number'||typeof data.numberOfGuests==='string'?Number(data.numberOfGuests):NaN;
    if (!roomId || !guestName || guestName.length>160 || guestEmail.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)
        || guestPhone.length>60 || guestCountry.length>100 || specialRequests.length>3000 || !start || !end || end<=start
        || !Number.isSafeInteger(count) || count<1) {
        return NextResponse.json({error:'Check your booking dates and guest details.'},{status:400});
    }
    const nights=nightsBetween(start,end);
    try {
        const {booking,roomName,cityTax}=await withRoomWrite(roomId,async tx=>{
            const room=await tx.room.findUnique({where:{id:roomId}});
            if(!room?.isActive) throw new BookingWriteError(404,'Room not found.');
            if(count>room.capacity) throw new BookingWriteError(400,'Guest count exceeds room capacity.');
            const settings=await getHostelSettings(tx);
            const lead=nightsBetween(hotelToday(),start);
            if(lead<Math.max(0,settings.minAdvanceBooking) || lead>settings.maxAdvanceBooking) {
                throw new BookingWriteError(400,'The booking dates are outside the advance booking window.');
            }
            const conflict=await roomConflict(tx,roomId,start,end);
            if(conflict) throw new BookingWriteError(409,conflict);
            const booking=await tx.booking.create({data:{
                bookingNumber:`DI-${crypto.randomBytes(6).toString('hex').toUpperCase()}`,
                roomId,guestName,guestEmail,guestPhone,guestCountry:guestCountry||null,numberOfGuests:count,
                checkIn:start,checkOut:end,nights,pricePerNight:room.pricePerNight,
                totalPrice:nights*room.pricePerNight,status:'PENDING',specialRequests:specialRequests||null,
            }});
            return {booking,roomName:room.name,cityTax:settings.cityTax};
        });
        const notice={...booking,room:roomName};
        await Promise.all([
            sendBookingConfirmationEmail(notice),
            process.env.STAFF_EMAIL?sendBookingConfirmationEmail({...notice,guestEmail:process.env.STAFF_EMAIL,isStaffNotification:true}):null,
        ]);
        const cityTaxTotal=nights*cityTax;
        return NextResponse.json({id:booking.id,bookingNumber:booking.bookingNumber,checkIn:booking.checkIn,
            checkOut:booking.checkOut,totalPrice:booking.totalPrice,cityTaxPerNight:cityTax,cityTaxTotal,grandTotal:booking.totalPrice+cityTaxTotal});
    } catch(error) {
        if(error instanceof BookingWriteError) return NextResponse.json({error:error.message},{status:error.status});
        console.error('Booking write failed');
        return NextResponse.json({error:'Could not save the booking request.'},{status:500});
    }
}
