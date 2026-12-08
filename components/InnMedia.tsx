'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Play, X } from 'lucide-react';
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
export function InnVideo({labels}:{labels:DesignCopy}){
 const [active,setActive]=useState(false);
 return <div className="inn-video">{active?<video controls autoPlay playsInline preload="none" src="/hostel-story.mp4" aria-label={labels.watch} />:<button type="button" className="inn-outline" onClick={()=>setActive(true)}><Play size={16}/> {labels.watch}</button>}</div>;
}
export function InnMap({labels}:{labels:DesignCopy}){
 const [open,setOpen]=useState(false);
 return open?<iframe className="inn-mapframe" title={labels.map} src="https://maps.google.com/maps?q=44.812727%2C20.454593&z=17&output=embed" loading="lazy" referrerPolicy="no-referrer" />:<button type="button" className="inn-outline" onClick={()=>setOpen(true)}>{labels.showMap}</button>;
}
