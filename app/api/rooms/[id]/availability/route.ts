import { isBookingDemo, demoRooms } from '@/lib/booking-demo';
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { parseStayDate } from '@/lib/booking-policy';
import { roomConflict } from '@/lib/booking-write';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(request.url);
        const startDateStr = searchParams.get('startDate');
        const endDateStr = searchParams.get('endDate');

        if (!startDateStr || !endDateStr) {
            return NextResponse.json({ error: 'Missing startDate or endDate' }, { status: 400 });
        }

        const startDate = parseStayDate(startDateStr);
        const endDate = parseStayDate(endDateStr);

        if (!startDate || !endDate || endDate <= startDate) {
            return NextResponse.json({ error: 'Invalid booking dates' }, { status: 400 });
        }

        if (isBookingDemo()) {
            const room = demoRooms.find(item => item.id === id);
            return room ? NextResponse.json({available: true, roomName: room.name, pricePerNight: room.pricePerNight}) : NextResponse.json({error:'Demo room not found'},{status:404});
        }

        // 1. Check if room exists
        const room = await prisma.room.findUnique({
            where: { id },
        });

        if (!room?.isActive) {
            return NextResponse.json({ error: 'Room not found' }, { status: 404 });
        }

        const reason=await roomConflict(prisma,id,startDate,endDate);
        return NextResponse.json({available:!reason,reason:reason??undefined,roomName:room.name,pricePerNight:room.pricePerNight});
    } catch (error) {
        console.error('Error checking availability:', error);
        return NextResponse.json({ error: 'Failed to check availability' }, { status: 500 });
    }
}
