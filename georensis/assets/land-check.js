// Coast rings alternate between land and water. Index by latitude for ray tests.
const landCheck=(()=>{
 const data=atob(coastEncoded),rings=[],bands=new Map()
 let pos=0
 function read(){
   let v=0,shift=0,c
   do{c=data.charCodeAt(pos++);v|=(c&127)<<shift;shift+=7}while(c&128)
   return v
 }
 function delta(){const v=read();return (v>>>1)^-(v&1)}
 const band=y=>Math.floor(y*20)
 while(pos<data.length){
   const n=read(),r=[]
   let x=0,y=0
   for(let i=0;i<n;i++){
     x+=delta();y+=delta()
     const point=[x/1e5,y/1e5]
     r.push(point)
     if(i)for(let k=band(Math.min(r[i-1][1],point[1]));k<=band(Math.max(r[i-1][1],point[1]));k++){
       if(!bands.has(k))bands.set(k,[])
       bands.get(k).push(r[i-1],point)
     }
   }
   rings.push(r)
 }
 const crosses=([x,y],[a,b],[c,d])=>(b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b)
 function dry(p){
   const edges=bands.get(band(p[1]))||[]
   let inside=false
   for(let i=0;i<edges.length;i+=2)if(crosses(p,edges[i],edges[i+1]))inside=!inside
   return inside
 }
 const side=([a,b],[c,d],[x,y])=>(c-a)*(y-b)-(d-b)*(x-a)
 function near([x,y],[a,b],[c,d]){
   const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
   return (x-a-t*u)**2+(y-b-t*v)**2<.0005**2
 }
 function polygon(r){
   if(!r||r.length<3||!r.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=94&&x<=142&&y>=-11.5&&y<=6.5)||!dry(r[0]))return false
   const xs=r.map(p=>p[0]),ys=r.map(p=>p[1])
   const left=Math.min(...xs)-.0005,right=Math.max(...xs)+.0005
   const bottom=Math.min(...ys)-.0005,top=Math.max(...ys)+.0005
   for(let k=band(bottom);k<=band(top);k++){
     const edges=bands.get(k)||[]
     for(let i=0;i<edges.length;i+=2){
       const a=edges[i],b=edges[i+1]
       if(Math.max(a[0],b[0])<left||Math.min(a[0],b[0])>right||Math.max(a[1],b[1])<bottom||Math.min(a[1],b[1])>top)continue
       let enclosed=false
       for(let j=0;j<r.length;j++){
         const c=r[j],d=r[(j+1)%r.length]
         if(crosses(a,c,d))enclosed=!enclosed
         if(Math.max(c[0],d[0])+.0005<Math.min(a[0],b[0])||Math.min(c[0],d[0])-.0005>Math.max(a[0],b[0])||Math.max(c[1],d[1])+.0005<Math.min(a[1],b[1])||Math.min(c[1],d[1])-.0005>Math.max(a[1],b[1]))continue
         if((side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0)||near(a,c,d)||near(b,c,d)||near(c,a,b)||near(d,a,b))return false
       }
       if(enclosed)return false
     }
   }
   return true
 }
 function geometry(g){
   return g.type==='Polygon'?polygon(g.coordinates[0]):g.type==='MultiPolygon'&&g.coordinates.every(p=>polygon(p[0]))
 }
 const site=l=>dry([l.lng,l.lat])&&polygon(l.poly?.map(([y,x])=>[x,y]))
 return {site,geometry,rings,dry}
})()
