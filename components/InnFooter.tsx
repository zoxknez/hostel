import { Link } from '@/i18n/routing';
import { useTranslations } from 'next-intl';
import { hostel } from '@/lib/hostel-design';

export default function Footer() {
 const t=useTranslations('Footer');
 return <footer className="inn-footer"><div className="inn-shell">
   <div className="inn-footer-columns">
     <div><p className="inn-kicker">SAVAMALA / BELGRADE</p><p className="inn-footer-title">Downtown Inn<span>.</span></p><p>{hostel.address}</p></div>
     <nav aria-label={t('quickLinks')}><Link href="/#rooms">{t('linkRooms')}</Link><Link href="/guides">{t('linkGuides')}</Link><Link href="/#gallery">{t('linkGallery')}</Link><Link href="/book">{t('linkBook')}</Link></nav>
     <div><a href={hostel.tel}>{hostel.phone}</a><a href={'mailto:'+hostel.email}>{hostel.email}</a><a href={hostel.map} target="_blank" rel="noreferrer">Google Maps <i className="inn-corner" aria-hidden="true"/></a></div>
   </div>
   <div className="inn-footer-bottom"><span>© {new Date().getFullYear()} {hostel.name}. {t('allRights')}</span><a href="https://mojportfolio.vercel.app" target="_blank" rel="noreferrer">{t('created')} <i className="inn-corner" aria-hidden="true"/></a></div>
 </div></footer>;
}
