import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { hotelToday } from '../lib/booking-policy.ts';
const base='http://127.0.0.1:3829';
if(process.env.DATABASE_URL!=='postgresql://hostelqa@127.0.0.1:55439/hostelqa')throw new Error('Only the dedicated local QA database is allowed.');
const db=new PrismaClient();
const iso=offset=>new Date(+hotelToday()+offset*86400000).toISOString().slice(0,10);
async function request(path,method='GET',body,cookie){
 const r=await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},
 body:body?JSON.stringify(body):undefined,redirect:'manual'});
 return {status:r.status,cookie:r.headers.get('set-cookie')?.split(';')[0],data:await r.json().catch(()=>null)};
}
const ids=[];
const book=(roomId,a,b)=>request('/api/bookings','POST',{roomId,checkIn:iso(a),checkOut:iso(b),guestName:'Synthetic guest',guestEmail:'test@example.invalid',numberOfGuests:1});
try {
 for(const tag of ['parallel','blocked']){
  const room=await db.room.create({data:{name:'QA '+tag,slug:'qa-'+tag+Date.now(),type:'PRIVATE',capacity:2,beds:2,pricePerNight:36,amenities:'[]',images:'[]'}});
  ids.push(room.id);
 }
 const [room,blocked]=ids;
 const denied=await request('/api/bookings');assert.equal(denied.status,401);
 const login=await request('/api/admin/login','POST',{password:'local-fixture-only-not-real'});assert.equal(login.status,200);assert(login.cookie);
 const patch=(id,status,internalNotes)=>request('/api/bookings/'+id,'PATCH',{status,internalNotes},login.cookie);
 await db.blockedDate.create({data:{roomId:blocked,date:new Date(iso(8)),reason:'Synthetic'}});
 const blockedGet=await request('/api/rooms/'+blocked+'/availability?startDate='+iso(8)+'&endDate='+iso(9));
 assert.equal(blockedGet.data.available,false);
 assert.equal((await book(blocked,8,9)).status,409);
 assert.equal((await book(blocked,7,8)).status,200);
 const results=await Promise.all([book(room,10,13),book(room,10,13)]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
 let one=results.find(r=>r.status===200).data;
 assert.equal(await db.booking.count({where:{roomId:room}}),1);
 assert.equal((await db.booking.findUnique({where:{id:one.id}})).status,'PENDING');
 assert.equal((await book(room,13,15)).status,200);
 const confirmed=await patch(one.id,'CONFIRMED','first');assert.equal(confirmed.status,200);
 const saved=await patch(one.id,'CONFIRMED','second');assert.equal(saved.data.confirmedAt,confirmed.data.confirmedAt);
 assert.equal(saved.data.internalNotes,'second');
 assert.equal((await patch(one.id,'CANCELLED','second')).status,200);
 assert.equal((await db.booking.findUnique({where:{id:one.id}})).status,'CANCELLED');
 assert.equal((await book(room,10,13)).status,200);
 assert.equal((await patch(one.id,'PENDING','reactivate')).status,409);
 assert.equal((await request('/api/bookings','GET',null,login.cookie)).status,200);
 console.log('PASS: isolated PostgreSQL + HTTP: protected list, blocked nights, exclusive check-out, one winner for parallel booking, status and notes, soft cancellation and clash on reopening.');
}finally{
 if(ids.length){await db.booking.deleteMany({where:{roomId:{in:ids}}});await db.blockedDate.deleteMany({where:{roomId:{in:ids}}});await db.room.deleteMany({where:{id:{in:ids}}});}
 await db.$disconnect();
}
