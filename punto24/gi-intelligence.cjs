/** Importes en centavos. El adaptador aporta ventas válidas con antigüedad en días. */
const GI = (() => {
 function aggregate(rows){
  const units={},sales={},profit={},hours=Array(24).fill(0),shifts=[0,0,0],payments={},daily={}
  let gross=0,cost=0,quantity=0
  for(const t of rows){
   hours[t.hour]++; shifts[t.shift]+=t.total; gross+=t.total
   daily[t.age]=(daily[t.age]||0)+t.total
   for(const [k,v] of Object.entries(t.pay)) payments[k]=(payments[k]||0)+v
   for(const {id,q,p,c} of t.lines){
    units[id]=(units[id]||0)+q;sales[id]=(sales[id]||0)+p*q;profit[id]=(profit[id]||0)+(p-c)*q;quantity+=q;cost+=c*q
   }
  }
  return {units,sales,profit,hours,shifts,payments,daily,gross,cost,quantity,count:rows.length,margin:gross-cost,avg:rows.length?Math.round(gross/rows.length):0}
 }
 function inventory(products,rows){
  const last=aggregate(rows.filter(t=>t.age<28)),prior=aggregate(rows.filter(t=>t.age>=28&&t.age<56))
  return products.map(p=>{
   const u=last.units[p.id]||0, before=prior.units[p.id]||0
   return {...p,u,before,cover:u?p.stock*28/u:Infinity,order:Math.max(0,Math.ceil(u*7/28)-p.stock),idle:!u&&p.stock>0,locked:p.stock*p.c}
  })
 }
 function pair(rows,anchor,candidate){
  let both=0,a=0,b=0
  for(const t of rows){
   const has=t.lines.some(l=>l.id===anchor),other=t.lines.some(l=>l.id===candidate)
   if(has)a++;if(other)b++;if(has&&other)both++
  }
  const rate=a?both/a:0,base=rows.length>a?(b-both)/(rows.length-a):0
  return {both,a,b,rate,base,eligible:a>=30&&both>=10&&rows.length-a>=30&&rate>base*1.2}
 }
 function forecast(rows){
  const days=Array(57).fill(0)
  for(const r of rows)if(r.age>=1&&r.age<=56)days[r.age]+=r.total
  const estimate=i=>[7,14,21,28].reduce((v,j)=>v+days[i+j],0)/4
  let err=0,actual=0
  for(let i=1;i<=28;i++){err+=Math.abs(estimate(i)-days[i]);actual+=days[i]}
  return {next:Math.round(estimate(-1)),error:actual?err/actual:null}
 }
 return {aggregate,inventory,pair,forecast}
})()
if(typeof module!=='undefined')module.exports=GI