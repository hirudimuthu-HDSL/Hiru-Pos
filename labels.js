const PRE_L={'65 (38×21mm)':{cols:5,rows:13,w:38.1,h:21.2,top:11,left:4.7,gx:2.5,gy:0,font:7},'24 (64×34mm)':{cols:3,rows:8,w:63.5,h:33.9,top:13,left:7,gx:2.5,gy:0,font:9},'21 (64×38mm)':{cols:3,rows:7,w:63.5,h:38.1,top:15,left:7,gx:2.5,gy:0,font:10},'40 (48×25mm)':{cols:4,rows:10,w:48.5,h:25.4,top:21,left:8,gx:0,gy:0,font:8}};
const LDEF={...PRE_L['24 (64×34mm)'],type:'bar',name:1,price:1,shop:0,border:1};
let lsel={},lq='',lcat='',lstart=1;
const lc=()=>({...LDEF,...cfg().lbl});
function setL(o){put({...cfg(),id:'cfg',t:'cfg',lbl:{...lc(),...o}});V.labels();sync()}
const codeCache={};
function codeImg(code,type){const k=type+code;if(codeCache[k])return codeCache[k];
 try{if(type==='qr'){const d=document.createElement('div');new QRCode(d,{text:code,width:200,height:200});return codeCache[k]=d.querySelector('canvas').toDataURL()}
  const c=document.createElement('canvas');JsBarcode(c,code,{width:3,height:80,fontSize:26,margin:8});return codeCache[k]=c.toDataURL()}catch(e){return''}}
function pages(){const c=lc(),list=[];Object.entries(lsel).forEach(([id,n])=>{if(D[id]&&!D[id].del)for(let k=0;k<n;k++)list.push(D[id])});
 if(!list.length)return[];const per=c.cols*c.rows,slots=[...Array(Math.min(lstart,per)-1).fill(null),...list],out=[];
 for(let p=0;p<slots.length;p+=per)out.push(`<div class="pg" style="position:relative;width:210mm;height:296mm;overflow:hidden;background:#fff;break-after:page">${slots.slice(p,p+per).map((i,n)=>{if(!i)return'';const src=codeImg(i.code,c.type);
  return`<div style="position:absolute;box-sizing:border-box;left:${c.left+(n%c.cols)*(c.w+c.gx)}mm;top:${c.top+Math.floor(n/c.cols)*(c.h+c.gy)}mm;width:${c.w}mm;height:${c.h}mm;padding:1mm;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.15;font-size:${c.font}pt;${c.border?'border:1px dashed #999':''}">
  ${c.shop?`<b>${esc(cfg().name)}</b>`:''}${c.name?`<div>${esc(i.name)}</div>`:''}${src?`<img src="${src}" style="flex:1;min-height:0;width:100%;object-fit:contain">`:'<div>Code error: '+esc(i.code)+'</div>'}${c.type==='qr'?`<small>${esc(i.code)}</small>`:''}${c.price?`<b>රු. ${rs(i.price)}</b>`:''}</div>`}).join('')}</div>`);
 return out}
function drawPrev(){const p=pages(),n=Object.values(lsel).reduce((a,b)=>a+b,0);
 $('#lcount').textContent=`Labels ${n} · A4 pages ${p.length}`;
 $('#prev').innerHTML=p.length?`<div style="zoom:.55">${p.join('<hr>')}</div>`:'<p>වම් පැත්තෙන් බඩු තෝරලා ගණන දාන්න.</p>'}
function drawList(){const w=lq.toLowerCase();
 $('#llist').innerHTML=all('item').filter(i=>inCat(i.cat,lcat)&&(i.name+' '+i.code).toLowerCase().includes(w)).map(i=>`<tr><td>${esc(i.name)}<br><small>${esc(i.code)}</small><td><input type="number" min="0" max="500" value="${lsel[i.id]||''}" onchange="pick('${i.id}',this.value)">`).join('')}
function pick(id,v){const n=Math.min(Math.max(Math.floor(+v)||0,0),500);n?lsel[id]=n:delete lsel[id];drawPrev()}
function bulk(mode){const w=lq.toLowerCase();if(!mode)lsel={};else all('item').filter(i=>inCat(i.cat,lcat)&&(i.name+' '+i.code).toLowerCase().includes(w)).forEach(i=>{const n=mode==='stock'?(i.svc?0:Math.min(stock(i.id),500)):1;if(n>0)lsel[i.id]=n});drawList();drawPrev()}
function setLC(f){lcat=f;V.labels()}
function printLabels(){const p=pages();if(!p.length)return alert('මුලින් බඩු තෝරන්න');doPrint(`<style>@media print{body,main{margin:0;padding:0}.pg:last-child{break-after:auto!important}}</style>${p.join('')}`,'size:A4;margin:0')}
V.labels=()=>{const c=lc(),num=(k,n)=>`<label>${n}<input type="number" step="0.1" min="0" value="${c[k]}" onchange="setL({${k}:${k==='cols'||k==='rows'?'Math.max(1,Math.floor(+this.value))':'+this.value'}})"></label>`,
 chk=(k,n)=>`<label><input type="checkbox" style="width:auto" ${c[k]?'checked':''} onchange="setL({${k}:this.checked?1:0})"> ${n}</label>`;
 $('#m').innerHTML=`${chips('stock',lcat,'setLC')}<div class="cols"><div><input placeholder="බඩුවේ නම / code" value="${esc(lq)}" oninput="lq=this.value;drawList()">
<div class="row" style="flex-wrap:wrap"><button class="s" onclick="bulk('one')">ඔක්කොටම 1</button><button class="s" onclick="bulk('stock')">Stock ගණනට</button><button class="s" onclick="bulk('')">Clear</button></div><div style="max-height:45vh;overflow:auto"><table id="llist"></table></div>
<h3>A4 Layout</h3><label>Sticker sheet<select onchange="if(PRE_L[this.value])setL(PRE_L[this.value])"><option>තෝරන්න / custom</option>${Object.keys(PRE_L).map(k=>`<option>${k}</option>`).join('')}</select></label>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8px">${num('cols','Columns')}${num('rows','Rows')}${num('w','Width mm')}${num('h','Height mm')}${num('top','උඩ margin mm')}${num('left','වම් margin mm')}${num('gx','හරස් gap mm')}${num('gy','සිරස් gap mm')}${num('font','අකුරු size')}<label>Code<select onchange="setL({type:this.value})"><option value="bar">Barcode</option><option value="qr" ${c.type==='qr'?'selected':''}>QR</option></select></label></div>
${chk('name','නම')}${chk('price','මිල')}${chk('shop','කඩේ නම')}${chk('border','Border (test කරන්න)')}<label>පටන් ගන්න sticker අංකය<input type="number" min="1" value="${lstart}" onchange="lstart=Math.max(1,Math.floor(+this.value)||1);drawPrev()"></label></div>
<div><div class="row"><button onclick="printLabels()">Print labels</button><b id="lcount"></b></div><div id="prev" style="overflow:auto;background:#888;padding:8px;max-height:85vh"></div></div></div>`;drawList();drawPrev()};
labels=id=>{lsel={[id]:lc().cols};lcat='';lq='';show('labels')};
