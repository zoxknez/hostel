'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Pause, Play, X } from 'lucide-react';
import type { DesignCopy } from '@/lib/hostel-design';

type Photo = {src:string; alt:string};
export function InnPhotos({ photos, title, labels, cover=false }: {photos:ReadonlyArray<Photo>;title:string;labels:DesignCopy;cover?:boolean}) {
 const [index,setIndex] = useState(0);
 const [shown,setShown] = useState(false);
 const d = useRef<HTMLDialogElement>(null);
 const trigger = useRef<HTMLElement|null>(null);
 const shift = (delta:number) => setIndex(i=>(i+delta+photos.length)%photos.length);
 const open=(i:number,e:MouseEvent<HTMLButtonElement>)=>{trigger.current=e.currentTarget;setIndex(i);setShown(true);d.current?.showModal();};
 useEffect(()=>()=>{const dialog=d.current;if(dialog?.open)dialog.close();},[]);
 const visible=cover?photos.slice(0,1):photos;
 return <>
  <div className={cover?'inn-room-cover':'inn-photo-grid'}>{visible.map((x,i)=><button type="button" key={x.src} className="inn-photo" aria-label={`${labels.look}: ${title} ${i+1}`} onClick={e=>open(i,e)}>
   <Image src={x.src} alt={x.alt} fill sizes={cover?'(max-width: 720px) 100vw, 36vw':'(max-width: 600px) 49vw, (max-width: 1050px) 33vw, 24vw'} />
   <span aria-hidden="true">{cover?`${photos.length} · ${labels.photos}`:String(i+1).padStart(2,'0')}</span>
  </button>)}</div>
  <dialog ref={d} className="inn-dialog" aria-label={title} onClose={()=>{setShown(false);trigger.current?.focus();}} onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();shift(1);} if(e.key==='ArrowLeft'){e.preventDefault();shift(-1);}}} onClick={e=>{if(e.target===e.currentTarget)d.current?.close();}}>
   <div className="inn-dialog-frame">
    <div className="inn-dialog-bar"><span>{title} · {index+1}/{photos.length}</span><button type="button" aria-label={labels.close} onClick={()=>d.current?.close()}><X size={21}/></button></div>
    {shown && <div className="inn-dialog-image"><Image src={photos[index].src} alt={photos[index].alt} fill sizes="(max-width: 700px) 100vw, 850px" /></div>}
    {photos.length>1&&<div className="inn-dialog-bar"><button type="button" aria-label={labels.previous} onClick={()=>shift(-1)}><ArrowLeft size={20}/></button><button type="button" aria-label={labels.next} onClick={()=>shift(1)}><ArrowRight size={20}/></button></div>}
   </div>
  </dialog>
 </>;
}
const heroLabels = {
 en: ['Hostel photos','Pause slideshow','Play slideshow'],
 sr: ['Fotografije hostela','Pauzirajte slajdove','Pokrenite slajdove'],
 de: ['Hostelfotos','Diashow pausieren','Diashow abspielen'],
 ru: ['Фотографии хостела','Приостановить слайд-шоу','Запустить слайд-шоу'],
} as const;

export function InnHeroPhotos({photos,labels,locale}:{photos:readonly Photo[];labels:DesignCopy;locale:string}){
 const [index,setIndex]=useState(0);
 const [playing,setPlaying]=useState(true);
 const [motionAllowed,setMotionAllowed]=useState(false);
 const [hovered,setHovered]=useState(false);
 const [focused,setFocused]=useState(false);
 const [visible,setVisible]=useState(true);
 const [title,pause,play]=heroLabels[locale as keyof typeof heroLabels]??heroLabels.en;
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setMotionAllowed(!media.matches);
  const syncVisibility=()=>setVisible(!document.hidden);
  sync(); syncVisibility();
  media.addEventListener('change',sync);
  document.addEventListener('visibilitychange',syncVisibility);
  return ()=>{media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',syncVisibility);};
 },[]);
 useEffect(()=>{
  if(!playing||!motionAllowed||hovered||focused||!visible||photos.length<2)return;
  const timer=window.setInterval(()=>setIndex(i=>(i+1)%photos.length),6000);
  return ()=>window.clearInterval(timer);
 },[playing,motionAllowed,hovered,focused,visible,photos.length]);
 const shift=(step:number)=>{setPlaying(false);setIndex(i=>(i+step+photos.length)%photos.length);};
 return <figure className="inn-hero-photo" aria-label={title} onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocus={()=>setFocused(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false);}}>
  <Image key={photos[index].src} src={photos[index].src} alt={photos[index].alt} fill preload={index===0} loading={index===0?undefined:'eager'} sizes="(max-width: 800px) 100vw, 56vw" />
  <span className="inn-photo-stamp" aria-hidden="true">BG<br/>05</span>
  <figcaption>
   <span aria-live={playing&&motionAllowed&&!focused?'off':'polite'}>{String(index+1).padStart(2,'0')} / {String(photos.length).padStart(2,'0')}</span>
   <span className="inn-hero-photo-address">KOČE POPOVIĆA 6</span>
   <span className="inn-carousel-controls">
    <button type="button" aria-label={labels.previous} onClick={()=>shift(-1)}><ArrowLeft size={17}/></button>
    {motionAllowed&&<button type="button" aria-label={playing?pause:play} onClick={()=>setPlaying(v=>!v)}>{playing?<Pause size={15}/>:<Play size={15}/>}</button>}
    <button type="button" aria-label={labels.next} onClick={()=>shift(1)}><ArrowRight size={17}/></button>
   </span>
  </figcaption>
 </figure>;
}

export function InnVideo({labels,poster}:{labels:DesignCopy;poster:string}){
 return <div className="inn-video"><video controls playsInline preload="none" poster={poster} aria-label={labels.watch}>
  <source src="/hostel-story.mp4" type="video/mp4" />
  <a href="/hostel-story.mp4">{labels.watch}</a>
 </video></div>;
}
export function InnMap({labels}:{labels:DesignCopy}){
 const [open,setOpen]=useState(false);
 return open?<iframe className="inn-mapframe" title={labels.map} src="https://maps.google.com/maps?q=44.812727%2C20.454593&z=17&output=embed" loading="lazy" referrerPolicy="no-referrer" />:<button type="button" className="inn-outline" onClick={()=>setOpen(true)}>{labels.showMap}</button>;
}
