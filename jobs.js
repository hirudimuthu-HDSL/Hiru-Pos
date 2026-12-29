const ST=['ලැබුණා','කරමින්','ලෑස්තියි','භාර දුන්නා','අවලංගු'],TY=['Photo','Frame','Video','Wedding card','ID card','Phone repair','Computer repair','Print','වෙනත්'];
let jf='open',jq='';
const got=j=>j.pays.reduce((a,p)=>a+p.amt,0),bal=j=>j.total-got(j);
const today=()=>new Date().toLocaleDateString('en-CA');
function saveJob(j){put(j);V.jobs();sync()}
V.jobs=()=>{const list=all('job').filter(j=>jq?(j.no+' '+(D[j.cust]?.name||'')+' '+(D[j.cust]?.tel||'')+' '+j.serial).toLowerCase().includes(jq):jf==='all'||j.st<3).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
$('#m').innerHTML=`${scanBox('searchJob')}<div class="cols"><details><summary><b>අලුත් job එකක්</b></summary>
<label>Customer<select id="jc"><option value="">තෝරන්න</option>${all('cust').map(c=>`<option value="${c.id}">${esc(c.name)} ${esc(c.tel)}</option>`).join('')}</select></label><button class="s" onclick="show('cust')">අලුත් customer</button>
<label>වර්ගය<select id="jt">${TY.map(t=>`<option>${t}</option>`).join('')}</select></label><label>විස්තර / දෝෂය<textarea id="jd"></textarea></label><label>IMEI / serial / භාරගත් දේවල්<input id="js"></label>
<label>මුළු මුදල (ඇස්තමේන්තුව)<input id="jv" type="number" min="0"></label><label>Advance<input id="ja" type="number" min="0"></label><label>දෙන දවස<input id="ju" type="date"></label><button onclick="newJob()">Job එක save කරන්න</button></details>
<div><div class="row"><button class="${jf==='open'?'':'s'}" onclick="jf='open';jq='';V.jobs()">ඉතිරි වැඩ</button><button class="${jf==='all'?'':'s'}" onclick="jf='all';jq='';V.jobs()">ඔක්කොම</button></div>
<table>${list.map(j=>`<tr><td><b>${esc(j.no)}</b> ${esc(j.type)}<br>${esc(D[j.cust]?.name)} ${esc(D[j.cust]?.tel)}<br><small>${esc(j.desc)} ${esc(j.serial)}</small><br><small style="${j.st<2&&j.due&&j.due<today()?'color:red;font-weight:700':''}">දෙන දවස: ${esc(j.due||'-')}</small><br>මුළු ${rs(j.total)} | ඉතිරි <b>${rs(j.st===4?0:bal(j))}</b><br>
<select style="width:auto" ${j.st>2?'disabled':''} onchange="setSt('${j.id}',+this.value)">${ST.map((s,i)=>`<option value="${i}" ${i===j.st?'selected':''}>${s}</option>`).join('')}</select>
${j.st<3?`<button class="s" onclick="payJob('${j.id}')">මුදල් ගන්න</button> <button class="s" onclick="price('${j.id}')">මිල වෙනස් කරන්න</button>`:''} <button class="s" onclick="printJob(D['${j.id}'])">Print</button> <button class="s" onclick="waJob('${j.id}')">WhatsApp</button>`).join('')||'<tr><td>Job නෑ'}</table></div></div>`};
function searchJob(q){jq=q.trim().toLowerCase();V.jobs()}
function newJob(){const cust=$('#jc').value,total=+$('#jv').value,adv=+$('#ja').value;
 if(!cust)return alert('Customer තෝරන්න');if(total<0||adv<0||adv>total)return alert('මුදල් ගණන් බලන්න');
 const dev=ls('dev')||'PC1',n=all('job').filter(j=>j.dev===dev).reduce((m,j)=>Math.max(m,j.n),0)+1;
 const j={id:uid(),t:'job',dev,n,no:dev+'-J'+String(n).padStart(4,'0'),at:Date.now(),by:me.name,cust,type:$('#jt').value,desc:$('#jd').value,serial:$('#js').value,total,due:$('#ju').value,st:0,pays:adv?[{amt:adv,at:Date.now(),by:me.name}]:[]};
 saveJob(j);printJob(j)}
