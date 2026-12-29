(()=>{
const pilots=PILOT_CATALOG.filter(p=>p.gis.length&&p.routes.length)
const legacy=['gi','ringkasan','ruptl','lahan','validasi','ranking','tindak','master','unggah','laporan','bantuan']
let national=false
window.simulationMode=false
const mode=$('simulation')
try{window.simulationMode=sessionStorage.getItem('georensis-simulation')==='on'}catch{}
mode.checked=window.simulationMode
const title=p=>p.gis[0].name.replace('Gardu Induk ','GI ')
const showMode=()=>{
 document.body.classList.toggle('pilot-mode',!window.simulationMode)
 document.body.classList.toggle('sim-mode',window.simulationMode)
 for(const id of legacy)document.querySelectorAll('[data-page="'+id+'"]').forEach(b=>b.classList.add('legacy-only'))
 $('modeBadge').textContent=window.simulationMode?'PoC · Simulasi':'PoC · Data pilot'
 $('topTitle').textContent=window.simulationMode?'Georensis · Simulasi':'Georensis · GI Prioritas'
}
showMode()
window.priorityNavigate=id=>{
 if(!window.simulationMode&&legacy.includes(id))id='peta'
 if(id!=='peta')map.closePopup()
 if(id==='peta'&&!national){S.level=1;S.gi=null;S.land=null;S.prov=null}
 if(id==='dpt'&&window.focusPilot)window.setDptPilot(window.focusPilot)
 if(id==='alokasi'&&!window.focusPilot)window.focusPilot=ACTIVE_PILOT.id
 if(id==='alokasi'&&window.focusPilot&&window.focusPilot!==ACTIVE_PILOT.id){
   ACTIVE_PILOT=PILOT_CATALOG.find(p=>p.id===window.focusPilot)
   PP=ppStates.get(ACTIVE_PILOT.id)||ppNewState()
   ppStates.set(ACTIVE_PILOT.id,PP)
 }
 return id
}
mode.onchange=()=>{
 window.simulationMode=mode.checked
 try{sessionStorage.setItem('georensis-simulation',mode.checked?'on':'off')}catch{}
 document.querySelectorAll('.legacy-only').forEach(b=>b.hidden=false)
 national=false
 for(const [id,s] of ppStates)if(s.transfer)ppStates.set(id,s.original)
 PP=ppStates.get(ACTIVE_PILOT.id)
 showMode()
 goPage(['compare','beranda','dpt'].includes(S.page)?S.page:'peta')
}
window.renderPriority=()=>{
 Object.assign(S,{level:1,tab:'map',gi:null,land:null,prov:null})
 for(const node of [document.body,$('body')])node.classList.remove('lvl2','lvl3')
 $('map').parentElement.classList.remove('showing-table')
 for(const id of ['routeTools','listBtn','hint','tabview'])$(id).style.display='none'
 $('stepNo').textContent='1'
 $('topCrumbs').textContent='Indonesia   /   GI prioritas'
 $('h1').textContent='Peta GI prioritas'
 $('h1sub').textContent='Lokasi GI dari OpenStreetMap · Data parsial. Situbondo belum memiliki GI teridentifikasi dalam data pilot.'
 $('rhs').innerHTML=window.simulationMode?'<button class="btn" id="legacyMap">Peta simulasi nasional</button>':''
 if($('legacyMap'))$('legacyMap').onclick=()=>{national=true;go(1)}
 $('tabFilters').replaceChildren()
 $('tabbar').hidden=false
 $('tabMeta').textContent='Pilih GI untuk melihat lahan dan koridor'
 $('tabs').innerHTML=pilots.map(p=>`<button class="btn" data-focus="${p.id}">${title(p)} · ${p.candidates.length} area</button>`).join('')
 $('stats').style.display=''
 $('stats').innerHTML=`<div><b>${pilots.length}</b><small>GI prioritas</small></div><div><b>${pilots.reduce((n,p)=>n+p.candidates.length,0)}</b><small>Area indikatif</small></div><div><b>${pilots.reduce((n,p)=>n+p.routes.length,0)}</b><small>Koridor model</small></div>`
 const legend=$('mlegend')
 legend.hidden=false
 legend.className='mlegend national'
 legend.innerHTML='<details class="legend" open><summary>Legenda GI</summary><div class="li"><span class="kd" style="background:#d38a18"></span>Prioritas · data parsial</div><small>Lokasi OSM, belum diverifikasi PLN</small></details>'
 LG.clearLayers()
 map.closePopup()
 map.stop()
 map.invalidateSize()
 const points=[]
 for(const p of pilots){
  const g=p.gis[0],point=g.coordinates.slice().reverse()
  points.push(point)
  const marker=L.marker(point,{title:title(p),keyboard:true,icon:L.divIcon({className:'priority-marker',iconSize:[20,20],html:'<span></span>'})}).addTo(LG)
  marker.bindTooltip(title(p),{permanent:true,direction:p.id==='pringgabaya'?'left':'right',className:'priority-label'})
  const show=()=>{
   window.focusPilot=p.id
   const s=window.pilotSnapshot(p.id)
   const card=document.createElement('div')
   const assessed=s.target?p.candidates.map(c=>window.dptAssessment(p,c)):[]
   const enough=assessed.filter(c=>c.full&&c.siteEligible).length
   const physical=s.target?enough+' dari '+p.candidates.length+' area memenuhi batas fisik DPT dan luas target.':'Periksa kembali parameter DPT.'
   const capacity=s.capacity===''?'Belum diketahui':s.capacity+' MW ('+(s.simulation?'simulasi':'input pengguna')+')'
   card.innerHTML=`<strong>${title(p)} · ${g.kv} kV</strong><p>${p.candidates.length} area · ${p.routes.length} alternatif jalur</p><p>${physical}</p><p>${s.scenario} · Target ${s.target?nf(+s.target,3):'—'} MWac<br>Kapasitas injeksi · ${capacity}</p><button class="btn pri">Bandingkan Lahan dan GI</button> <button class="btn" style="margin-top:6px" data-page="dpt">Program dan Penjajakan DPT</button>`
   card.querySelector('button').onclick=()=>window.openComparison(p.id)
   card.querySelector('[data-page]').onclick=e=>{e.stopPropagation();goPage('dpt')}
   L.popup({maxWidth:280,autoPanPadding:[35,70]}).setLatLng(point).setContent(card).openOn(map)
  }
  marker.on('click',show)
  $('tabs').querySelector('[data-focus="'+p.id+'"]').onclick=show
 }
 const fit=()=>{if(S.page!=='peta'||national)return
  map.invalidateSize({pan:false})
  map.fitBounds(points,{paddingTopLeft:[105,115],paddingBottomRight:[110,135],maxZoom:7,animate:false})
 }
 fit()
 requestAnimationFrame(fit)
}
window.showPriority=()=>!national
document.addEventListener('click',e=>{
 if(e.target.closest('[data-page="peta"]'))national=false
},true)
})()
