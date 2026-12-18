function chart(values,labels,title,format){
 const peak=Math.max(...values,1)
 return `<article><h2>${title}</h2><div class="chart">${values.map((v,i)=>`<button title="${labels[i]} · ${format(v)}" aria-label="${labels[i]} ${format(v)}" class="${v===peak?'peak':''}" style="height:${100*v/peak}%" onclick="this.parentNode.nextElementSibling.textContent=this.title"><small>${values.length<=12||!(i%4)?labels[i]:''}</small></button>`).join('')}</div><small>Seleccioná una barra para ver su valor.</small></article>`
}
function dashboard(){
 const current=rows.filter(t=>t.age<range),a=GI.aggregate(current),b=GI.aggregate(rows.filter(t=>t.age>=range&&t.age<range*2))
 const diff=k=>b[k]?pct((a[k]-b[k])/b[k])+' vs. anterior':'Sin base anterior'
 const count=range===365?12:range===30?10:range,values=Array(count).fill(0)
 for(const t of current)values[count-1-Math.floor(t.age*count/range)]+=t.total
 let labels=values.map((_,i)=>dayLabel(Math.ceil((count-i)*range/count)-1).replace(/ de /g,' '))
 const peak=a.hours.indexOf(Math.max(...a.hours))
 const matrix=Array.from({length:7},()=>Array(8).fill(0))
 for(const t of current)matrix[(dateOf(t.age).getUTCDay()+6)%7][Math.floor(t.hour/3)]++
 const max=Math.max(...matrix.flat(),1)
 const top=Object.entries(a[rank]).sort((x,y)=>y[1]-x[1]).slice(0,6)
 const annual=Array(12).fill(0),months=annual.map((_,i)=>new Date(Date.UTC(ba().getUTCFullYear(),ba().getUTCMonth()-11+i,1)).toLocaleDateString('es-AR',{month:'short',timeZone:'UTC'}))
 if(range===365)for(const t of rows){const d=dateOf(t.age),idx=11-((ba().getUTCFullYear()-d.getUTCFullYear())*12+ba().getUTCMonth()-d.getUTCMonth());if(idx>=0&&idx<12)annual[idx]+=t.total}
 $('main').innerHTML=head('Indicadores','Incluye tickets de prueba y ventas simuladas · Buenos Aires',`<div class="filters">${[1,7,30,365].map((d,i)=>`<button class="${d===range?'dark':''}" onclick="range=${d};dashboard()">${['Hoy','7 días','30 días','365 días'][i]}</button>`).join('')}</div>`)+`<div class="stack"><div class="kpis">${kpi('Facturación',cash(a.gross),diff('gross'))+kpi('Margen bruto',cash(a.margin),a.gross?pct(a.margin/a.gross)+' sobre ventas':'Sin ventas')+kpi('Ticket promedio',cash(a.avg),diff('avg'))+kpi('Tickets',a.count.toLocaleString('es-AR'),a.quantity+' unidades')}</div><small>Comparación con los ${range} días previos completos. El día de hoy está en curso. Costos simulados al vender, sin gastos fijos.</small>
 <div class="two"><section class="stack">${range===1?chart(a.hours,Array.from({length:24},(_,i)=>i+'h'),'Tickets por hora',String):range===365?chart(annual,months,'Ventas por mes · 12 meses calendario',cash):chart(values,labels,range===7?'Ventas diarias':'Ventas por bloques de 3 días',cash)}
 <article><div class="between wrap"><h2>Productos líderes</h2><select aria-label="Orden" onchange="rank=this.value;dashboard()">${['units','sales','profit'].map((r,i)=>`<option value="${r}" ${r===rank?'selected':''}>${['Unidades','Facturación','Margen bruto'][i]}</option>`).join('')}</select></div>${top.map(([id,v])=>`<div class="line row">${pic(products[id])}<div class="grow"><div class="between"><b>${products[id].name}</b><span>${rank==='units'?v+' u.':cash(v)}</span></div><div class="track"><div style="width:${v/top[0][1]*100}%"></div></div></div></div>`).join('')}</article></section>
 <section class="stack"><article><h2>Actividad por día y hora</h2><small>Tickets agrupados en franjas de tres horas</small><div class="heat"><span></span>${matrix[0].map((_,i)=>`<b>${pad(i*3)}h</b>`).join('')}${matrix.map((day,d)=>`<b>${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'][d]}</b>`+day.map((v,j)=>`<button title="${pad(j*3)} a ${pad(j*3+3)} h · ${v} tickets" onclick="toast(this.title)" style="background:rgba(36,77,227,${.05+.95*v/max});color:${v/max>.59?'white':'#193460'}">${v}</button>`).join('')).join('')}</div><div class="tip">Hora pico · <b>${peak}:00 a ${peak+1}:00</b> con ${a.hours[peak]} tickets.</div></article>
 <article><h2>Ventas por turno</h2>${shifts.map((s,i)=>`<div class="between line">${s}<b>${cash(a.shifts[i])}</b></div>`).join('')}</article>
 <article><h2>Medios de pago</h2>${methods.map(m=>`<div class="line between">${m}<b>${cash(a.payments[m]||0)}</b></div>`).join('')}</article></section></div>
 <article><div class="between wrap"><h2>Detalle del período</h2><button onclick="exportRows()">Descargar CSV</button></div><small>Incluye costo histórico, importe y margen por ticket.</small></article></div>`
}
function csv(name,lines){
 const blob=new Blob(['\ufeff'+lines.map(a=>a.join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function exportRows(){
 csv('punto24-ventas',[['Fecha','Hora','Turno','Venta ARS','Costo ARS','Margen ARS'],...rows.filter(t=>t.age<range).map(t=>{let c=sum(t.lines,l=>l.c*l.q);return [dateOf(t.age).toISOString().slice(0,10),pad(t.hour)+':'+pad(t.minute),shifts[t.shift],...[t.total,c,t.total-c].map(v=>(v/100).toFixed(2).replace('.',','))]})])
}
const urgent=p=>p.cover<3||!p.stock,soon=p=>p.exp<=7&&p.stock>0
function inventory(){
 $('main').innerHTML=head('Inventario','Cobertura calculada con las ventas de los últimos 28 días.',`<button class="primary" onclick="purchase()">Lista de compras</button>`)+`<div class="stack"><div class="kpis">${kpi('Valor al costo',cash(sum(products,p=>p.stock*p.c)),'300 artículos')+kpi('Reposición urgente',stats.filter(urgent).length,'Menos de 3 días o agotado')+kpi('Capital sin rotación',cash(sum(stats,p=>p.idle?p.locked:0)),'Sin ventas en 28 días')+kpi('Vencimiento cercano',stats.filter(soon).length,'Hasta 7 días o vencidos')}</div>${search()}<div class="filters" id="filters"></div><article id="listing"></article></div>`
 listing()
}
function stockList(list){
 const filters={'Todos':()=>true,'Reponer':urgent,'Vencimientos':soon,'Sin rotación':p=>p.idle,'En oferta':p=>price(p)<p.p}
 $('#filters').innerHTML=Object.keys(filters).map(s=>`<button class="${filter===s?'dark':''}" onclick="stockFilter('${s}')">${s}</button>`).join('')
 let ps=list.map(p=>stats[p.id]).filter(filters[filter]).sort((a,b)=>filter==='Vencimientos'?a.exp-b.exp:a.cover-b.cover)
 $('#listing').innerHTML=`<div class="scroll"><table class="ledger"><thead><tr><th>Artículo</th><th>Stock</th><th>Venta</th><th>Costo</th><th>28 días</th><th>Cobertura</th><th>Vence en</th><th></th></tr></thead><tbody>${ps.slice(offset,offset+15).map(p=>`<tr><td><div class="row">${pic(p)}<div><b>${p.name}</b><small>${p.code} · ${p.size}</small></div></div></td><td><span class="pill ${urgent(p)?'red':''}">${p.stock} u.</span></td><td>${cash(price(p))}</td><td>${cash(p.c)}</td><td>${p.u} u.</td><td>${isFinite(p.cover)?p.cover.toFixed(1)+' días':'Sin ventas'}</td><td>${p.exp<0?'Vencido':p.exp+' días'}</td><td><button class="small" onclick="edit(${p.id})">Gestionar</button></td></tr>`).join('')}</tbody></table></div>${pagination(ps.length,'listing()')}`
}
function stockFilter(s){filter=s;offset=0;listing()}
function pagination(n,run){return `<div class="between note"><button class="small" ${offset?'':'disabled'} onclick="offset-=15;${run}">Anterior</button>${n?offset+1:0}–${Math.min(n,offset+15)} de ${n}<button class="small" ${offset+15<n?'':'disabled'} onclick="offset+=15;${run}">Siguiente</button></div>`}
function edit(id){
 const p=stats[id]
 const history=Array.from({length:6},(_,j)=>{let items=rows.filter(t=>t.age>=(5-j)*30&&t.age<(6-j)*30).flatMap(t=>t.lines.filter(l=>l.id===id));return items.length?Math.round(sum(items,l=>l.c*l.q)/sum(items,l=>l.q)):0})
 modal(p.name,`<p>${p.size} · ${p.code}</p><p class="tip">${p.u} u. en 28 días · Antes ${p.before} u.<br>Margen unitario ${cash(price(p)-p.c)}</p><details><summary>Ver evolución de costos</summary>${chart(history,["−5","−4","−3","−2","−1","Hoy"],"Costo medio vendido · 30 días por barra",cash)}<small>Cero indica falta de ventas.</small></details><label>Stock contado<input type="number" id="qty" value="${p.stock}"></label><label>Costo por unidad ($)<input id="cost" value="${p.c/100}"></label><label>Precio de lista ($)<input id="sale" value="${p.p/100}"></label><label>Motivo<select id="reason"><option>Recuento</option><option>Recepción</option><option>Cambio de precio</option><option>Merma</option></select></label><button class="wide" onclick="promo(${id})">${price(p)<p.p?'Quitar oferta':'Ofrecer 10 % de descuento hoy'}</button>`,'Guardar cambios',()=>{
 let stock=Number($('#qty').value),c=cents($('#cost').value),v=cents($('#sale').value)
 if(!$('#qty').value||!Number.isInteger(stock)||stock<0||stock>9999||stock<(db.cart[id]||0)||!(c>0&&v>0&&v<=100000000&&c<=100000000))return fail('Revisá los importes, el stock y las unidades en el carrito.')
 update(id,{stock,c,p:v});save($('#reason').value+' · '+p.name+' · '+p.stock+' → '+stock+' u. · Costo '+cash(c)+' · Lista '+cash(v));refresh();dlg.close();listing();toast('Inventario actualizado')
 })
}
function promo(id){
 const p=products[id],off=price(p)<p.p
 if(!off&&(!p.stock||p.exp<0||Math.round(p.p*.9)<=p.c))return fail('Oferta descartada por stock, vencimiento o margen.')
 modal(off?'Retirar oferta':'Activar oferta',`<p>${p.name} · ${cash(price(p))} → ${cash(off?p.p:Math.round(p.p*.9))}. Aplica al ticket abierto y las próximas ventas de hoy. Los cambios sin guardar del formulario se descartan.</p>`,'Confirmar',()=>{
 db.promos[id]=off?'':stamp();save((off?'Fin de oferta · ':'Oferta del 10 % · ')+p.name);go(page)
 })
}
function purchase(){
 const a=stats.filter(p=>p.order>0&&p.exp>=0).sort((x,y)=>x.cover-y.cover)
 modal('Reposición para 7 días',`<p>Promedio diario de los últimos 28 días × 7, redondeado hacia arriba, menos existencias. Revisá plazos del proveedor antes de comprar.</p><h2 class="note">${cash(sum(a,p=>p.order*p.c))} al costo</h2><div class="basket">${a.map(p=>`<div class="line between">${p.name}<b>${p.order} u.</b></div>`).join('')||'No hay faltantes previstos.'}</div><small>No se envía ningún pedido.</small>`,'Descargar lista CSV',()=>csv('compras-punto24',[['Articulo','Codigo','Cantidad','Costo centavos'],...a.map(p=>[p.name,p.code,p.order,p.order*p.c])]))
}
function ledger(){
 $('main').innerHTML=head('Tickets','Solo las operaciones de esta sesión. El historial de muestra se consulta en Indicadores.')+`<article>${db.orders.slice(offset,offset+15).map(t=>`<div class="line between wrap"><div><b>#${t.id} · ${cash(t.total)}</b><small>${t.date} ${pad(t.hour)}:${pad(t.minute)} · ${shifts[t.shift]} · ${Object.keys(t.pay).join(' + ')}</small></div><div class="row"><button onclick="receipt(db.orders.find(t=>t.id===${t.id}))">Ver ticket</button>${t.void?'<span class="pill red">Anulado</span>':t.epoch===db.epoch?`<button class="danger" onclick="cancelSale(${t.id})">Anular</button>`:'Cerrado'}</div></div>`).join('')||'<div class="empty">Registrá una venta en Caja para ver su ticket.</div>'}${pagination(db.orders.length,'ledger()')}</article><article class="note"><h2>Actividad reciente</h2>${db.audit.slice(0,20).map(x=>`<div class="line">${esc(x.message)}<small>${x.time}</small></div>`).join('')}</article>`
}
function cancelSale(id){
 let t=db.orders.find(t=>t.id===id)
 if(!t||t.void||t.epoch!==db.epoch)return
 modal('Anular #'+id,`<p>Se repondrá el stock y se restarán ${cash(t.total)} de los indicadores.</p><label>Motivo<select id="reason"><option>Error de carga</option><option>Devolución</option></select></label>`,'Confirmar anulación',()=>{
 if(t.void)return
 t.void=$('#reason').value;for(const l of t.lines)update(l.id,{stock:products[l.id].stock+l.q})
 save('Anulación #'+id+' · '+t.void);refresh();go(3)
 })
}
function closeout(){
 const orders=db.orders.filter(t=>!t.void&&t.epoch===db.epoch),a=GI.aggregate(orders),expected=db.start+(a.payments.Efectivo||0)
 $('main').innerHTML=head('Arqueo de caja','Sesión de prueba · Incluye todos los operadores desde el último cierre.')+`<div class="two"><article><h2>Movimientos de caja</h2><div class="line between">Fondo inicial <b>${cash(db.start)}</b></div>${methods.map(m=>`<div class="line between">${m}<b>${cash(a.payments[m]||0)}</b></div>`).join('')}<div class="line between">Ventas netas · ${orders.length} tickets<b>${cash(a.gross)}</b></div>${shifts.map((s,i)=>`<div class="line between">${s} <b>${cash(a.shifts[i])}</b></div>`).join('')}</article><article><h2>Efectivo esperado</h2><h1>${cash(expected)}</h1><label>Efectivo contado ($)<input id="counted" type="text" inputmode="decimal" oninput="difference(${expected})"></label><p class="tip" id="gap">Ingresá el recuento para ver la diferencia.</p><button class="primary wide note" onclick="closeCash(${expected})">Cerrar caja</button></article></div><article class="note"><h2>Cierres anteriores</h2>${db.closed.map(c=>`<div class="line">${c.when} · Esperado ${cash(c.expected)} · Contado ${cash(c.actual)} · Diferencia ${cash(c.actual-c.expected)}</div>`).join('')}</article>`
}
function difference(v){let a=cents($('#counted').value);$('#gap').textContent=isFinite(a)?'Diferencia '+cash(a-v):'Ingresá pesos con hasta dos decimales.'}
function closeCash(expected){
 const actual=cents($('#counted').value)
 if(!isFinite(actual))return toast('Falta el efectivo contado.')
 if(cartLines().length||db.holds.length)return toast('Resolvé los tickets abiertos antes del cierre.')
 modal('Confirmar cierre',`<p>Diferencia ${cash(actual-expected)}. Los tickets cerrados ya no se podrán anular.</p><label>Fondo de la próxima caja ($)<input id="fund" value="50000"></label>`,'Confirmar cierre',()=>{
 let fund=cents($('#fund').value);if(!Number.isFinite(fund))return fail('Revisá el fondo.')
 db.closed.unshift({actual,expected,when:ba().toISOString().slice(0,16).replace('T',' ')});db.start=fund;db.epoch++;save('Cierre de caja');go(4)
 })
}