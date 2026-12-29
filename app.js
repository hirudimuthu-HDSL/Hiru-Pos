const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),rs=n=>(+n||0).toFixed(2);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let db,D={},me=null,view='sale',cart=[],cam;
const ls=(k,v)=>v===undefined?localStorage.getItem(k)||'':localStorage.setItem(k,v);
const all=t=>Object.values(D).filter(r=>r.t===t&&!r.del);
const DEF={name:'Hiru Dimuthu Communication',addr:'Madahapola, Melsiripura',reg:'13/1956',tel:'077-6701076',foot:'ස්තූතියි! නැවත එන්න.',paper:'A5',size:13,logo:''};
const cfg=()=>({...DEF,...D.cfg});
function put(r,mt=Date.now()){r.mt=mt;r.d=1;D[r.id]=r;const tx=db.transaction('r','readwrite');tx.objectStore('r').put(r);
 tx.onerror=()=>alert('Save වුණේ නෑ! Storage බලන්න.');}
let stock=id=>all('move').filter(m=>m.item===id).reduce((a,m)=>a+m.qty,0)-all('sale').reduce((a,s)=>a+s.lines.filter(l=>l.id===id).reduce((x,l)=>x+l.q,0),0);
async function hash(s){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hd:'+s));return[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}

/* sync */
let busy=false,state='';
async function sync(){const url=ls('url');if(!url||busy||!navigator.onLine)return;busy=true;
 try{const out=Object.values(D).filter(r=>r.d).slice(0,200).map(r=>({...r}));
  const res=await(await fetch(url,{method:'POST',body:JSON.stringify({token:ls('token'),since:+ls('since'),records:out})})).json();
  if(res.error)throw Error(res.error);
  const tx=db.transaction('r','readwrite'),o=tx.objectStore('r');
  out.forEach(s=>{const r=D[s.id];if(r.mt===s.mt){r.d=0;o.put(r)}});
  res.records.forEach(r=>{const c=D[r.id];if(!c||!c.d||r.mt>c.mt){r.d=0;D[r.id]=r;o.put(r)}});
  tx.oncomplete=()=>{ls('since',res.now);busy=false;state='Sync ✓';head();if(res.more||Object.values(D).some(r=>r.d))sync()};
  tx.onerror=()=>busy=false;
 }catch(e){busy=false;state='Sync බැරි වුණා';head()}}
function head(){const c=cfg(),n=Object.values(D).filter(r=>r.d).length;
 $('#hd').innerHTML=(c.logo?`<img src="${esc(c.logo)}" alt="">`:'')+`<b>${esc(c.name)}</b><small>${navigator.onLine?'Online':'Offline'}<br>${n?n+' sync වෙන්න':state}</small>`+(me?'<button class="s" onclick="location.reload()">Logout</button>':'')}

/* login */
function login(){const u=all('user');head();
 $('#m').innerHTML=(u.length?`<label>නම<select id="un">${u.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>`:`<h2>Owner account එක හදන්න</h2><label>නම<input id="un"></label>`)+
 `<label>PIN<input id="pin" type="password" inputmode="numeric"></label><button onclick="enter()">ඇතුල් වෙන්න</button>
 <details><summary>Google Sheet සම්බන්ධ කිරීම</summary>${syncForm()}</details>`}
const syncForm=()=>`<label>Apps Script URL<input id="url" value="${esc(ls('url'))}"></label><label>Secret token<input id="tok" type="password" value="${esc(ls('token'))}"></label><label>Device code (PC1, PC2, TAB, PH)<input id="dev" value="${esc(ls('dev')||'PC1')}"></label><button class="s" onclick="saveSync()">Save සහ sync</button>`;
async function saveSync(){ls('url',$('#url').value.trim());ls('token',$('#tok').value);ls('dev',$('#dev').value.trim()||'PC1');ls('since','0');await sync();setTimeout(()=>me?show(view):login(),3000)}
async function enter(){const p=$('#pin').value;if(p.length<4)return alert('PIN එකට ඉලක්කම් 4ක්වත් ඕන');
 if(!all('user').length){const name=$('#un').value.trim();if(!name)return alert('නම දාන්න');me={id:uid(),t:'user',name,role:'owner',pin:await hash(p)};put(me)}
 else{const u=D[$('#un').value];if(u.pin!==await hash(p))return alert('PIN වැරදියි');me=u}show('sale');sync()}

/* views */
const own=()=>me.role==='owner';
async function stopCam(){if(cam){const c=cam;cam=null;try{await c.stop();c.clear()}catch(e){}}}
function show(v){stopCam();view=v;head();
 const tabs=[['sale','බිල්'],['jobs','Jobs'],['reload','Reload'],['items','Stock'],['labels','Labels'],['cust','Customers'],['bills','අද බිල්'],...(own()?[['set','Settings']]:[])];
 $('#nav').innerHTML=tabs.map(([k,n])=>`<button class="${k===v?'on':''}" onclick="show('${k}')">${n}</button>`).join('');V[v]()}
const scanBox=fn=>`<div class="row"><input id="code" placeholder="Barcode / QR scan කරන්න හෝ නම ගහන්න" onkeydown="if(event.key==='Enter')${fn}(this.value)"><button onclick="camera(${fn})">Camera</button></div><div id="cam"></div>`;
async function camera(fn){if(cam)return stopCam();if(!window.Html5Qrcode)return alert('Camera library load වුණේ නෑ');cam=new Html5Qrcode('cam');
 try{await cam.start({facingMode:'environment'},{fps:10,qrbox:220},async t=>{await stopCam();fn(t)})}catch(e){cam=null;alert('Camera එක open කරන්න බෑ. Permission බලන්න.')}}
const find=q=>{q=q.trim().toLowerCase();const a=all('item');return a.find(i=>i.code.toLowerCase()===q)||a.find(i=>q&&i.name.toLowerCase().includes(q))};
function add(q){const i=find(q);if(!i){if(confirm('අලුත් බඩුවක්. Stock එකට දාන්නද?')){show('items');$('#ic').value=q}return}
 const l=cart.find(l=>l.id===i.id);l?l.q++:cart.push({id:i.id,name:i.name,q:1,price:i.price,cost:i.cost,note:''});V.sale()}
const total=()=>cart.reduce((a,l)=>a+l.q*l.price,0);
let draft={cust:'',disc:0,paid:''};
const V={
sale(){$('#m').innerHTML=`<div class="cols"><div>${scanBox('add')}<div class="tiles">${all('item').filter(i=>i.svc).map(i=>`<button onclick="add('${esc(i.code)}')">${esc(i.name)}</button>`).join('')}</div></div>
<div><table><tr><th>බඩුව<th>ගණන<th>මිල<th></tr>${cart.map((l,n)=>`<tr><td>${esc(l.name)}<br><input placeholder="IMEI / note" value="${esc(l.note)}" onchange="cart[${n}].note=this.value"><td><input type="number" min="1" value="${l.q}" onchange="cart[${n}].q=Math.max(+this.value,1);V.sale()"><td><input type="number" min="0" value="${l.price}" onchange="cart[${n}].price=Math.max(+this.value,0);V.sale()"><td><button class="s" onclick="cart.splice(${n},1);V.sale()">✕</button>`).join('')}</table>
<label>Customer<select onchange="draft.cust=this.value"><option value="">Walk-in</option>${all('cust').map(c=>`<option value="${c.id}" ${c.id===draft.cust?'selected':''}>${esc(c.name)} ${esc(c.tel)}</option>`).join('')}</select></label>
<label>Discount<input type="number" value="${draft.disc}" onchange="draft.disc=+this.value;V.sale()"></label>
<div class="tot">රු. ${rs(total()-draft.disc)}</div><label>දුන් මුදල<input type="number" value="${esc(draft.paid)}" onchange="draft.paid=this.value"></label>
<button onclick="pay()">බිල් එක save කරන්න</button></div></div>`;$('#code').focus()},
items(){$('#m').innerHTML=`${scanBox('edit')}<div class="cols"><div><input type="hidden" id="iid"><label>Code (හිස් නම් අලුතින් හැදේ)<input id="ic"></label><label>නම<input id="in"></label>${own()?'<label>ගත් මිල<input id="ico" type="number"></label>':''}<label>විකුණන මිල<input id="ip" type="number"></label><label>Stock එකට එකතු කරන ගණන<input id="iq" type="number"></label><label><input type="checkbox" id="is" style="width:auto"> සේවාවක් (stock නෑ)</label><button onclick="saveItem()">Save</button></div>
<div><table><tr><th>බඩුව<th>Stock<th>මිල<th></tr>${all('item').map(i=>`<tr><td>${esc(i.name)}<br><small>${esc(i.code)}</small><td>${i.svc?'-':stock(i.id)}<td>${rs(i.price)}<td><button class="s" onclick="edit('${esc(i.code)}')">Edit</button> <button class="s" onclick="labels('${i.id}')">Label</button>`).join('')}</table></div></div>`},
cust(){$('#m').innerHTML=`<div class="cols"><div><label>නම<input id="cn"></label><label>WhatsApp අංකය<input id="ct" inputmode="tel"></label><label>ලිපිනය<input id="ca"></label><button onclick="saveCust()">Register කරන්න</button></div>
<table>${all('cust').map(c=>`<tr><td>${esc(c.name)}<td>${esc(c.tel)}<td>${esc(c.addr)}`).join('')}</table></div>`},
bills(){const d=new Date().toDateString(),a=all('sale').filter(s=>new Date(s.at).toDateString()===d).sort((x,y)=>y.at-x.at);
 $('#m').innerHTML=`<div class="tot">අද විකුණුම් රු. ${rs(a.reduce((x,s)=>x+s.total,0))}</div>${own()?`<p>දළ ලාභය රු. ${rs(a.reduce((x,s)=>x+s.total-s.lines.reduce((c,l)=>c+l.q*(l.cost||0),0),0))}</p>`:''}<table>${a.map(s=>`<tr><td>${esc(s.no)}<br><small>${esc(s.by)}</small><td>${rs(s.total)}<td><button class="s" onclick="printBill(D['${s.id}'])">Print</button> <button class="s" onclick="wa('${s.id}')">WhatsApp</button>`).join('')}</table>`},
set(){const c=cfg(),f=(k,n)=>`<label>${n}<input id="f_${k}" value="${esc(c[k])}"></label>`;
 $('#m').innerHTML=`<div class="cols"><div><h3>Logo සහ බිල් එක</h3><label>Logo<input type="file" accept="image/*" onchange="logo(this.files[0])"></label><button class="s" onclick="saveCfg({logo:''})">Logo අයින් කරන්න</button>${f('name','ආයතනයේ නම')}${f('addr','ලිපිනය')}${f('reg','Reg No')}${f('tel','WhatsApp & Tel')}${f('foot','බිල් එකේ යට වාක්‍යය')}
<label>Paper<select id="f_paper">${['A5','A4','80mm','58mm'].map(p=>`<option ${p===c.paper?'selected':''}>${p}</option>`).join('')}</select></label>${f('size','අකුරු size')}<button onclick="saveForm()">Save</button> <button class="s" onclick="saveForm();printBill({no:'TEST-1',at:Date.now(),by:me.name,lines:[{name:'Photocopy',q:5,price:10}],disc:0,total:50,paid:100})">Test print</button></div>
<div><h3>Staff</h3><label>නම<input id="sn"></label><label>PIN<input id="sp" type="password"></label><button onclick="addStaff()">Staff එකතු කරන්න</button><table>${all('user').map(u=>`<tr><td>${esc(u.name)}<td>${u.role}<td>${u.id===me.id?'(දැන් login)':`<button class="s" onclick="if(confirm('මේ account එක අයින් කරන්නද?')){put({...D['${u.id}'],del:1});V.set();sync()}">අයින් කරන්න</button>`}`).join('')}</table><h3>Sync</h3>${syncForm()}</div></div>`}};

/* actions */
function pay(){if(!cart.length)return alert('බිල් එක හිස්');const t=total()-draft.disc,dev=ls('dev')||'PC1';
 const n=all('sale').filter(s=>s.dev===dev).reduce((m,s)=>Math.max(m,s.n),0)+1;
 const s={id:uid(),t:'sale',dev,n,no:dev+'-'+String(n).padStart(4,'0'),at:Date.now(),by:me.name,cust:draft.cust,lines:cart,disc:draft.disc,total:t,paid:draft.paid===''?t:+draft.paid};
 if(s.paid<t)return alert('මුදල මදි. ණය කොටස තාම හදලා නෑ.');
 put(s);cart=[];draft={cust:'',disc:0,paid:''};V.sale();sync();printBill(s)}
function edit(q){const i=find(q);if(!i){$('#iid').value='';$('#ic').value=q;$('#in').focus();return}
 $('#iid').value=i.id;$('#ic').value=i.code;$('#in').value=i.name;$('#ip').value=i.price;if(own())$('#ico').value=i.cost;$('#is').checked=i.svc;$('#icat').value=i.cat||'';scrollTo(0,0)}
function saveItem(){const old=D[$('#iid').value];let code=$('#ic').value.trim();const name=$('#in').value.trim();if(!name)return alert('නම දාන්න');
 if(!code)code='HD'+(ls('dev')||'PC1')+'-'+Date.now().toString().slice(-6);
 if(all('item').some(i=>i.code===code&&i.id!==old?.id))return alert('මේ code එක දැනටමත් තියෙනවා. Scan කරලා edit කරන්න.');
 const i={id:old?.id||uid(),t:'item',code,name,price:+$('#ip').value,cost:own()?+$('#ico').value:old?.cost||0,svc:$('#is').checked,cat:$('#icat')?.value||''};put(i);
 const q=+$('#iq').value;if(q&&!i.svc)put({id:uid(),t:'move',item:i.id,qty:q,by:me.name,at:Date.now()});V.items();sync()}
function saveCust(){const name=$('#cn').value.trim(),tel=$('#ct').value.trim();if(!name||!tel)return alert('නම සහ අංකය දාන්න');
 if(all('cust').some(c=>c.tel===tel))return alert('මේ අංකය දැනටමත් register කරලා');put({id:uid(),t:'cust',name,tel,addr:$('#ca').value});V.cust();sync()}
async function addStaff(){const name=$('#sn').value.trim(),p=$('#sp').value;if(!name||p.length<4)return alert('නම සහ ඉලක්කම් 4+ PIN එකක් දාන්න');put({id:uid(),t:'user',name,role:'staff',pin:await hash(p)});V.set();sync()}
function saveCfg(o){put({...cfg(),...o,id:'cfg',t:'cfg'});V.set();head();sync()}
const saveForm=()=>saveCfg(Object.fromEntries(['name','addr','reg','tel','foot','paper','size'].map(k=>[k,$('#f_'+k).value])));
function logo(f){if(!f)return;const im=new Image();im.onload=()=>{const k=200/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);saveCfg({logo:c.toDataURL('image/jpeg',.85)});URL.revokeObjectURL(im.src)};im.src=URL.createObjectURL(f)}

