import React,{useState} from 'react';
export const aircraftProfiles={kc46a:{designation:'KC-46A PEGASUS',background:'kc46a-f22-background.webp'}} as const;
export function MissionHero({expanded,onToggle,onResearch,aircraft='kc46a'}:{expanded:boolean;onToggle:()=>void;onResearch:()=>void;aircraft?:keyof typeof aircraftProfiles}){
 const profile=aircraftProfiles[aircraft];
 const [brandUnavailable,setBrandUnavailable]=useState(false);
 const [artUnavailable,setArtUnavailable]=useState(false);
 const root=import.meta.env.BASE_URL+'hero/';
 return <section className={'hero mission-hero layered-hero '+(expanded?'':'hero-collapsed')}>
   {expanded&&!artUnavailable&&<img className="hero-aircraft-background" src={root+profile.background} alt="" onError={()=>setArtUnavailable(true)}/>}
   <button type="button" className="hero-toggle" aria-expanded={expanded} onClick={onToggle}>{expanded?'− Collapse':'+ Expand'}</button>
   {expanded?<div className="hero-branding">
     {!brandUnavailable?<img className="hero-brand-art" src={root+'navigator-branding.png'} alt="U.S. Air Force — Technical Publications Navigator" onError={()=>setBrandUnavailable(true)}/>:<div className="hero-brand-fallback"><img src={root+'usaf-horizontal-white.png'} alt="U.S. Air Force"/><strong>TECHNICAL<br/>PUBLICATIONS<br/>NAVIGATOR</strong><i/></div>}
     <div className="hero-aircraft-name">{profile.designation}</div><div className="hero-tagline">TECHNICAL DATA · MAINTENANCE · OPERATIONS · ENGINEERING</div>
     <h1 className="hero-accessible-title">Discover. Understand. Verify.</h1>
     {artUnavailable&&<small className="hero-art-status">Aircraft artwork pending asset installation</small>}
   </div>:<div className="hero-compact"><strong>{profile.designation}</strong><h1>Discover. Understand. Verify.</h1></div>}
   {expanded&&<nav className="hero-actions" aria-label="Mission workflow"><a href="#/browse">Discover publications</a><a href="#/browse?category=SIMR">Inspect technical sources</a><button onClick={onResearch}>Find supporting evidence</button></nav>}
 </section>
}