const pay1=(j,amt)=>[...j.pays,{amt,at:Date.now(),by:me.name}];
function payJob(id){const j=D[id],v=+prompt('ගන්නා මුදල (ඉතිරි '+rs(bal(j))+')',bal(j));if(!(v>0))return;if(v>bal(j))return alert('ඉතිරි මුදලට වඩා වැඩියි');saveJob({...j,pays:pay1(j,v)})}
function price(id){const j=D[id],v=prompt('අලුත් මුළු මුදල',j.total);if(v===null)return;if(!(+v>=got(j)))return alert('ගත්ත මුදලට වඩා අඩු වෙන්න බෑ');saveJob({...j,total:+v})}
function setSt(id,st){const j=D[id];let pays=j.pays;
 if(st===3&&bal(j)>0){alert('ඉතිරි මුදල ගන්න ඕන: '+rs(bal(j)));return V.jobs()}
 if(st===4){if(!confirm('Job එක අවලංගු කරන්නද?'))return V.jobs();if(got(j)>0&&confirm('Advance '+rs(got(j))+' ආපහු දුන්නද?'))pays=pay1(j,-got(j))}
 saveJob({...j,st,pays});if(st===2&&confirm('Customer ට WhatsApp message එකක් යවන්නද?'))waJob(id)}
function waJob(id){const j=D[id],c=cfg(),tel=(D[j.cust]?.tel||'').replace(/\D/g,'').replace(/^0/,'94');
 const msg=j.st===2?'ඔයාගේ වැඩේ ලෑස්තියි.':'Job තත්ත්වය: '+ST[j.st];
 open(`https://wa.me/${tel}?text=`+encodeURIComponent(`${c.name}\n${j.no} - ${j.type}\n${msg}\nඉතිරි මුදල: රු. ${rs(j.st===4?0:bal(j))}\n${c.tel}`))}
function printJob(j){const c=cfg(),small=c.paper.endsWith('mm');let qr='';
 if(window.QRCode){const d=document.createElement('div');new QRCode(d,{text:j.no,width:110,height:110});qr=`<img src="${d.querySelector('canvas').toDataURL()}">`}
 doPrint(`<div style="font-size:${+c.size||13}px;${small?'width:'+(parseInt(c.paper)-8)+'mm':''}"><div class="h">${c.logo?`<img class="logo" src="${esc(c.logo)}">`:''}<h2 style="margin:4px">${esc(c.name)}</h2>${esc(c.addr)}<br>Reg No: ${esc(c.reg)}<br>WhatsApp & Tel: ${esc(c.tel)}<h3>Job Receipt ${esc(j.no)}</h3></div>
<p>${new Date(j.at).toLocaleString('en-GB')}<br>${esc(D[j.cust]?.name)} ${esc(D[j.cust]?.tel)}<br>${esc(j.type)}: ${esc(j.desc)}<br>${esc(j.serial)}<br>දෙන දවස: ${esc(j.due||'-')}</p>
<p>මුළු මුදල: ${rs(j.total)}<br>ගෙවූ මුදල: ${rs(got(j))}<br><b>ඉතිරි: රු. ${rs(bal(j))}</b></p><div class="h">${qr}<p>${esc(c.foot)}</p></div></div>`,small?'margin:2mm':`size:${c.paper};margin:8mm`)}
const oldBills=V.bills;
V.bills=()=>{oldBills();const d=new Date().toDateString(),sum=all('job').flatMap(j=>j.pays).filter(p=>new Date(p.at).toDateString()===d).reduce((a,p)=>a+p.amt,0);
 $('#m').insertAdjacentHTML('afterbegin',`<p><b>අද Job වලින් ලැබුණු මුදල: රු. ${rs(sum)}</b></p>`)};