/* print */
function doPrint(html,page){$('#print').innerHTML=`<style>@page{${page}}</style>`+html;setTimeout(()=>print(),300)}
function printBill(s){const c=cfg(),small=c.paper.endsWith('mm');
 doPrint(`<div style="font-size:${+c.size||13}px;${small?'width:'+(parseInt(c.paper)-8)+'mm':''}"><div class="h">${c.logo?`<img class="logo" src="${esc(c.logo)}">`:''}<h2 style="margin:4px">${esc(c.name)}</h2>${esc(c.addr)}<br>Reg No: ${esc(c.reg)}<br>WhatsApp & Tel: ${esc(c.tel)}</div>
<p>${esc(s.no)} | ${new Date(s.at).toLocaleString('en-GB')}<br>${esc(s.by)} ${esc(D[s.cust]?.name||'')}</p><table>${s.lines.map(l=>`<tr><td>${esc(l.name)} ${esc(l.note)}<td>${l.q} × ${rs(l.price)}<td style="text-align:right">${rs(l.q*l.price)}`).join('')}</table>
<p style="text-align:right">Discount: ${rs(s.disc)}<br><b>එකතුව: රු. ${rs(s.total)}</b><br>දුන් මුදල: ${rs(s.paid)}<br>ඉතිරි: ${rs(s.paid-s.total)}</p><p class="h">${esc(c.foot)}</p></div>`,small?'margin:2mm':`size:${c.paper};margin:8mm`)}
function wa(id){const s=D[id],c=cfg(),tel=(D[s.cust]?.tel||prompt('WhatsApp අංකය')||'').replace(/\D/g,'').replace(/^0/,'94');if(!tel)return;
 open(`https://wa.me/${tel}?text=`+encodeURIComponent(`${c.name}\n${s.no}\n`+s.lines.map(l=>`${l.name} ${l.q} × ${rs(l.price)}`).join('\n')+`\nඑකතුව: රු. ${rs(s.total)}\n${c.foot}`))}
