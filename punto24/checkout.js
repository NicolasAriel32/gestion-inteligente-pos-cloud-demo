let page=0,category='Destacados',query='',offset=0,range=7,filter='Todos',timer,limit=15,rank='units',sortLog=0
const dlg=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const icons=['M3 4h2l3 12h11l3-9H6M10 20h.1M18 20h.1','M4 20V10h3v10zm7 0V4h3v16zm7 0V7h3v13z','M3 7l9-5 9 5v11l-9 4-9-4zm0 0 9 5 9-5m-9 5v10M8 5l9 5','M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6m-6 4h6','M4 4h16v16H4zM8 8h8M8 12h1m3 0h1m3 0h1m-9 4h1m3 0h1m3 0h1','M10 4l2.5 7L20 14l-7.5 2L10 23l-2.5-7L1 14l6.5-3zM19 1v7m-3.5-3.5h7','M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M3 12a9 9 0 1 0 2-6L3 9m0-6v6h6']
const icon=i=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>`
const pic=p=>`<span class="pic" style="--xy:${p.f%6*20}% ${Math.floor(p.f/6)*20}%"></span>`
const nav=['Caja','Indicadores','Inventario','Tickets','Arqueo','GI Intelligence']
function toast(msg){$('.notify').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('.notify').textContent='',3200)}
function modal(title,body,action='',fn){
 dlg.innerHTML=`<div class="between"><h2>${title}</h2><button aria-label="Cerrar" onclick="dlg.close()">×</button></div>${body}<div class="note bad" role="alert"></div>${action?`<button id="confirm" class="primary wide">${action}</button>`:''}`
 if(!dlg.open)dlg.showModal()
 if(action)$('#confirm').onclick=()=>{if(dlg.open)fn()}
}
function fail(msg){dlg.open?$('dialog .bad').textContent=msg:toast(msg)}
function save(event=''){
 if(event)db.audit.unshift({message:event,time:ba().toISOString().slice(0,16).replace('T',' ')})
 db.revision++
 try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false}
 $('#alert').textContent=local?'':'Almacenamiento no disponible. La sesión es temporal.'
}
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){dlg.close();db=JSON.parse(e.newValue);refresh();go(page);toast('Se actualizó la sesión en otra pestaña')}})
function go(n){
 dlg.close();page=n;offset=0;query='';limit=15;filter='Todos';category='Destacados';sortLog=0
 $('.side').innerHTML=`<div class="brand"><b>gi.</b><span>Punto <em>24</em></span></div><small>OPERACIÓN</small>${nav.map((x,i)=>`<button class="nav ${i===n?'active':''}" onclick="go(${i})">${icon(i)}${x}</button>`).join('')}<div class="bottom"><button class="nav" onclick="guide()">ⓘ　Guía rápida</button><button class="nav" onclick="reset()">${icon(7)}Reiniciar</button><small>GESTIÓN INTELIGENTE</small></div>`
 $('.nav.active').scrollIntoView({block:'nearest',inline:'nearest'})
 $('header').innerHTML=`<div class="row"><b class="desk">Punto 24　 /　Sucursal Centro</b><b class="mobilebrand">Punto 24</b><span class="pill gold">Demo</span><span class="desk sub">ARS · ${dayLabel(0)}</span></div><div class="row"><small class="desk">Turno simulado</small><select aria-label="Turno" onchange="db.shift=+this.value;save();go(page)">${shifts.map((s,i)=>`<option value="${i}" ${i===db.shift?'selected':''}>${s}</option>`).join('')}</select><button class="small" onclick="guide()">?</button><button class="mobilebrand small" aria-label="Reiniciar" onclick="reset()">${icon(7)}</button></div>`
 ;[checkout,dashboard,inventory,ledger,closeout,intelligence][n]()
 window.scrollTo(0,0)
}
function guide(){
 modal('Recorré Punto 24',`<div class="stack"><p>Simulador de un kiosco con 300 artículos. Los cambios quedan en este navegador. Usá una sola pestaña y datos ficticios.</p><p><b>1 · Caja</b><br>Sumá Cola clásica y aceptá las papas sugeridas. Cobrá en efectivo o combiná dos medios.</p><p><b>2 · GI Intelligence</b><br>Revisá la aceptación y activá otra sugerencia. Probá Energizante en Caja.</p><p><b>3 · Inventario</b><br>Prepará la lista de compras, revisá vencimientos y aplicá una oferta.</p><p><b>4 · Tickets y arqueo</b><br>Anulá un ticket de tu sesión y comprobá los saldos. Reiniciar recupera el escenario inicial.</p><small>F2 busca · F4 cobra · Enter agrega un código exacto. Imágenes ilustrativas por familia. No procesa pagos.</small></div>`,'Ir a caja',()=>go(0))
}
function reset(){modal('¿Reiniciar Punto 24?','<p>Se eliminarán las operaciones simuladas de este navegador y se restaurará el catálogo inicial.</p>','Reiniciar demo',()=>{db=fresh();range=7;refresh();save();go(0);toast('Escenario restaurado')})}
function head(title,sub,extra=''){return `<div class="between hero"><div><h1>${title}</h1><small>${sub}</small></div>${extra}</div>`}
const kpi=(label,v,s)=>`<article><small>${label}</small><b>${v}</b><small>${s}</small></article>`
const search=()=>`<div class="search">${icon(6)}<input type="search" placeholder="Buscar por nombre o escanear código" aria-label="Buscar producto" oninput="query=this.value;offset=0;limit=15;listing()" onkeydown="if(event.key==='Enter')scan()"><small class="desk">F2</small></div>`
function checkout(){
 $('main').innerHTML=head('Punto de venta','Caja 01 · Precios en pesos argentinos',`<button onclick="holds()" id="held">En espera (${db.holds.length})</button>`)+`<div class="layout"><section class="stack">${search()}<div class="filters" id="cats"></div><div id="listing"></div></section><aside class="stack"></aside></div>`
 listing();basket()
}
const price=p=>db.promos[p.id]===stamp()?Math.round(p.p*.9):p.p
function listing(){
 const term=norm(query.trim())
 let list=products.filter(p=>norm(p.name+' '+p.size+' '+p.code).includes(term))
 if(page===2)return stockList(list)
 const hot=[0,6,4,12,2,1,13,18,8,9,7,25,3,5,19,22,30,31,24,15]
 if(!term&&category==='Destacados')list=hot.map(i=>products[i])
 if(!term&&!['Destacados','Todos'].includes(category))list=list.filter(p=>p.cat===category)
 $('#cats').innerHTML=['Destacados','Todos',...cats].map(x=>`<button class="${category===x&&!term?'dark':''}" onclick="category='${x}';query='';$('.search input').value='';limit=15;listing()">${x}</button>`).join('')
 $('#listing').innerHTML=`<div class="grid">${list.slice(0,limit).map(p=>{
 let left=p.stock-(db.cart[p.id]||0)
 return `<button class="product" ${left<=0||p.exp<0?'disabled':''} onclick="add(${p.id})" title="${p.code}">${pic(p)}${price(p)<p.p?'<span class="pill gold">−10 %</span>':''}<strong>${p.name}</strong><small>${p.size} · ${p.exp<0?'Vencido':left?left+' disp.':'Sin stock'}</small><div class="between wide">${cash(price(p))}<span class="plus">+</span></div></button>`}).join('')}</div>${list.length>limit?`<button class="wide note" onclick="limit+=30;listing()">Ver más · ${list.length-limit} restantes</button>`:!list.length?'<div class="empty">Sin resultados. Probá con otro nombre o código.</div>':''}`
}
function scan(){
 const p=products.find(p=>p.code===query.trim())
 if(!p||page!==0)return;if(!p.stock||p.exp<0)return toast("Producto no disponible")
 $('.search input').value=query='';add(p.id)
}
const cartLines=()=>Object.entries(db.cart).map(([k,q])=>({id:+k,q,p:price(products[k]),c:products[k].c}))
const totalOf=lines=>sum(lines,x=>x.q*x.p)
function add(id,delta=1,suggested=false){
 const q=(db.cart[id]||0)+delta
 if(q<0||q>products[id].stock||products[id].exp<0)return toast('Producto no disponible')
 if(q)db.cart[id]=q;else delete db.cart[id]
 if(suggested)db.accepted=id
 if(!q&&id===db.accepted)delete db.accepted
 if(!q&&db.shown!=null&&pairs[db.shown][0]===id){delete db.shown;delete db.accepted}
 if(!Object.keys(db.cart).length)clearCart()
 save();listing();basket()
}
function clearCart(){db.cart={};db.skipped=false;delete db.accepted;delete db.shown}
function basket(){
 let lines=cartLines(),total=totalOf(lines),count=sum(lines,l=>l.q)
 let i=pairs.findIndex(([a,b],j)=>db.rules[j]&&links[j].eligible&&db.cart[a]&&!db.cart[b]&&products[b].stock&&products[b].exp>=0)
 let tip=''
 if(i>=0&&!db.skipped&&db.accepted==null){
 const [a,b]=pairs[i],p=products[b],l=links[i]
 db.shown=i
 tip=`<div class="tip"><b>✦ Venta sugerida</b><p>El ${pct(l.rate)} de los tickets con ${products[a].name} incluye ${p.name} (${l.both} de ${l.a} en 30 días).</p><button class="wide" onclick="add(${b},1,true)">+ ${p.name} · ${cash(price(p))}</button><button class="wide small" onclick="db.skipped=true;save();basket()">Omitir</button></div>`
 }
 $('aside').innerHTML=`<div class="between"><h2>Tu ticket · ${count}</h2><button class="ghost small" ${count?'':'disabled'} onclick="park()">Pausar</button></div>
 <div class="basket">${lines.map(({id,q,p})=>`<div class="line"><div class="between"><b>${products[id].name}</b><b>${cash(p*q)}</b></div><div class="between"><div class="step"><button aria-label="Restar ${products[id].name}" onclick="add(${id},-1)">−</button>${q}<button aria-label="Sumar ${products[id].name}" onclick="add(${id})">+</button></div><button class="ghost small" onclick="add(${id},-${q})">Quitar</button></div></div>`).join('')||'<div class="empty"><b>Listo para vender</b><br>Elegí un producto o escaneá su código.</div>'}</div>
 <div class="between total">Total <span>${cash(total)}</span></div><button class="cta wide" ${count?'':'disabled'} onclick="pay()">Cobrar ${cash(total)} →</button>${tip||(!count?'<div class="tip"><b>✦ GI Intelligence</b><p>Probá agregar Cola clásica para ver qué suelen llevar tus clientes junto con ella.</p><button class="small" onclick="add(0)">Agregar Cola clásica</button></div>':'')}<small>Ticket no fiscal · Cobro simulado</small>`
 $('.mobile')?.remove()
 if(count)$('main').insertAdjacentHTML('beforeend',`<button class="mobile cta" onclick="$('aside').scrollIntoView()">Ver ticket · ${cash(total)}</button>`)
 float()
}
function float(){if($('.mobile'))$('.mobile').style.display=innerWidth<=740&&$('aside').getBoundingClientRect().top>innerHeight-90?'block':'none'}
addEventListener('scroll',float);addEventListener('resize',float)
addEventListener('keydown',e=>{if(dlg.open)return;if(e.key==='F2'||e.key==='F4'){e.preventDefault();if(page!==0)go(0);if(e.key==='F2')$('.search input').focus();else if(cartLines().length)pay()}})
function park(){if(!cartLines().length)return;db.holds.push({...db.cart});clearCart();save();go(0);toast('Ticket en espera')}
function holds(){modal('Tickets en espera',db.holds.map((c,i)=>`<div class="line">${Object.entries(c).map(([k,q])=>q+' × '+products[k].name).join(', ')}<button class="wide" onclick="resume(${i})">Retomar ticket ${i+1}</button></div>`).join('')||'<p>No hay tickets pausados.</p>')}
function resume(i){
 if(Object.entries(db.holds[i]).some(([k,q])=>q>products[k].stock||products[k].exp<0))return fail('Stock insuficiente para retomar el ticket.')
 if(cartLines().length)db.holds.push(db.cart)
 clearCart();db.cart=db.holds.splice(i,1)[0];save();go(0)
}
const cents=s=>/^\d{1,8}([.,]\d{1,2})?$/.test(s)?Math.round(Number(s.replace(',','.'))*100):NaN
function pay(){
 let total=totalOf(cartLines())
 if(!total)return
 modal('Cobro simulado',`<h1>${cash(total)}</h1><label>Medio de pago<select id="method" onchange="fields()">${[...methods,'Combinado'].map(m=>`<option>${m}</option>`).join('')}</select></label><div id="detail"></div><small>Sin cobro real. Solo para demostraciones.</small>`,'Confirmar venta',commit)
 fields()
}
function fields(){
 const m=$('#method').value,total=totalOf(cartLines())
 $('#detail').innerHTML=m==='Efectivo'?`<label>Recibido en pesos<input id="received" inputmode="decimal" value="${total/100}" oninput="changeDue()"></label><p id="due" class="tip">Vuelto ${cash(0)}</p>`:m==='Combinado'?`<label>Parte en efectivo<input id="received" inputmode="decimal" oninput="changeDue()"></label><label>Resto con<select id="other">${methods.slice(1).map(m=>`<option>${m}</option>`).join('')}</select></label><p class="tip" id="due">Ingresá la parte en efectivo.</p>`:''
}
function changeDue(){
 let d=cents($('#received').value)-totalOf(cartLines()),mixed=$('#method').value==='Combinado'
 $('#due').textContent=!Number.isFinite(d)?'Ingresá un importe válido.':mixed?(d<0?'Resta '+cash(-d):'El importe debe ser menor al total.'):d<0?'Faltan '+cash(-d):'Vuelto '+cash(d)
}
function commit(){
 const lines=cartLines(),total=totalOf(lines),m=$('#method').value,amount=$('#received')?cents($('#received').value):total
 if(!total||lines.some(l=>l.q>products[l.id].stock||products[l.id].exp<0))return fail('Revisá el stock disponible.')
 if(!Number.isFinite(amount)||(m==='Combinado'?amount<=0||amount>=total:amount<total))return fail('Revisá el importe recibido.')
 let pay=m==='Combinado'?{Efectivo:amount,[$('#other').value]:total-amount}:{[m]:total}
 let t={id:1001+db.orders.length,lines,total,pay,date:stamp(),hour:ba().getUTCHours(),minute:ba().getUTCMinutes(),shift:db.shift,epoch:db.epoch,shown:db.shown,accepted:db.accepted,change:Math.max(0,amount-total)}
 for(const l of lines)update(l.id,{stock:products[l.id].stock-l.q})
 db.orders.unshift(t);clearCart();save('Venta #'+t.id);refresh();go(0);receipt(t)
}
function update(id,patch){db.updates[id]={...db.updates[id],...patch}}
function receipt(t){
 modal('Ticket #'+t.id,`<p>Punto 24 · ${t.date} ${pad(t.hour)}:${pad(t.minute)}<br>${shifts[t.shift]} · ${t.void?'ANULADO':'Demo no fiscal'}</p>${t.lines.map(l=>`<div class="line between">${l.q} × ${products[l.id].name}<b>${cash(l.q*l.p)}</b></div>`).join('')}<h2 class="note">Total ${cash(t.total)}</h2>${Object.entries(t.pay).map(([k,v])=>`<p>${k} · ${cash(v)}</p>`).join('')}<p>Vuelto ${cash(t.change)}</p><button class="wide note" onclick="window.print()">Imprimir</button>`,'Listo',()=>dlg.close())
}