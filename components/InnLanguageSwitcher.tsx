'use client';
import { useLocale, useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/routing';

export default function LanguageSwitcher() {
  const [busy, defer] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations('Navigation');
  return <select className="inn-lang" aria-label={t('language')} value={locale} disabled={busy} onChange={(e)=>{
    const target=e.target.value;
    defer(()=>router.replace(pathname + window.location.search + window.location.hash,{locale:target}));
  }}><option value="en">EN</option><option value="sr">SR</option><option value="de">DE</option><option value="ru">RU</option></select>;
}
