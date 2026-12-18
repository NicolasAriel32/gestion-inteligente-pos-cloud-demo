const $=s=>document.querySelector(s),cash=v=>'$ '+(v/100).toLocaleString('es-AR',{maximumFractionDigits:2}),pct=n=>(n*100).toLocaleString('es-AR',{maximumFractionDigits:1})+' %',sum=(a,f)=>a.reduce((v,x)=>v+f(x),0)
const names='Cola clásica|Lima limón|Agua mineral|Naranja|Energizante|Jugo naranja|Papas clásicas|Nachos|Maní salado|Pochoclo|Palitos de queso|Pretzels|Alfajor triple|Chocolate|Gomitas|Chicle menta|Bombón|Chupetín|Galletitas cacao|Cookies|Crackers|Obleas|Medialuna|Barra cereal|Leche entera|Yogur frutilla|Manteca|Pan lactal|Queso fresco|Huevos|Yerba mate|Café instantáneo|Azúcar|Té negro|Fideos|Arroz'.split('|')
const base=[1800,1750,1100,1600,2800,1300,1950,2100,1400,1500,1600,1350,1250,1600,850,750,650,400,1700,1900,1400,950,1100,900,2100,1300,2900,3600,4100,2300,3900,5200,1800,2400,1900,2200]
const sizes='500 ml|500 ml|600 ml|500 ml|473 ml|250 ml|85 g|90 g|100 g|80 g|75 g|80 g|70 g|45 g|50 g|14 g|20 g|15 g|118 g|130 g|150 g|75 g|1 un.|25 g|1 L|190 g|200 g|450 g|300 g|6 un.|500 g|100 g|1 kg|25 saq.|500 g|1 kg'.split('|')
const cats=['Bebidas','Snacks','Golosinas','Galletitas','Frescos','Almacén'],brands=['','Sol','Norte','Sur','Río','Campo','Luna','Delta','Pampa']
const shifts=['Luz · Mañana','Mateo · Tarde','Vera · Noche'],methods=['Efectivo','Débito','Crédito','Transferencia']
const ba=()=>new Date(Date.now()-10800000),stamp=()=>ba().toISOString().slice(0,10),dateOf=age=>new Date(Date.parse(stamp())-86400000*age),dayLabel=age=>dateOf(age).toLocaleDateString('es-AR',{timeZone:'UTC',day:'2-digit',month:'short'})
const pad=n=>String(n).padStart(2,'0')
function code(i){let x=String(779000100000+i);return x+((10-[...x].reduce((v,c,j)=>v+Number(c)*(j%2?3:1),0)%10)%10)}
const catalog=Array.from({length:300},(_,id)=>{
 const f=id%36,k=Math.floor(id/36),p=100*Math.round(base[f]*(1+k*.04)),c=Math.round(p*(.54+(id%8)*.035))
 return {id,f,cat:cats[Math.floor(f/6)],name:names[f]+(k?' '+brands[k]:''),size:sizes[f],code:code(id),p,c,stock: id===8?0:id===3?4:id===4?6:id===25?9:id%19===11?3:24+(id*29)%50,exp:f>=24&&f<30?2+id*7%16:35+id%72}
})
function seed(){
 let z=12377
 const rand=()=>((z=z*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rand()*a.length)]
 let data=[]
 for(let age=0;age<730;age++){
  let day=dateOf(age);z=Math.floor(day.getTime()/86400000)*7931+173;let summer=[11,0,1].includes(day.getUTCMonth()),weekend=[5,6].includes(day.getUTCDay())
  let count=Math.floor((weekend?96:68)*(.88+rand()*.24)*(1-age*.00032))
  for(let j=0;j<count;j++){
   let hour=rand()<.48?pick([8,12,17,18,19,20,20,21,22]):Math.floor(rand()*24)
   let minute=Math.floor(rand()*60)
   let shift=hour>=6&&hour<14?0:hour>=14&&hour<22?1:2
   const choose=()=>rand()<.49?Math.floor(rand()*294):pick([0,1,2,4,6,12,13,18,24,25,30,31,summer?2:31,weekend?6:22])
   let ids=new Set([choose()])
   if(rand()<.7)ids.add(choose())
   if(rand()<.32)ids.add(choose())
   for(let [x,y] of [[0,6],[4,12],[31,19],[22,5]])if(ids.has(x)&&rand()<.44)ids.add(y)
   let lines=[...ids].map(id=>{
    let a=catalog[id],q=rand()<.16?2:1
    return {id,q,p:Math.round(a.p*(1-.018*Math.floor(age/30))/100)*100,c:Math.round(a.c*(1-.017*Math.floor(age/30)))}
   })
   let total=sum(lines,l=>l.p*l.q)
   data.push({age,hour,minute,shift,lines,total,pay:{[pick([...methods,methods[0],methods[1]])]:total}})
  }
 }
 return data.filter(t=>t.age>0||t.hour*60+t.minute<=ba().getUTCHours()*60+ba().getUTCMinutes()).sort((x,y)=>x.age-y.age||y.hour-x.hour||y.minute-x.minute)
}
const key='gi.punto24.v1',fresh=()=>({cart:{},holds:[],orders:[],updates:{},promos:{},rules:[true,false,false,false],audit:[],shift:1,closed:[],start:5000000,epoch:0,revision:0,day:stamp(),skipped:false})
let db=fresh(),local=true
try{db=JSON.parse(localStorage.getItem(key))||fresh()}catch{local=false}
const sample=seed(),pairs=[[0,6],[4,12],[31,19],[22,5]],fixedDays=()=>Math.round((Date.parse(stamp())-Date.parse(db.day))/86400000)
let products,rows,stats,links
function refresh(){
 products=catalog.map(x=>({...x,...db.updates[x.id],exp:(db.updates[x.id]?.exp??x.exp)-fixedDays()}))
 rows=db.orders.filter(t=>!t.void).map(t=>({...t,age:Math.round((Date.parse(stamp())-Date.parse(t.date))/86400000)})).concat(sample)
 stats=GI.inventory(products,rows)
 links=pairs.map(([a,b])=>GI.pair(rows.filter(t=>t.age<30),a,b))
}
refresh()