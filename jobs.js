const ST=['ලැබුණා','කරමින්','ලෑස්තියි','භාර දුන්නා','අවලංගුයි'];
let jc='',js=-1,jq='',ed=null;
const got=j=>j.pays.reduce((a,p)=>a+p.amt,0),bal=j=>j.total-got(j);
const linesOf=j=>j.lines||[{id:'',name:j.type,q:1,price:j.total,disc:0,cost:0}];
const tidOf=j=>j.tid||all('cat').find(c=>c.kind==='job'&&c.parent&&c.name===j.type)?.id||'jt4_0';
const typeName=j=>catName(tidOf(j))||j.type;
const sumL=l=>l.q*l.price-l.disc;
const jobTotal=()=>ed.lines.reduce((a,l)=>a+sumL(l),0)-ed.disc;
const baseStock=stock;
stock=id=>baseStock(id)-all('job').filter(j=>j.st!==4).reduce((a,j)=>a+(j.lines||[]).reduce((x,l)=>x+(l.id===id?l.q:0),0),0);
function saveJob(j){put(j);V.jobs();sync()}
function setJC(f){jc=f;jq='';V.jobs()}
function searchJob(q){jq=q.trim().toLowerCase();ed=null;V.jobs()}
V.jobs=()=>{seedCats();if(ed)return editor();
 const inC=all('job').filter(j=>inCat(tidOf(j),jc));
 const list=(jq?all('job').filter(j=>(j.no+' '+(D[j.cust]?.name||'')+' '+(D[j.cust]?.tel||'')+' '+j.serial).toLowerCase().includes(jq)):inC.filter(j=>js<0||j.st===js)).sort((a,b)=>(a.st>2)-(b.st>2)||(a.due||'9').localeCompare(b.due||'9'));
 const today=new Date().toLocaleDateString('en-CA');
 $('#m').innerHTML=`${scanBox('searchJob')}<div class="row"><button onclick="openJob()">+ අලුත් job</button>${catBtn()}</div>${chips('job',jc,'setJC')}
<div class="row" style="flex-wrap:wrap"><button class="${js<0?'':'s'}" onclick="js=-1;jq='';V.jobs()">ඔක්කොම (${inC.length})</button>${ST.map((s,i)=>`<button class="${js===i?'':'s'}" onclick="js=${i};jq='';V.jobs()">${s} (${inC.filter(j=>j.st===i).length})</button>`).join('')}</div>
<table>${list.map(j=>`<tr><td><b>${esc(j.no)}</b> ${esc(typeName(j))}<br>${esc(D[j.cust]?.name)} ${esc(D[j.cust]?.tel)}<br><small>${esc(j.desc)} ${esc(j.serial)}</small><br><small style="${j.st<2&&j.due&&j.due<today?'color:red;font-weight:700':''}">දෙන දවස: ${esc(j.due||'-')}</small><br>මුළු ${rs(j.total)} | ඉතිරි <b>${rs(j.st===4?0:bal(j))}</b><br>
<select style="width:auto" ${j.st>2?'disabled':''} onchange="setSt('${j.id}',+this.value)">${ST.map((s,i)=>`<option value="${i}" ${i===j.st?'selected':''}>${s}</option>`).join('')}</select>
${j.st<3?`<button class="s" onclick="openJob('${j.id}')">Edit / බිල</button> <button class="s" onclick="payJob('${j.id}')">මුදල් ගන්න</button>`:`<select style="width:auto" onchange="moveJob('${j.id}',this.value)">${catOpts('job',tidOf(j),1)}</select>`} <button class="s" onclick="printJob(D['${j.id}'])">Print</button> <button class="s" onclick="sticker('${j.id}')">Sticker</button> <button class="s" onclick="waJob('${j.id}')">WhatsApp</button>`).join('')||'<tr><td>Job නෑ'}</table>`};
function moveJob(id,tid){saveJob({...D[id],tid,type:D[tid].name})}
function openJob(id){const j=D[id];ed=j?{id,cust:j.cust,tid:tidOf(j),desc:j.desc,serial:j.serial,due:j.due,disc:j.disc||0,adv:0,lines:linesOf(j).map(l=>({...l}))}:{cust:'',tid:kids(jc)[0]?.id||(D[jc]?.parent?jc:''),desc:'',serial:'',due:'',disc:0,adv:0,lines:[]};V.jobs()}
function editor(){const f=(k,n,t='text')=>`<label>${n}<input type="${t}" value="${esc(ed[k])}" onchange="ed.${k}=${t==='number'?'+this.value':'this.value'};editor()"></label>`;
 const cell=(n,k)=>`<td><input type="number" min="0" value="${ed.lines[n][k]}" onchange="ed.lines[${n}].${k}=Math.max(+this.value,0);editor()">`;
 $('#m').innerHTML=`<h3>${ed.id?esc(D[ed.id].no):'අලුත් job'}</h3><div class="cols"><div><label>Customer<select onchange="ed.cust=this.value"><option value="">තෝරන්න</option>${all('cust').map(c=>`<option value="${c.id}" ${c.id===ed.cust?'selected':''}>${esc(c.name)} ${esc(c.tel)}</option>`).join('')}</select></label><button class="s" onclick="show('cust')">අලුත් customer</button>
<label>Category / වර්ගය<select onchange="ed.tid=this.value"><option value="">තෝරන්න</option>${catOpts('job',ed.tid,1)}</select></label>${f('desc','විස්තර / දෝෂය')}${f('serial','IMEI / serial / භාරගත් දේවල්')}${f('due','දෙන දවස','date')}</div>
<div><h3>බිල</h3><label>Stock එකෙන්<select onchange="addLine(this.value)"><option value="">බඩුවක් තෝරන්න</option>${all('item').map(i=>`<option value="${i.id}">${esc(i.name)} ${i.svc?'':'('+stock(i.id)+')'}</option>`).join('')}</select></label><button class="s" onclick="addLine('')">+ අතින් වියදමක්</button>
<div style="overflow:auto"><table><tr><th>විස්තරය<th>ගණන<th>මිල<th>Discount${own()?'<th>ගත් මිල (එකක)':''}<th></tr>${ed.lines.map((l,n)=>`<tr><td><input style="width:130px" value="${esc(l.name)}" onchange="ed.lines[${n}].name=this.value">${cell(n,'q')}${cell(n,'price')}${cell(n,'disc')}${own()?cell(n,'cost'):''}<td><button class="s" onclick="ed.lines.splice(${n},1);editor()">✕</button>`).join('')}</table></div>
${f('disc','මුළු බිලට Discount','number')}<div class="tot">Total රු. ${rs(jobTotal())}</div>${ed.id?`<p>ගෙවූ: ${rs(got(D[ed.id]))} | ඉතිරි: ${rs(jobTotal()-got(D[ed.id]))}</p>`:f('adv','Advance','number')}
<button onclick="commitJob()">Job එක save කරන්න</button> <button class="s" onclick="ed=null;V.jobs()">ආපස්සට</button></div></div>`}
function addLine(id){const i=D[id];if(i&&!i.svc&&stock(id)-ed.lines.filter(l=>l.id===id).reduce((a,l)=>a+l.q,0)+(D[ed.id]?.lines||[]).filter(l=>l.id===id).reduce((a,l)=>a+l.q,0)<1&&!confirm('Stock එකේ නෑ වගේ. එහෙමත් දාන්නද?'))return editor();
 ed.lines.push({id:i?id:'',name:i?i.name:'',q:1,price:i?i.price:0,disc:0,cost:i?i.cost||0:0});editor()}
