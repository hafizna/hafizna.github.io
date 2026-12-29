const PILOT_CATALOG=[KUPANG_PILOT,JENEPONTO_PILOT,PRINGGABAYA_PILOT,SITUBONDO_PILOT];

if(typeof landCheck!=='undefined')for(const p of PILOT_CATALOG){
 p.candidates=p.candidates.filter(c=>landCheck.geometry(c.geometry))
 const kept=new Set(p.candidates.map(c=>c.id))
 p.routes=p.routes.filter(r=>kept.has(r.candidateId))
}