function labels(id){if(!window.JsBarcode)return alert('Barcode library load වුණේ නෑ');const i=D[id],n=Math.min(+prompt('Label කීයක්ද?',24)||0,200);if(!n)return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');try{JsBarcode(svg,i.code,{height:40,fontSize:12,margin:2})}catch(e){return alert('මේ code එකෙන් barcode හදන්න බෑ')}
 doPrint(`<div class="labels">${`<div>${esc(i.name)} රු.${rs(i.price)}<br>${svg.outerHTML}</div>`.repeat(n)}</div>`,'size:A4;margin:8mm')}

/* start */
const rq=indexedDB.open('hdpos',1);rq.onupgradeneeded=()=>rq.result.createObjectStore('r',{keyPath:'id'});
rq.onsuccess=()=>{db=rq.result;db.transaction('r').objectStore('r').getAll().onsuccess=e=>{e.target.result.forEach(r=>D[r.id]=r);
 if(!ls('seed')){['Photocopy','Print (B&W)','Colour Print','Scan','Laminating','Binding','Type Setting'].forEach((name,k)=>{if(!D['svc'+k])put({id:'svc'+k,t:'item',code:'SV'+k,name,price:0,cost:0,svc:true},1)});ls('seed',1)}
 login();sync()}};
setInterval(sync,30000);addEventListener('online',()=>{head();sync()});addEventListener('offline',head);
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
