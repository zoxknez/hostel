import "../../../inn-public.css";
import Footer from '@/components/InnFooter';
import Navigation from '@/components/InnNavigation';
import { Link } from '@/i18n/routing';
import { getGuestGuide, guestGuides } from '@/lib/guest-guides';
import { designCopy, guideKeys } from '@/lib/hostel-design';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';

type Props={params:Promise<{locale:string;slug:string}>};
export async function generateMetadata({params}:Props){
 const {slug,locale}=await params;
 const guide=getGuestGuide(slug);
 if(!guide) return {title:'Guide not found | Hostel Downtown Inn'};
 const t=await getTranslations({locale,namespace:'GuestGuides'});
 const key=guideKeys[slug as keyof typeof guideKeys];
 return {title:`${t(`${key}Title`)} | Hostel Downtown Inn`,description:t(`${key}Summary`)};
}
export default async function Guide({params}:Props){
 const {locale,slug}=await params;
 const guide=getGuestGuide(slug);
 if(!guide) notFound();
 const c=designCopy(locale), t=await getTranslations({locale,namespace:'GuestGuides'});
 const key=guideKeys[slug as keyof typeof guideKeys];
 return <div className="inn-public"><Navigation/><main id="content" className="inn-shell inn-subpage">
  <header className="inn-subhead">
   <Link href="/guides" className="inn-textlink">← {c.back}</Link>
   <p className="inn-kicker">{t(`${key}Eyebrow`)}</p>
   <h1>{t(`${key}Title`)}</h1><p className="inn-lead">{t(`${key}Summary`)}</p>
   {locale!=='en'&&<p className="inn-notice">{c.articleEnglish}</p>}
   {slug==='getting-here'&&<p className="inn-notice">{c.current}</p>}
  </header>
  <div className="inn-article-layout">
   <article className="inn-article" lang="en" aria-label={guide.title}>{guide.sections.map((sec,i)=><section id={'guide-'+(i+1)} key={sec.title} className={sec.tone==='warning'?'inn-article-warning':undefined}>
    <p className="inn-kicker">0{i+1}</p><h2>{sec.title}</h2>{sec.intro&&<p>{sec.intro}</p>}
    {sec.items?.map(item=><div key={item.title}><h3>{item.title}</h3><p>{item.description}</p></div>)}
    {sec.bullets&&<ul>{sec.bullets.map(b=><li key={b}>{b}</li>)}</ul>}{sec.note&&<p className="inn-notice">{sec.note}</p>}
   </section>)}{guide.closingNote&&<p className="inn-notice">{guide.closingNote}</p>}</article>
   <aside className="inn-side-guide" lang="en"><p className="inn-kicker">DOWNTOWN INN / NOTES</p><dl>{guide.quickFacts.map(q=><div key={q.label}><dt>{q.label}</dt><dd>{q.value}</dd></div>)}</dl>
    {guide.resources?.map(resource=>resource.external?<a key={resource.href} className="inn-textlink" href={resource.href} target="_blank" rel="noreferrer">{resource.label} <i className="inn-corner" aria-hidden="true"/></a>:<Link key={resource.href} className="inn-textlink" href={resource.href}>{resource.label} <i className="inn-corner" aria-hidden="true"/></Link>)}
   </aside>
  </div>
  <div className="inn-nextguides"><Link href="/guides" className="inn-textlink">← {c.back}</Link>{guestGuides.filter(x=>x.slug!==slug).map(x=><Link className="inn-outline" href={`/guides/${x.slug}`} key={x.slug}>{t(`${guideKeys[x.slug as keyof typeof guideKeys]}Title`)} <i className="inn-corner" aria-hidden="true"/></Link>)}</div>
 </main><Footer/></div>;
}