function commitJob(){const old=D[ed.id],total=jobTotal();
 if(!ed.cust||!ed.tid)return alert('Customer සහ වර්ගය තෝරන්න');if(total<0||ed.adv<0)return alert('මුදල් ගණන් බලන්න');
 if(old?total<got(old):ed.adv>total)return alert('ගෙවූ මුදලට වඩා Total එක අඩුයි');
 const dev=ls('dev')||'PC1',n=all('job').filter(j=>j.dev===dev).reduce((m,j)=>Math.max(m,j.n),0)+1;
 const {id,adv,...x}=ed;
 const j={...(old||{id:uid(),t:'job',dev,n,no:dev+'-J'+String(n).padStart(4,'0'),at:Date.now(),by:me.name,st:0,pays:adv?[{amt:adv,at:Date.now(),by:me.name}]:[]}),...x,type:D[ed.tid].name,total};
 ed=null;saveJob(j);if(!old)printJob(j)}
const pay1=(j,amt)=>[...j.pays,{amt,at:Date.now(),by:me.name}];
function payJob(id){const j=D[id],v=+prompt('ගන්නා මුදල (ඉතිරි '+rs(bal(j))+')',bal(j));if(!(v>0))return;if(v>bal(j))return alert('ඉතිරි මුදලට වඩා වැඩියි');saveJob({...j,pays:pay1(j,v)})}
function setSt(id,st){const j=D[id];let pays=j.pays;
 if(st===3&&bal(j)>0){alert('ඉතිරි මුදල ගන්න ඕන: '+rs(bal(j)));return V.jobs()}
 if(st===4){if(!confirm('Job එක අවලංගු කරන්නද?'))return V.jobs();if(got(j)>0&&confirm('Advance '+rs(got(j))+' ආපහු දුන්නද?'))pays=pay1(j,-got(j))}
 saveJob({...j,st,pays,dt:st===3?Date.now():j.dt});if(st===2&&confirm('Customer ට WhatsApp message එකක් යවන්නද?'))waJob(id)}
