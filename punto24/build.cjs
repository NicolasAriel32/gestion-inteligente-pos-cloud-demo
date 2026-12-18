const fs=require('node:fs')
const text=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n').trimEnd()
const html=text('shell.html').replace('FOTO','data:image/jpeg;base64,'+fs.readFileSync('productos.jpg').toString('base64'))+['gi-intelligence.cjs','data.js','checkout.js','reports.js','intelligence.js'].map(text).join('\n')+'\n</script></body></html>'
fs.writeFileSync('Punto24-Demo.html',html)
const worker=html=>`const page=${JSON.stringify(html)};addEventListener('fetch',event=>{const r=event.request;const path=new URL(r.url).pathname;const ok=['/','/punto24','/index.html'].includes(path);event.respondWith(new Response(r.method==='HEAD'?null:ok?page:'Punto 24',{status:ok?200:404,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"}}))})`
fs.writeFileSync('worker.js',worker(html))
