import "../inn-public.css";
import Navigation from '@/components/InnNavigation';
import Footer from '@/components/InnFooter';
import { InnHeroPhotos, InnMap, InnPhotos, InnVideo } from '@/components/InnMedia';
import { Link } from '@/i18n/routing';
import { designCopy, guideKeys, hostel } from '@/lib/hostel-design';
import { galleryMedia, roomMedia } from '@/lib/inn-media';
import { roomsData } from '@/lib/data';
import { guestGuides } from '@/lib/guest-guides';
import { getTranslations } from 'next-intl/server';
import { ArrowDown, ArrowUpRight, DoorOpen, House, MapPin, Wifi } from 'lucide-react';

export default async function Home({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;
 const c=designCopy(locale);
 const [n,a,r,g,loc,hero]=await Promise.all(['Navigation','About','Rooms','GuestGuides','Location','Hero'].map(namespace=>getTranslations({locale,namespace})));
 return <div className="inn-public"><Navigation/><main id="content">
  <section className="inn-hero inn-shell" id="home">
   <div className="inn-hero-text"><p className="inn-kicker"><span className="inn-dot"/> {c.district}</p><h1>{c.hero}</h1><p className="inn-lead">{c.intro}</p>
   <div className="inn-actions"><Link href="/book" className="inn-button">{n('bookNow')} <ArrowUpRight size={18}/></Link><a className="inn-outline" href="#rooms">{c.explore} <ArrowDown size={16}/></a></div></div>
   <InnHeroPhotos photos={galleryMedia} labels={c} locale={locale}/>
  </section>
  <div className="inn-strip"><div className="inn-shell inn-strip-inner"><span><MapPin size={17}/>{hostel.address}</span><span><Wifi size={17}/>{a('am1')}</span><a href="#about"><DoorOpen size={17}/>{c.stairs} <i className="inn-corner" aria-hidden="true"/></a></div></div>
  <section id="hostel-video" className="inn-shell inn-section inn-video-section" aria-labelledby="inn-video-title">
   <div><p className="inn-kicker">DOWNTOWN INN / VIDEO</p><h2 id="inn-video-title">{c.watch}</h2><p className="inn-lead">{c.intro}</p></div>
   <InnVideo labels={c} poster={galleryMedia[1].src}/>
  </section>
  <section id="rooms" className="inn-section inn-shell">
   <div className="inn-section-heading"><div><p className="inn-kicker">01 / {n('rooms')}</p><h2>{c.sectionRooms}</h2></div><p>{r('description')}</p></div>
   <div className="inn-rooms">{roomsData.map((room,i)=>{const k=(['double','four','six'] as const)[i];const title=r(`${k}Title`);return <article className="inn-room" key={room.id}>
    <InnPhotos cover title={title} labels={c} photos={(roomMedia[(['double','fourBed','sixBed'] as const)[i]] ?? room.images).map(src=>({src,alt:title}))}/>
    <div className="inn-room-body"><p className="inn-kicker">0{i+1} / {r(`${k}Eyebrow`)}</p><h3>{title}</h3><p className="inn-room-sub">{r(`${k}Subtitle`)}</p><p>{r(`${k}Desc`)}</p><Link className="inn-textlink" href="/book">{r('bookNow')} <i className="inn-corner" aria-hidden="true"/></Link></div>
   </article>})}</div>
  </section>
  <section id="about" className="inn-band"><div className="inn-shell inn-split">
   <div><p className="inn-kicker">02 / {n('about')}</p><h2>{c.sectionStay}</h2><p className="inn-lead">{a.rich('locationDesc',{highlight:chunk=><strong>{chunk}</strong>})}</p><p><a className="inn-textlink" href={hostel.review} target="_blank" rel="noreferrer">{hero('tripAdvisorReviews')} <i className="inn-corner" aria-hidden="true"/></a></p></div>
   <aside className="inn-warning"><House size={25} aria-hidden="true"/><h3>{c.stairs}</h3><p>{c.stairsBody}</p><Link className="inn-textlink" href="/guides/house-rules">{g('houseRulesTitle')} <i className="inn-corner" aria-hidden="true"/></Link></aside>
   <div id="features" className="inn-amenities"><h3>{a('includedEssentials')}</h3><ul>{[1,2,3,4,5,6].map(i=><li key={i}>{a('am'+i)}</li>)}</ul><div className="inn-feature-row">{[1,2,3].map(i=><div key={i}><strong>{a(`fac${i}Title`)}</strong><p>{a(`fac${i}Desc`)}</p></div>)}</div></div>
  </div></section>
  <section id="gallery" className="inn-section inn-shell"><div className="inn-section-heading"><div><p className="inn-kicker">03 / {n('gallery')}</p><h2>{c.sectionGallery}</h2></div></div><InnPhotos title={c.photos} photos={galleryMedia} labels={c}/></section>
  <section id="guides" className="inn-guides-band"><div className="inn-shell inn-section"><div className="inn-section-heading"><div><p className="inn-kicker">04 / {n('guides')}</p><h2>{c.sectionGuides}</h2></div><Link className="inn-outline" href="/guides">{g('guestGuides')} <i className="inn-corner" aria-hidden="true"/></Link></div>
   <div className="inn-guide-list">{guestGuides.map((guide,i)=>{const key=guideKeys[guide.slug as keyof typeof guideKeys];return <Link key={guide.slug} href={`/guides/${guide.slug}`} className="inn-guide-link"><span className="inn-guide-number">0{i+1}</span><div><h3>{g(`${key}Title`)}</h3><p>{g(`${key}Summary`)}</p></div><ArrowUpRight size={22} aria-hidden="true"/></Link>})}</div>
  </div></section>
  <section id="location" className="inn-shell inn-section inn-location"><div><p className="inn-kicker">05 / {n('location')}</p><h2>{c.sectionLocation}</h2><p className="inn-lead">{hostel.address}</p><p>{loc('addressDesc')}</p><div className="inn-actions"><a className="inn-button" href={hostel.map} target="_blank" rel="noreferrer">{c.map} <i className="inn-corner" aria-hidden="true"/></a><a className="inn-outline" href={hostel.tel}>{loc('callUs')} <i className="inn-corner" aria-hidden="true"/></a></div></div><div className="inn-location-card"><span className="inn-kicker">44.8127 N / 20.4546 E</span><MapPin size={28}/><strong>Koče Popovića 6</strong><InnMap labels={c}/></div></section>
 </main><Footer/></div>;
}
