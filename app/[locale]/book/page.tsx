import Booker from '@/components/booking/Booker';
import { isBookingDemo } from '@/lib/booking-demo';

export default function BookingPage() {
  return <Booker preview={isBookingDemo()} />;
}
