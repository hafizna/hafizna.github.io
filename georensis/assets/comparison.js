(()=>{
const regionNames={kupang:'Kupang',jeneponto:'Jeneponto',pringgabaya:'Pringgabaya',situbondo:'Situbondo'}
const pilots=PILOT_CATALOG.filter(p=>p.routes.length)
const panel=document.createElement('div')
const root=panel.attachShadow({mode:'open'})
const labels=['Lahan','Surya','Jalur','Grid','Biaya']
const weights=[25,15,20,25,15]
const gi=pilots.map(p=>p.gis[0])
const demoGI={id:'demo-bolok',name:'Demo B',coordinates:[123.552,-10.222]}
gi.push(demoGI)
const demoRoutes=pilots[0].routes.map(r=>{
 const [x,y]=demoGI.coordinates,[u,v]=r.pts.at(-1)
 const pts=[[x,y],r.method==='sutt'?[u,(y+v)/2]:[(x+u)/2,v],[u,v]]
 const distance=([a,b],[c,d])=>111.2*Math.hypot((a-c)*.984,b-d)
 return {...r,id:r.id+'-demo',giId:demoGI.id,pts,straightKm:distance(pts[0],pts[2]),km:distance(pts[0],pts[1])+distance(pts[1],pts[2])}
})
function mapView(p,r){
 const [x,y,X,Y]=p.bbox
 const point=([a,b])=>[640*(a-x)/(X-x),420*(Y-b)/(Y-y)]
 const path=coords=>'M'+coords.map(c=>point(c).map(v=>v.toFixed(1)).join(',')).join('L')
 function shape(g){
 if(g.type==='LineString')return path(g.coordinates)
 if(g.type==='Polygon'||g.type==='MultiLineString')return g.coordinates.map(path).join('')
 return g.coordinates.flat().map(path).join('')
 }
 const [a,b]=point(r.pts[0])
 return `<svg viewBox="0 0 640 420" style="width:100%;background:#e7eee9;border-radius:10px" aria-label="Koridor ${r.id}">
 <path d="${p.roads.map(v=>shape(v.geometry)).join('')}" stroke="#bdcfc9" fill="none"/>
 ${p.candidates.map(c=>`<path data-site="${c.id}" style="cursor:pointer" fill="${c.id===r.candidateId?'#138767':'#a8d8bd'}" stroke="#478674" fill-rule="evenodd" d="${shape(c.geometry)}"><title>${c.id}</title></path>`).join('')}
 <path pointer-events="none" d="${path([r.pts[0],r.pts.at(-1)])}" stroke="#34485f" stroke-dasharray="6 5" stroke-width="2"/>
 <path pointer-events="none" d="${path(r.pts)}" stroke="#df6722" fill="none" stroke-width="4"/>
 <circle cx="${a}" cy="${b}" r="8" fill="#142f49" stroke="white" stroke-width="3"/>
 <text x="${a>460?a-130:a+12}" y="${b-8}" font-size="18" font-weight="bold">${name(gi.find(g=>g.id===r.giId))}</text></svg>`
}
const name=g=>g.name.replace('Gardu Induk ','')
const rules=[
 ['area','Luas min. (ha)',30,(r,x)=>r.area>=x],
 ['slope','Lereng rata-rata maks. (°)',10,(r,x)=>r.slope<=x],
 ['ghi','GHI min. (kWh/m²/hari)',5.5,(r,x)=>r.ghi>=x],
 ['km','Trase maks. (km)',5,(r,x)=>r.km<=x],
 ['cost','Koneksi maks. (Rp miliar)',30,(r,x)=>r.cost<=x]
]
const guides=[
 'Lereng rata-rata 45%, lereng maksimum 15%, akses jalan 20%, tutupan terbuka 20%. Lebih landai dan dekat jalan lebih baik.',
 'GHI regional dari 4 hingga 6 kWh/m²/hari. Radiasi lebih tinggi mendapat skor lebih besar.',
 'Panjang trase dibagi jarak lurus. Rasio 1× mendapat 100, 2× atau lebih mendapat 0.',
 'Sisa kapasitas GI setelah proyek dibagi target. Sisa sebesar target atau lebih mendapat 100.',
 'Biaya jalur dan pekerjaan GI per MWac. Skor turun dari 100 ke 0 antara Rp0 dan Rp15 miliar/MWac.'
]
let ranked=false
root.innerHTML=`<style>[hidden]{display:none!important}button:disabled{opacity:.75;cursor:not-allowed}
*{box-sizing:border-box}main{font:14px/1.5 Inter,sans-serif;color:#183b39;margin:auto;max-width:1440px;padding:24px 4%}header,nav,.line{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header{font:600 14px Inter,sans-serif;background:#103d39;color:white;padding:16px 4%;letter-spacing:.035em}
section,details{background:white;border:1px solid #dae4e1;border-radius:14px;padding:18px;margin:14px 0}
h1{font-size:clamp(23px,4vw,34px);letter-spacing:-.025em;margin:4px 0}h3,p{margin:5px 0}small,label,summary{font-size:13px;color:#496561}button,select,input{border:1px solid #c9d9d5;background:white;padding:9px;border-radius:7px;font:inherit;color:inherit}button,summary,select{cursor:pointer}button{background:#126b5b;color:white;border:none;padding:10px 15px}button:hover{background:#23524c}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px}input,select{width:100%;display:block;margin-top:6px;accent-color:#107968}input[type=range]{padding:0}strong{color:#087461}em{font:600 12px Inter,sans-serif;background:#fff1d3;color:#885500;border-radius:6px;padding:6px}
table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:13px;font-variant-numeric:tabular-nums}td,th{text-align:right;padding:12px 9px;border-bottom:1px solid #e4eeeb}th{background:#edf4f2;position:sticky;top:0}td:nth-child(2),th:nth-child(2){text-align:left}tbody tr{cursor:pointer}tr:hover,tr.active{background:#e3f5ee}i{display:block;height:4px;margin-top:5px;background:#dcece7;border-radius:4px}b{color:#0a7764}.warn{color:#a45221}#detail{background:#123e3b;color:white;padding:16px;border-radius:10px;margin:12px 0}#detail small{color:#c0ded8}#detail h3{color:#aaf2cd}a{color:#126b5b}
main{padding-top:14px}section{margin:10px 0;padding:14px}details{padding:9px 14px;margin:10px 0}summary{font-weight:600}#map svg{max-height:325px}#map small{display:block}header{padding-block:10px}h1{font-size:27px;font-weight:650}h3,th,b{font-weight:600} main{padding:0;color:var(--ink)}section,details,select,input,th{background:var(--surface);border-color:var(--line);color:var(--ink)}th{background:var(--surface2)}nav button{background:var(--surface);border:1px solid var(--line);color:var(--blue2);font-weight:600}nav button:hover,tr.active,tr:hover{background:var(--surface2)}#save{background:var(--blue2);color:white}h1{margin-top:18px}label,small,summary{color:var(--muted)}b,strong,a{color:var(--blue2)}#context{font-size:13px} input[type=checkbox]{width:16px;height:16px;display:inline-block;vertical-align:middle;margin:0 6px 0 0}input:disabled{opacity:.45}#population div{border-left:3px solid #a4c7c2;padding-left:12px}#population strong{font-size:24px;display:block}#population div:last-child{border-color:#126b5b}.criteria label{font-weight:600;color:var(--ink)}.criteria small{display:block;margin-top:8px;font-size:12px}.criteria{margin:16px 0}.criteria input[type=range]{margin-top:12px}#run{background:#1455a3}#run:disabled{background:#627489}#reset{background:var(--surface2);color:var(--blue2)}#explain{margin:10px 0;color:var(--ink2)}#tableBox{overflow:auto;max-height:55vh}#tableBox:not(.ranked) :is(th,td):first-child, #tableBox.ranked .raw,#tableBox:not(.ranked) :is(th,td):nth-child(n+13):not(:last-child){display:none}#tableBox:not(.ranked) td:nth-child(2){font-weight:600} </style>
<main><nav><div class="line"><button id="home">Beranda</button><button id="program">Program DPT</button><button id="national">Peta GI</button><button id="portfolio">Buka alokasi wilayah</button></div><button id="save">Unduh hasil ↓</button></nav>
<h1>Perbandingan Lahan dan GI</h1>
<p id="context"></p>
<section><h3>1. Populasi dan target proyek</h3><div id="population" class="grid" style="margin:14px 0"></div><div class="grid"><label>Wilayah<select id="area"><option value="">Semua Wilayah</option>${PILOT_CATALOG.map(p=>`<option value="${p.id}">${regionNames[p.id]}</option>`).join('')}</select></label><label>Target MWac<input id="mw" type="number" min="0.01" step="any" value="5"></label><label>Tahun COD<select id="year"><option>2028</option><option>2030</option><option>2035</option></select></label>
<label>Kondisi<select id="state"><option>Normal</option><option>N-1</option></select></label>
<label id="extraGI">Alternatif Kupang<select id="demo"><option value="">GI pilot saja</option><option value="yes">+ GI B sintetis</option></select></label></div>
<p><small id="modeNote"></small></p>
<details><summary>Kapasitas GI dan Asumsi Biaya</summary><div class="line"><h3>Skenario Interkoneksi</h3><em id="source">Simulasi • kapasitas dan tarif ilustratif</em></div>
<div class="grid">

${gi.map((g,i)=>`<label id="label${i}">GI ${name(g)} · MW<input type="number" min="0" step="any" id="g${i}" placeholder="Belum diketahui" value="${[12,4,7,15][i]}"></label>`).join('')}</div>
<small>Kapasitas injeksi tersisa untuk tahun dan kondisi studi yang sama. Kosongkan jika belum diketahui. Tidak ada persetujuan interkoneksi.</small>
<details><summary>Impor Kapasitas dan Pengaturan Tarif Koneksi</summary>
<p>CSV hanya berlaku untuk wilayah, tahun dan kondisi aktif. Gunakan templat sesuai wilayah. CSV dengan kolom gi_id,mw,referensi,tanggal (YYYY-MM-DD). Gunakan titik desimal dan teks tanpa koma. GI tanpa nilai tetap perlu verifikasi. Data impor belum diautentikasi.</p>
<a id="tpl" download="template.csv">Unduh template CSV</a><input type="file" id="file" accept=".csv"><p id="info"></p>
<div class="grid">${['SUTT','SKTT'].map((v,i)=>`<label>${v} · Rp miliar/km<input type="number" min="0.01" step="any" id="${v}" value="${i?12:4}"></label>`).join('')}</div></details>
<details><summary>Biaya proyek & energi · asumsi demo</summary><div class="grid">
${[['epc','EPC & sipil · miliar/MWp',10],['land','Tanah · juta/ha',200],['works','GI & penguatan · miliar',5],['opex','OPEX tahunan · % CAPEX',1.5],['rate','Diskonto riil %',8],['loss','Curtailment %',0]].map(([id,l,v])=>`<label>${l}<input id="${id}" type="number" min="0" max="${['loss','rate','opex'].includes(id)?99:1000000}" value="${v}" step="any"></label>`).join('')}</div>
<p>Harga DPT memakai seluruh bidang, termasuk nilai kini jika disewa. Tanpa harga DPT, estimasi memakai luas bruto yang dibutuhkan dan tarif asumsi. Biaya mencakup tanah, EPC, jalur dan GI. LCOE sederhana selama 25 tahun memakai biaya modal tahunan setara ditambah OPEX dibagi produksi neto konstan. PR 80%, tanpa degradasi, pajak atau biaya ROW. Semua biaya dalam rupiah.</p></details>
</details></section>
<section><div class="line"><h3>2. Saring opsi</h3><button id="reset">Atur ulang filter dan bobot</button></div>
<small>Centang batas yang ingin dipakai. Opsi harus memenuhi semua filter aktif. Luas efektif dan kapasitas GI tetap wajib untuk masuk peringkat.</small>
<div class="grid criteria">${rules.map(([id,l,v])=>`<div><label><input type="checkbox" id="use-${id}">${l}</label><input aria-label="${l}" type="number" min="0" step="any" id="limit-${id}" value="${v}" disabled></div>`).join('')}
<label>Jenis jalur<select id="routeType"><option value="">Semua jalur</option><option>SUTT</option><option>SKTT</option></select></label></div>
<div id="explain" aria-live="polite"></div></section>
<section><h3>3. Atur bobot penilaian</h3>
<small>Bobot mengatur pengaruh tiap skor terhadap peringkat. Matikan kriteria untuk mengabaikan skornya. Bobot aktif dibagi total bobot sehingga jumlahnya 100%. Sebagai contoh, skor 80 dengan bobot 25% menyumbang 20 poin.</small>
<div class="grid criteria">${labels.map((l,i)=>`<div><label><input type="checkbox" id="on${i}" checked>${l} <b id="v${i}"></b></label><input aria-label="Bobot ${l}" id="w${i}" type="range" value="${weights[i]}"><small>${guides[i]}</small></div>`).join('')}</div>
<div class="line"><small id="why"></small><button id="run">Hitung peringkat</button></div></section>
<section><div class="line"><h3 id="count"></h3><small>Pilih baris untuk melihat peta dan rincian</small></div>
<div id="inspection" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px;align-items:center;margin:14px 0"><div id="map"></div><div><div id="detail"></div><div id="sensitivity"></div></div></div><div id="tableBox"><table><thead><tr>${['#','Area → GI','Tipe','Lurus km','Rute km','Sisa MW','CAPEX (Miliar)','Rp/kWh','Luas ha','Lereng °','GHI','Koneksi (Miliar)',...labels,'Skor','Status'].map((v,i)=>'<th class="'+(i>=8&&i<12?'raw':'')+'">'+v+'</th>').join('')}</tr></thead><tbody></tbody></table></div></section>
<details><summary>Metode, asumsi & batas penggunaan</summary>
<p>Ambang demo, semua skor dibatasi 0–100. Lahan memakai 45% lereng rata-rata (0–15°), 15% lereng maksimum (0–30°), 20% jarak jalan (0–2 km) dan penalti 20 poin untuk proporsi selain semak, rumput dan tanah terbuka (WorldCover 20/30/60), makin kecil makin baik. Luas efektif, rasio DC/AC, kebutuhan lahan, GHI minimum, lereng maksimum dan akses jalan mengikuti Program DPT. Surya memakai GHI regional 4–6 kWh/m²/hari.</p>
<p>Jalur menilai deviasi dari garis lurus (1× terbaik, 2× terendah). Biaya koneksi adalah tarif per km × panjang trase ditambah pekerjaan GI, dibagi target untuk penilaian (0–15 miliar Rp/MW). Grid memakai margin terhadap target, jenuh ketika sisa sama dengan target. Bobot dinormalisasi otomatis. Sisa MW dihitung setelah proyek.</p>
<p>PLTS darat saja. Bidang di perairan atau dalam sekitar 55 m dari garis air GSHHS (Wessel & Smith) disisihkan. Batas ini asumsi demo, bukan sempadan resmi. Hanya screening awal. Belum mencakup legalitas, ROW, crossing, validasi harga lahan atau bay. N-1 dan curtailment hanya input. Kapasitas berasal dari input pengguna atau simulasi. Skenario terpisah dari modul alokasi dan hilang saat reload.</p></details></main>`
const $=id=>root.getElementById(id)
const clip=x=>Math.max(0,Math.min(100,x))
const fmt=x=>x==null?'—':x.toFixed(2)
let selected,report,refs=gi.map(()=> 'Simulasi')
const scenarios=new Map(Object.entries({
 '2028 / N-1':[4,2,3,9],
 '2030 / Normal':[22,8,12,18],
 '2030 / N-1':[13,5,6,10],
 '2035 / Normal':[36,14,20,30],
 '2035 / N-1':[21,9,12,17]
}).map(([key,values])=>[key,{values,refs:gi.map(()=>'Simulasi'),source:'Simulasi • kapasitas dan tarif ilustratif'}]))
scenarios.set('2028 / Normal',{values:[12,4,7,15],refs,source:'Simulasi • kapasitas dan tarif ilustratif'})
const scenarioKey=()=>$('year').value+' / '+$('state').value
const key=()=> (window.simulationMode?'':'pilot:')+scenarioKey()
let current=null
function switchCase(){
 if(current)scenarios.set(current,{values:gi.map((_,i)=>$('g'+i).value),refs,source:$('source').textContent})
 current=key()
 const entry=scenarios.get(current)
 refs=entry?.refs||gi.map(()=>'Belum diketahui')
 gi.forEach((_,i)=>$('g'+i).value=entry?.values[i]??'')
 $('source').textContent=entry?.source||'Kapasitas belum diisi'
 $('info').textContent=refs.join(' • ')
}
function inScope(i){
 const area=$('area').value
 if(i===gi.length-1)return window.simulationMode&&$('demo').value==='yes'&&(!area||area==='kupang')
 return !area||pilots[i].id===area
}
function studyGis(){return gi.filter((g,i)=>g!==demoGI&&inScope(i))}
function syncScope(){
 const area=$('area').value
 const active=studyGis()
 gi.forEach((g,i)=>{
   $('label'+i).hidden=!inScope(i)
   $('g'+i).disabled=!inScope(i)
 })
 const available=active.filter(g=>$('g'+gi.indexOf(g)).value!=='')
 $('context').textContent=area==='situbondo'?'Situbondo belum memiliki GI dan area pilot. Pilih wilayah lain untuk membandingkan opsi.':
   (area?regionNames[area]+' · '+active.map(g=>'GI '+name(g)).join(', '):'Semua Wilayah')+' · '+scenarioKey()+' · Target '+($('mw').value?Number($('mw').value).toLocaleString('id-ID',{maximumFractionDigits:3}):'—')+' MWac'
 $('source').textContent=active.length?available.length+' dari '+active.length+' GI pilot terisi':'Belum ada GI'
 $('info').textContent=available.map(g=>'GI '+name(g)+' · '+refs[gi.indexOf(g)]).join(' | ')
 $('tpl').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['gi_id,mw,referensi,tanggal',...active.map(g=>g.id+',,,')].join('\n'))
 $('file').disabled=!active.length
 $('tpl').hidden=!active.length
 $('modeNote').textContent=window.simulationMode?'Mode simulasi aktif. Kapasitas contoh dan biaya bersifat ilustratif.':'Kapasitas GI berasal dari input pengguna dan belum diverifikasi. Biaya merupakan asumsi.'
}
function syncTarget(){
 try{$('mw').value=window.programBasis().mwac}catch{$('mw').value=''}
}
function draw(){
 if(current!==key())switchCase()
 if(!window.simulationMode)$('demo').value=''
 $('extraGI').hidden=!window.simulationMode||($('area').value!==''&&$('area').value!=='kupang')
 syncScope()
 $('map').replaceChildren()
 $('sensitivity').replaceChildren()
 const target=$('mw').valueAsNumber
 let basis
 try{basis=window.programBasis()}catch{}
 if(basis)$('context').textContent+=' · DC/AC '+basis.dcAcRatio+' · Lahan efektif '+fmt(basis.usableFraction*100)+'% · '+basis.haPerMwp+' ha/MWp'
 const active=rules.filter(([id])=>{
   $('limit-'+id).disabled=!$('use-'+id).checked
   return $('use-'+id).checked
 })
 const w=labels.map((_,i)=>{
   $('w'+i).disabled=!$('on'+i).checked
   return $('w'+i).disabled?0:+$('w'+i).value
 }),sum=w.reduce((a,b)=>a+b)
 w.forEach((v,i)=>$('v'+i).textContent=sum?(100*v/sum).toFixed(1)+'%':'—')
 const body=root.querySelector('tbody')
 body.replaceChildren()
 $('portfolio').disabled=true
 $('save').disabled=true
 $('count').textContent=''
 $('inspection').hidden=true
 $('tableBox').classList.remove('ranked')
 $('population').replaceChildren()
 $('explain').textContent=''
 $('run').disabled=true
 $('portfolio').textContent='Alokasi'
 $('why').textContent='Periksa nilai filter, target, kapasitas dan biaya.'
 if(!basis||Math.abs(basis.mwac-target)>1e-7){$('why').textContent='Periksa target dan parameter Program DPT.';return}
 if([...root.querySelectorAll('[type=number]:not(:disabled)')].some(el=>!el.validity.valid||(!el.id.startsWith('g')&&!el.value))){
 $('why').textContent='Masukkan target dan tarif positif, kapasitas serta batas filter nonnegatif.';return}
 const population=[]
 pilots.forEach((p,i)=>{
 if($('area').value&&$('area').value!==p.id)return
 for(const r of (i===0&&$("demo").value?[...p.routes,...demoRoutes]:p.routes)){
 const c=p.candidates.find(v=>v.id===r.candidateId),g=gi.find(v=>v.id===r.giId)
 const cap=$('g'+gi.indexOf(g)).value
 const margin=cap===''?null:Number((cap-target).toFixed(9))
 const physical=window.dptAssessment(p,c)
 const max=physical.maxMWac
 const type=r.method.toUpperCase(),cost=r.km*+$(type).value + +$('works').value
 const open=[20,30,60].reduce((n,k)=>n+(c.coverShares[k]||0),0)
 const val=id=>+$(id).value
 const landCost=physical.landPV??basis.requiredGrossHa*val('land')/1000
 const capex=cost+basis.mwp*val('epc')+landCost
 const rate=val('rate')/100
 const energy=basis.mwp*p.ghi*365*.8*(1-val('loss')/100)
 const lcoe=capex*1e6*((rate?rate/(1-(1+rate)**-25):1/25)+val('opex')/100)/energy
 const parts=[clip(45*clip(100-c.meanSlope*100/15)/100+15*clip(100-c.maxSlope*100/30)/100+20*clip(100-c.roadMeters/20)/100+.2*open),clip((p.ghi-4)*50),clip(100*(2-r.km/r.straightKm)),margin===null?null:clip(100*margin/target),clip(100*(1-cost/target/15))]
 const issues=[...physical.reasons]
 if(c.blocked||!physical.full)issues.push('Lahan terbatas')
 if(margin===null)issues.push('Cek kapasitas')
 else if(margin<0)issues.push('GI kurang')
 const score=!ranked||issues.length?null:parts.reduce((a,v,j)=>a+v*w[j],0)/sum
 population.push({landCost,offer:physical.offerPrice==null?'Asumsi harga per ha':physical.offerMode+' DPT · seluruh bidang'+(physical.synthetic?' · harga simulasi':''),eligible:!issues.length,capex,energy,lcoe,open,maxSlope:c.maxSlope,id:r.id,site:c.id,gi:name(g),type,straight:r.straightKm,km:r.km,margin,parts,score,status:issues.join(' · ')||'Lolos awal',max,cost,ghi:p.ghi,slope:c.meanSlope,road:c.roadMeters,area:c.areaHa,source:refs[gi.indexOf(g)]})
 }})
 const method=$('routeType').value
 const rows=population.filter(r=>(!method||r.type===method)&&active.every(([id,,,pass])=>pass(r,$('limit-'+id).valueAsNumber)))
 const sites=list=>new Set(list.map(r=>r.site)).size
 const ok=rows.filter(r=>r.eligible)
 const pending=rows.filter(r=>r.status==='Cek kapasitas').length
 const blocked=rows.length-ok.length-pending
 const metrics=[['Lahan dalam wilayah',sites(population)],['GI tujuan',new Set(population.map(r=>r.gi)).size],['Opsi jalur awal',population.length],['Lahan setelah filter',sites(rows)],['Opsi siap dinilai',ok.length]]
 $('population').innerHTML=metrics.map(([label,n])=>`<div><strong>${n}</strong><small>${label}</small></div>`).join('')
 $('explain').textContent=`${population.length} opsi awal − ${population.length-rows.length} tersaring = ${rows.length} tersisa. ${blocked} tidak memenuhi syarat, ${pending} menunggu data GI, ${ok.length} siap dinilai.`
 // Largest target any option could carry, given both its land and the remaining GI capacity.
 const largest=Math.floor(100*Math.max(0,...rows.map(r=>Math.min(r.max||0,r.margin===null?Infinity:r.margin+target)))+1e-6)/100
 const tooBig=largest>0&&target>largest
 $('run').disabled=!sum||!ok.length
 $('run').textContent=ranked?'Kembali ke daftar awal':'Hitung peringkat ('+ok.length+')'
 $('why').textContent=!rows.length?'Tidak ada opsi yang sesuai. Longgarkan filter.':!sum?'Aktifkan minimal satu kriteria dengan bobot positif.':!ok.length?(tooBig?'Target '+fmt(target)+' MWac melebihi batas lahan atau GI di semua opsi. Turunkan target ke '+fmt(largest)+' MWac atau kurang.':pending?'Isi kapasitas GI atau aktifkan Mode simulasi.':'Periksa target MWac dan batas lahan atau GI.'):ranked?'Peringkat berdasarkan skor gabungan dari 100.':'Daftar masih diurutkan berdasarkan ID lahan.'
 $('count').textContent=ranked?'Peringkat · '+ok.length+' opsi':rows.length+' opsi '+(pending===rows.length&&pending?'menunggu data kapasitas GI':'setelah filter')
 if(!rows.length){$('tableBox').hidden=true;return}
 $('tableBox').hidden=false
 rows.sort((a,b)=>(ranked?(b.score??-1)-(a.score??-1):0)||a.site.localeCompare(b.site)||a.type.localeCompare(b.type))
 $('tableBox').classList.toggle('ranked',ranked)
 $('inspection').hidden=!selected&&!ranked
 const focus=rows.find(r=>r.id===selected)||rows[0]
 const pilot=pilots.find(p=>p.candidates.some(c=>c.id===focus.site))
 const route=[...pilot.routes,...demoRoutes].find(r=>r.id===focus.id)
 $('map').innerHTML=mapView(pilot,route)+'<small>Utara ↑ · Oranye = trase '+(route.giId===demoGI.id?'sintetis':'model')+' · Putus-putus = lurus · © OpenStreetMap contributors. Klik area hijau.</small>'
 $('map').querySelectorAll('[data-site]').forEach(el=>el.onclick=()=>{selected=rows.find(r=>r.site===el.dataset.site)?.id;draw()})
 const presets={'Bobot aktif':w,'Fokus lahan':[55,15,10,10,10],'Fokus grid':[10,10,15,55,10],'Fokus biaya':[10,10,15,10,55]}
 const sensitivity=(ranked?Object.entries(presets):[]).map(([title,base])=>{
 const weights=base.map((v,i)=>w[i]?v:0)
 const score=r=>r.parts.reduce((n,v,j)=>n+v*weights[j],0)/weights.reduce((a,b)=>a+b)
 const winner=ok.slice().sort((a,b)=>score(b)-score(a))[0]
 return {title,weights,id:winner?.id,top:winner?winner.site+' → '+winner.gi+' '+winner.type+' · '+fmt(score(winner)):'—'}
 })
 $('sensitivity').hidden=!ranked
 $('sensitivity').innerHTML='<h3>Prioritas menurut bobot</h3>'+sensitivity.map(v=>`<div class="line"><small>${v.title}</small><b>${v.top}</b></div>`).join('')+'<small>Profil fokus memberi bobot awal 55 pada kriteria utama. Kriteria nonaktif tetap dikecualikan dan bobot dihitung ulang.</small>'
 $('detail').innerHTML=`<h3>${focus.site} → ${focus.gi} · ${focus.type}　${focus.status}</h3>
 ${fmt(focus.area)} ha · Maks. ${fmt(focus.max)} MWac · Lereng ${fmt(focus.slope)}° · Jalan ${focus.road} m · GHI ${fmt(focus.ghi)} · Koneksi Rp ${fmt(focus.cost)} miliar<br>
 <p>Lereng maks. ${fmt(focus.maxSlope)}° · Semak, rumput & tanah terbuka ${fmt(focus.open)}%</p>
 <p>Tanah Rp ${fmt(focus.landCost)} miliar · ${focus.offer}</p><p>CAPEX Rp ${fmt(focus.capex)} miliar · ${fmt(focus.energy)} MWh/tahun · LCOE Rp ${fmt(focus.lcoe)}/kWh</p>
 <small>${!ranked?'Rincian opsi · peringkat belum dihitung':focus.score===null?'Di luar ranking. Periksa batas lahan dan kapasitas GI.':'Kontribusi poin　'+labels.map((l,i)=>l+' '+fmt(focus.parts[i]*w[i]/sum)).join('　')} </small>`
 rows.forEach((r,j)=>{
 const tr=body.insertRow()
 tr.className=(ranked||selected)&&r===focus?'active':''
 tr.tabIndex=0
 tr.onclick=()=>{selected=r.id;draw()}
 tr.onkeydown=e=>{if(e.key==='Enter')tr.click()}
 tr.innerHTML=`<td>${r.score===null?'—':j+1}</td><td>${r.site} → ${r.gi}</td><td>${r.type}</td><td>${fmt(r.straight)}</td><td>${fmt(r.km)}</td><td>${fmt(r.margin)}</td><td>${fmt(r.capex)}</td><td>${fmt(r.lcoe)}</td>${[r.area,r.slope,r.ghi,r.cost].map(v=>`<td class="raw">${fmt(v)}</td>`).join('')}${r.parts.map((v,index)=>!w[index]?`<td>Nonaktif</td>`:`<td>${v===null?'—':v.toFixed(1)}<i style="background:linear-gradient(to right,#19a47f ${v||0}%,#ddebe6 0)"></i></td>`).join('')}<td><b>${fmt(r.score)}</b></td><td class="${r.score===null?'warn':''}">${r.status}</td>`
 })
 report={basis,region:regionNames[$('area').value]||'Semua Wilayah',capacities:gi.flatMap((g,i)=>inScope(i)?[{giId:g.id,name:g.name,mw:$('g'+i).valueAsNumber,source:refs[i]}]:[]),ranked,metrics,method,filters:Object.fromEntries(active.map(([id])=>[id,+($('limit-'+id).value)])),scenario:current,sensitivity,assumptions:Object.fromEntries([...root.querySelectorAll('input[type=number]:not(:disabled)')].map(el=>[el.id,el.value])),target,weights:Object.fromEntries(labels.map((l,i)=>[l,sum?w[i]/sum:0])),tarifMiliarPerKm:[+$('SUTT').value,+$('SKTT').value],rows}
 $('save').disabled=false
 const chosen=rows.find(r=>r.id===selected)||rows[0]
 $('portfolio').disabled=chosen.id.endsWith('-demo')||chosen.score===null
 $('portfolio').textContent=!ranked?'Alokasi setelah ranking':chosen.id.endsWith('-demo')?'GI sintetis · hanya simulasi':chosen.score===null?'Alokasi tertahan · '+chosen.status:'Alokasi '+chosen.site+' · '+chosen.type
}
$('run').onclick=()=>{
 ranked=!ranked
 selected=null
 draw()
 $('count').scrollIntoView({block:'start'})
}
$('reset').onclick=()=>{
 rules.forEach(([id,,v])=>{$('use-'+id).checked=false;$('limit-'+id).value=v})
 weights.forEach((v,i)=>{$('on'+i).checked=true;$('w'+i).value=v})
 $('routeType').value=''
 ranked=false;selected=null;draw()
}
root.addEventListener('input',e=>{
 ranked=false
 if(e.target.type==='file')return
 if(e.target.id==='mw')window.setProgramMW(e.target.valueAsNumber)
 if(['year','state'].includes(e.target.id))switchCase()
 if(/^g\d/.test(e.target.id)){
 refs[+e.target.id.slice(1)]='Manual'
 $('source').textContent='Kapasitas manual / skenario • tarif asumsi'
 $('info').textContent=refs.join(' • ')
 }
 selected=null;draw()
})
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 const importCase=current,region=$('area').value
 const content=await f.text()
 if(importCase!==current||region!==$('area').value)return
 const [header,...lines]=content.trim().split(/\r?\n/)
 if(header!=='gi_id,mw,referensi,tanggal'||!lines.length)throw Error()
 const data=new Map()
 for(const line of lines){
 const [id,v,ref,date,...extra]=line.split(',').map(s=>s.trim())
 if(extra.length||date===undefined||!studyGis().some(g=>g.id===id)||data.has(id))throw Error()
 if(v&&(!/^\d+(\.\d+)?$/.test(v)||!Number.isFinite(+v)||!ref||!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date))throw Error()
 data.set(id,[v,v?ref+' · '+date:'Belum diketahui'])
 }
 refs=gi.map((g,i)=>{
 if(!studyGis().includes(g))return refs[i]
 const [v,s]=data.get(g.id)||['','Belum diketahui']
 $('g'+i).value=v;return s})
 $('info').textContent=refs.join(' • ')
 $('source').textContent='CSV pengguna • belum diverifikasi • tarif asumsi'
 ranked=false;selected=null;draw()
 }catch{$('info').textContent='CSV ditolak. Periksa ID, duplikasi, MW, referensi dan tanggal. Data lama tetap digunakan.'}
 $('file').value=''
}
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
 a.download='screening-georensis.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const rail=document.getElementById('rail')
