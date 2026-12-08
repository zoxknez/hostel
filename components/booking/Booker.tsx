'use client';
import BookingConfirmation from '@/components/booking/BookingConfirmation';
import BookingSummary from '@/components/booking/BookingSummary';
import DateRangePicker from '@/components/booking/DateRangePicker';
import GuestForm from '@/components/booking/GuestForm';
import RoomSelector from '@/components/booking/RoomSelector';
import Footer from '@/components/Footer';
import Navigation from '@/components/Navigation';
import { BookingProvider, useBooking } from '@/lib/context/BookingContext';
import { designCopy } from '@/lib/hostel-design';
import { useLocale } from 'next-intl';

function BookingSteps({preview}:{preview:boolean}) {
 const {step}=useBooking();
 const c=designCopy(useLocale());
 return <>
  <ol className="inn-steps">{c.stages.map((label,i)=><li key={label} aria-current={step===i+1?'step':undefined} className={step>i+1?'inn-done':undefined}><b>0{i+1}</b><span>{label}</span></li>)}</ol>
  <div className="inn-book-grid"><div className="inn-book-current" key={step}>
   {step===1&&<><h2>{c.dateTitle}</h2><DateRangePicker/></>}
   {step===2&&<><h2>{c.roomTitle}</h2><RoomSelector/></>}
   {step===3&&<><h2>{c.guestTitle}</h2><GuestForm/></>}
   {step===4&&<BookingConfirmation preview={preview}/>}
  </div><aside><BookingSummary/></aside></div>
 </>;
}
export default function Booker({preview}:{preview:boolean}) {
 const c=designCopy(useLocale());
 return <><Navigation/><main id="content" className="inn-shell inn-subpage inn-book">
  <header className="inn-subhead"><p className="inn-kicker">DOWNTOWN INN / BELGRADE</p><h1>{c.bookTitle}</h1><p className="inn-notice">{c.stairsBody}</p>{preview&&<p className="inn-demo" role="note">{c.demo}</p>}</header>
  <BookingProvider><BookingSteps preview={preview}/></BookingProvider>
 </main><Footer/></>;
}
