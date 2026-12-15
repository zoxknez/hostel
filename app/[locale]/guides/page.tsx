import "../../inn-public.css";
import Footer from '@/components/InnFooter';
import Navigation from '@/components/InnNavigation';
import { InnMap } from '@/components/InnMedia';
import { Link } from '@/i18n/routing';
import { designCopy, guideKeys, hostel } from '@/lib/hostel-design';
import { guestGuides } from '@/lib/guest-guides';
import { getTranslations } from 'next-intl/server';
import { ArrowUpRight, MapPin } from 'lucide-react';

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({params}:Props) {
 const t=await getTranslations({locale:(await params).locale,namespace:'GuestGuides'});
 return {title:`${t('guestGuides')} | Hostel Downtown Inn`,description:t('subtitle')};
}
export default async function Guides({params}:Props) {
 const {locale}=await params;
 const c=designCopy(locale);
 const t=await getTranslations({locale,namespace:'GuestGuides'});
 return <div className="inn-public"><Navigation/><main id="content" className="inn-shell inn-subpage">
  <header className="inn-subhead"><p className="inn-kicker">DOWNTOWN INN / Savamala</p><h1>{c.sectionGuides}</h1><p className="inn-lead">{t('subtitle')}</p></header>
  <div className="inn-guide-layout">
   <div className="inn-guide-list">{guestGuides.map((guide,i)=>{const key=guideKeys[guide.slug as keyof typeof guideKeys];return <Link key={guide.slug} href={`/guides/${guide.slug}`} className="inn-guide-link"><span className="inn-guide-number">0{i+1}</span><div><h2>{t(`${key}Title`)}</h2><p>{t(`${key}Summary`)}</p></div><ArrowUpRight size={22} aria-hidden="true"/></Link>})}</div>
   <div className="inn-location-card"><span className="inn-kicker">44.8127 N / 20.4546 E</span><MapPin size={28}/><strong>{hostel.address}</strong><InnMap labels={c}/><a href={hostel.map} target="_blank" rel="noreferrer" className="inn-textlink">{c.map} <i className="inn-corner" aria-hidden="true"/></a></div>
  </div>
 </main><Footer/></div>;
}