const nav=document.createElement('button')
nav.dataset.page='compare'
nav.dataset.label='Bandingkan lahan & GI'
nav.setAttribute('aria-label',nav.dataset.label)
nav.innerHTML=ic('layers')
rail.insertBefore(nav,rail.querySelector('[data-page="peta"]'))
MENU.splice(2,0,['compare',nav.dataset.label,'layers'])
PAGES.compare=()=>'<geo-comparison></geo-comparison>'
customElements.define('geo-comparison',class extends HTMLElement{
 connectedCallback(){syncTarget();ranked=false;selected=null;this.append(panel)
 if(window.focusPilot!==undefined&&$('area').value!==window.focusPilot){
 $('area').value=PILOT_CATALOG.some(p=>p.id===window.focusPilot)?window.focusPilot:''
 selected=null
 }
 draw()}
})
window.pilotSnapshot=id=>{
 if(current!==key())switchCase()
 const idx=pilots.findIndex(p=>p.id===id)
 syncTarget();return {target:$('mw').value,capacity:$('g'+idx).value,scenario:scenarioKey(),source:refs[idx],simulation:window.simulationMode}
}
window.openComparison=(pilotId,target)=>{
 if(pilotId){
   const p=pilots.find(v=>v.id===pilotId)
   if(!p)return
   window.focusPilot=p.id
   $('area').value=p.id
   if(target!=null)$('mw').value=target
   selected=null
 }
 goPage('compare')
}
$('area').addEventListener('change',()=>{window.focusPilot=$('area').value})
$('home').onclick=()=>goPage('beranda')
$('program').onclick=()=>goPage('dpt')
$('national').onclick=()=>document.querySelector('#rail [data-page=peta]').click()
$('portfolio').onclick=()=>{
 if($('portfolio').disabled)return
 const row=report.rows.find(r=>r.id===selected)||report.rows[0]
 const p=pilots.find(p=>p.candidates.some(c=>c.id===row.site))
 const giId=p.routes.find(r=>r.id===row.id).giId
 ppSwitch(p.id,{basis:report.basis,tariffs:report.tarifMiliarPerKm,works:+$('works').value,loss:+$('loss').value,landCost:row.landCost,offer:row.offer,score:row.score,capex:row.capex,site:row.site,giId,type:row.type,target:report.target,capacity:row.margin===null?null:report.target+row.margin,scenario:scenarioKey(),source:(window.simulationMode&&row.source!=='Simulasi'?'Simulasi · ':'')+row.source})
}
if(location.hash==='#compare'&&document.getElementById('demoGate').hidden)openComparison()
})()
