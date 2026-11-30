import React, {useEffect,useState} from 'react';
import './loading.css';
type Props={active:boolean; label:string; startedAt?:number; completed?:number; total?:number; onCancel?:()=>void; compact?:boolean};
export function Loading({active,label,startedAt,completed,total,onCancel,compact=false}:Props){
 const [now,setNow]=useState(Date.now());
 useEffect(()=>{if(!active)return;setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer)},[active]);
 if(!active)return null;
 const known=Number.isFinite(completed)&&Number.isFinite(total)&&total!>0;
 const seconds=startedAt===undefined?null:Math.max(0,Math.floor((now-startedAt)/1000));
 return <div className={'nexus-loading'+(compact?' compact':'')} aria-busy="true">
 <span className="nexus-spinner" aria-hidden="true"/>
 <div className="nexus-loading-detail"><span role="status">{label}</span>
 {seconds!==null&&<small aria-label="Elapsed time">{Math.floor(seconds/60)}m {seconds%60}s</small>}
 {known&&<progress aria-label="Task progress" max={total} value={Math.max(0,Math.min(total!,completed!))}/>}</div>
 {onCancel&&<button type="button" onClick={onCancel}>Cancel</button>}
 </div>;
}
