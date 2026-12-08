import { notFound } from 'next/navigation';
import { isBookingDemo } from '@/lib/booking-demo';
import BookingDemo from '@/components/admin/BookingDemo';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default function AdminDemo(){
    if(!isBookingDemo())notFound();
    return <BookingDemo/>;
}
