'use client';
import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { designCopy } from '@/lib/hostel-design';
import Image from 'next/image';
import LanguageSwitcher from './InnLanguageSwitcher';

export default function Navigation() {
  const t = useTranslations('Navigation');
  const copy = designCopy(useLocale());
  const [open, setOpen] = useState(false);
  const control = useRef<HTMLButtonElement>(null);
  const links = [{ key:'rooms', href:'/#rooms' }, {key:'gallery',href:'/#gallery'}, {key:'guides',href:'/guides'}, {key:'location',href:'/#location'}] as const;
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); control.current?.focus(); } };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [open]);
  return <header className="inn-nav">
    <a className="inn-skip" href="#content">{copy.skip}</a>
    <div className="inn-shell inn-navinner">
      <Link href="/" className="inn-wordmark" onClick={()=>setOpen(false)}><Image src="/logo.png" alt="" width={44} height={44} className="inn-official-logo" /><span>Downtown Inn<small>HOSTEL / BELGRADE</small></span></Link>
      <nav className="inn-navlinks" aria-label={t('mobileExplore')}>{links.map(x=><Link key={x.key} href={x.href}>{t(x.key)}</Link>)}</nav>
      <div className="inn-navtools"><LanguageSwitcher /><Link className="inn-button inn-booknav" href="/book">{t('bookNow')} <i className="inn-corner" aria-hidden="true"/></Link><button ref={control} type="button" className="inn-menu" aria-label={open?t('closeMenu'):t('openMenu')} aria-controls="inn-mobile" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?<X size={20}/>:<Menu size={20}/>}</button></div>
    </div>
    <nav id="inn-mobile" className="inn-mobile" hidden={!open} aria-label={t('mobileExplore')}>{links.map(x=><Link key={x.key} href={x.href} onClick={()=>setOpen(false)}>{t(x.key)}</Link>)}<Link href="/book" onClick={()=>setOpen(false)}>{t('bookNow')} <i className="inn-corner" aria-hidden="true"/></Link></nav>
  </header>;
}
