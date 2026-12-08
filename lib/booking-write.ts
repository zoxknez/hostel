import { Prisma } from '@prisma/client';
import prisma from '@/lib/db';
import { occupancyStatuses } from '@/lib/booking-policy';

export class BookingWriteError extends Error {
    constructor(readonly status: number, message: string) { super(message); }
}

const retryableCodes = new Set(['P1008','P2028','P2034']);
const retryableSqlStates = new Set(['40001','40P01','55P03']);
export async function withRoomWrite<T>(roomId: string, action: (tx: Prisma.TransactionClient)=>Promise<T>) {
    for (let attempt=0; ; attempt++) {
        try {
            return await prisma.$transaction(async tx=>{
                // Acquire the room write lock before reading the overlapping stays.
                // SQLite reserves its writer here; PostgreSQL locks the matching row.
                const rows=await tx.$executeRaw`UPDATE "Room" SET "id" = "id" WHERE "id" = ${roomId}`;
                if (!rows) throw new BookingWriteError(404,'Room not found.');
                return action(tx);
            },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,maxWait:2500,timeout:4000});
        } catch (error) {
            if (!(error instanceof Prisma.PrismaClientKnownRequestError)) throw error;
            const sqlState=String(error.meta?.code??'');
            if (!retryableCodes.has(error.code) && !(error.code==='P2010' && retryableSqlStates.has(sqlState))) throw error;
            if (attempt>=2) throw new BookingWriteError(503,'The booking service is busy. Please try again shortly.');
            await new Promise(resolve=>setTimeout(resolve,80*(attempt+1)));
        }
    }
}

export async function roomConflict(tx: Prisma.TransactionClient, roomId: string, start: Date, end: Date, ignoreBooking?:string) {
    const blocked=await tx.blockedDate.findFirst({where:{roomId,date:{gte:start,lt:end}},select:{id:true}});
    if (blocked) return 'Room is blocked for at least one of these nights.';
    const booked=await tx.booking.findFirst({
        where:{roomId,status:{in:occupancyStatuses},checkIn:{lt:end},checkOut:{gt:start},...(ignoreBooking?{id:{not:ignoreBooking}}:{})},
        select:{id:true},
    });
    return booked ? 'Room no longer available for selected dates.' : null;
}
