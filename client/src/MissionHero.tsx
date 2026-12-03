import React,{useState} from 'react';
export const aircraftProfiles={kc46a:{designation:'KC-46A PEGASUS',background:'kc46-hero.webp'}} as const;
export function MissionHero({expanded,onToggle,controls,aircraft='kc46a'}:{expanded:boolean;onToggle:()=>void;controls:React.ReactNode;aircraft?:keyof typeof aircraftProfiles}){
 const profile=aircraftProfiles[aircraft];
 const [brandUnavailable,setBrandUnavailable]=useState(false),[artUnavailable,setArtUnavailable]=useState(false);
 const root=import.meta.env.BASE_URL+'hero/';
 return <header className={'mission-hero layered-hero '+(expanded?'hero-expanded':'hero-collapsed')} aria-label="Mission header">
   {expanded&&!artUnavailable&&<img className="hero-aircraft-background" src={root+profile.background} alt="" onError={()=>setArtUnavailable(true)}/>}
   {expanded?<div className="hero-branding"><a href="#/" aria-label="Technical Publications Navigator home">
      {!brandUnavailable?<img className="hero-brand-art" src={root+'Logo.png'} alt="U.S. Air Force — Technical Publications Navigator — KC-46A Pegasus" onError={()=>setBrandUnavailable(true)}/>:<div className="hero-brand-fallback"><img src={root+'usaf-horizontal-white.png'} alt="U.S. Air Force"/><strong>TECHNICAL<br/>PUBLICATIONS<br/>NAVIGATOR</strong><i/><span>{profile.designation}</span></div>}
   </a>{artUnavailable&&<small className="hero-art-status">Aircraft artwork unavailable</small>}</div>:<div className="hero-compact"><a className="compact-wordmark" href="#/" aria-label="Technical Publications Navigator home"><small>U.S. AIR FORCE</small><b>TECHNICAL PUBLICATIONS<br/>NAVIGATOR</b></a><div className="compact-aircraft"><strong>{profile.designation}</strong><small>Technical Library</small></div></div>}
   <h1 className="hero-accessible-title">Discover. Understand. Verify.</h1>
   {controls}
   <button type="button" className="hero-toggle" aria-expanded={expanded} onClick={onToggle}>{expanded?'⌃ Collapse hero':'⌄ Expand hero'}</button>
 </header>
}