function waJob(id){const j=D[id],c=cfg(),tel=(D[j.cust]?.tel||'').replace(/\D/g,'').replace(/^0/,'94');
 open(`https://wa.me/${tel}?text=`+encodeURIComponent(`${c.name}\n${j.no} - ${typeName(j)}\n${j.st===2?'ඔයාගේ වැඩේ ලෑස්තියි.':'Job තත්ත්වය: '+ST[j.st]}\nඉතිරි මුදල: රු. ${rs(j.st===4?0:bal(j))}\n${c.tel}`))}
function codes(no){let h='';if(window.QRCode){const d=document.createElement('div');new QRCode(d,{text:no,width:90,height:90});h+=`<img src="${d.querySelector('canvas').toDataURL()}">`}
 if(window.JsBarcode){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');JsBarcode(s,no,{height:40,fontSize:12,margin:4,width:1.5});h+='<br>'+s.outerHTML}return h}
function sticker(id){const j=D[id];doPrint(`<div style="width:50mm;text-align:center;font-size:11px"><b>${esc(D[j.cust]?.name)}</b> ${esc(j.due)}<br>${codes(j.no)}</div>`,'margin:5mm')}
function printJob(j){const c=cfg(),small=c.paper.endsWith('mm'),r=v=>`<td style="text-align:right">${v}`;
 doPrint(`<div style="font-size:${+c.size||13}px;${small?'width:'+(parseInt(c.paper)-8)+'mm':''}"><div class="h">${c.logo?`<img class="logo" src="${esc(c.logo)}">`:''}<h2 style="margin:4px">${esc(c.name)}</h2>${esc(c.addr)}<br>Reg No: ${esc(c.reg)}<br>WhatsApp & Tel: ${esc(c.tel)}<h3>Job Receipt ${esc(j.no)}</h3></div>
<p>${new Date(j.at).toLocaleString('en-GB')}<br>${esc(D[j.cust]?.name)} ${esc(D[j.cust]?.tel)}<br>${esc(typeName(j))}: ${esc(j.desc)}<br>${esc(j.serial)}<br>දෙන දවස: ${esc(j.due||'-')}</p>
<table>${linesOf(j).filter(l=>l.price).map(l=>`<tr><td>${esc(l.name)}<td>${l.q} × ${rs(l.price)}${r(l.disc?'-'+rs(l.disc):'')}${r(rs(sumL(l)))}`).join('')}</table>
<p style="text-align:right">${j.disc?'Discount: '+rs(j.disc)+'<br>':''}Total: ${rs(j.total)}<br>ගෙවූ මුදල: ${rs(got(j))}<br><b>ඉතිරි: රු. ${rs(bal(j))}</b></p><div class="h">${codes(j.no)}<p>${esc(c.foot)}</p></div></div>`,small?'margin:2mm':`size:${c.paper};margin:8mm`)}
const oldBills=V.bills;
V.bills=()=>{oldBills();const d=new Date().toDateString(),is=t=>t&&new Date(t).toDateString()===d;
 const sum=all('job').flatMap(j=>j.pays).filter(p=>is(p.at)).reduce((a,p)=>a+p.amt,0);
 const pr=all('job').filter(j=>j.st===3&&is(j.dt)).reduce((a,j)=>a+j.total-linesOf(j).reduce((c,l)=>c+l.q*(l.cost||0),0),0);
 $('#m').insertAdjacentHTML('afterbegin',`<p><b>අද Job වලින් ලැබුණු මුදල: රු. ${rs(sum)}</b>${own()?`<br>අද භාර දුන් job වල ලාභය: රු. ${rs(pr)}`:''}</p>`)};
