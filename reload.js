const NET=['Dialog','Mobitel','Hutch','Airtel'],PRE={'077':0,'076':0,'074':0,'071':1,'070':1,'078':2,'072':2,'075':3};
const floatOf=n=>all('rl').filter(r=>r.net===n).reduce((a,r)=>a+(r.kind==='sell'?-r.amt:r.amt),0);
const isToday=t=>new Date(t).toDateString()===new Date().toDateString();
function addRl(o){put({id:uid(),t:'rl',at:Date.now(),by:me.name,...o});V.reload();sync()}
V.reload=()=>{NET.forEach((n,k)=>{if(!D['sim'+k])put({id:'sim'+k,t:'item',code:'SIM-'+n.toUpperCase(),name:n+' SIM',price:0,cost:0,svc:false},1)});
const c=cfg(),opts=NET.map(n=>`<option>${n}</option>`).join(''),list=all('rl').filter(r=>isToday(r.at)).sort((a,b)=>b.at-a.at);
$('#m').innerHTML=`<div class="tiles">${NET.map(n=>{const b=floatOf(n);return`<div style="border:2px solid ${b<(+c.low||1000)?'red':'#ddd'};border-radius:8px;padding:8px;min-width:130px">${n}<br><b>රු. ${rs(b)}</b></div>`}).join('')}</div>
<div class="cols"><div><h3>Reload</h3><label>Phone අංකය<input id="rp" inputmode="tel" oninput="const n=PRE[this.value.slice(0,3)];if(n!==undefined)$('#rn').value=NET[n]"></label><label>Network<select id="rn">${opts}</select></label><label>මුදල<input id="ra" type="number" min="1"></label><button onclick="sellRl()">Reload එක සටහන් කරන්න</button>
<h3>SIM විකුණන්න</h3><div class="tiles">${NET.map((n,k)=>`<button onclick="sellSim(${k})">${n} (${stock('sim'+k)})</button>`).join('')}</div><small>SIM stock සහ මිල දාන්නේ Stock tab එකෙන්.</small>
${own()?`<h3>Balance දාන්න (Owner)</h3><label>Network<select id="tn">${opts}</select></label><label>ලැබුණු balance එක<input id="ta" type="number"></label><button onclick="topUp('topup')">එකතු කරන්න</button> <button class="s" onclick="topUp('adjust')">ඇත්ත balance එකට හදන්න</button>
<h3>Commission %</h3>${NET.map(n=>`<label>${n}<input id="com${n}" type="number" step="0.01" value="${esc(c['com'+n]||0)}"></label>`).join('')}<label>මේකට වඩා අඩු වුණොත් රතු පාටින්<input id="low" type="number" value="${esc(c.low||1000)}"></label><button onclick="saveCom()">Save</button>`:''}</div>
<div><h3>අද</h3><p>Reload එකතුව රු. ${rs(list.filter(r=>r.kind==='sell').reduce((a,r)=>a+r.amt,0))}${own()?`<br>Commission රු. ${rs(list.reduce((a,r)=>a+(r.profit||0),0))}`:''}</p><table>${list.map(r=>`<tr><td>${new Date(r.at).toLocaleTimeString('en-GB').slice(0,5)}<td>${esc(r.net)}<br><small>${esc(r.phone||(r.kind==='topup'?'Balance දැම්මා':'හැදුවා'))} · ${esc(r.by)}</small><td>${rs(r.amt)}<td>${own()?`<button class="s" onclick="delRl('${r.id}')">✕</button>`:''}`).join('')}</table></div></div>`};
function sellRl(){const phone=$('#rp').value.replace(/\D/g,''),net=$('#rn').value,amt=+$('#ra').value;
 if(!/^0\d{9}$/.test(phone))return alert('අංකය ඉලක්කම් 10ක් වෙන්න ඕන');if(!(amt>0))return alert('මුදල දාන්න');
 if(all('rl').some(r=>r.phone===phone&&r.amt===amt&&Date.now()-r.at<120000)&&!confirm('මේ reload එක දැන් දැම්මා. ආයෙත් දාන්නද?'))return;
 if(amt>floatOf(net)&&!confirm(net+' balance මදි වගේ. එහෙමත් සටහන් කරන්නද?'))return;
 addRl({kind:'sell',net,phone,amt,profit:amt*(+cfg()['com'+net]||0)/100})}
function topUp(kind){const net=$('#tn').value,v=$('#ta').value;if(v==='')return alert('මුදල දාන්න');const amt=kind==='adjust'?+v-floatOf(net):+v;if(amt)addRl({kind,net,amt})}
function delRl(id){if(confirm('මේ සටහන අයින් කරන්නද? Balance එක ආපහු හැදේවි.')){put({...D[id],del:1});V.reload();sync()}}
function saveCom(){put({...cfg(),id:'cfg',t:'cfg',low:$('#low').value,...Object.fromEntries(NET.map(n=>['com'+n,$('#com'+n).value]))});V.reload();sync()}
function sellSim(k){const i=D['sim'+k];show('sale');add(i.code)}
const prevBills=V.bills;
V.bills=()=>{prevBills();const sum=all('rl').filter(r=>r.kind==='sell'&&isToday(r.at)).reduce((a,r)=>a+r.amt,0);
 $('#m').insertAdjacentHTML('afterbegin',`<p><b>අද Reload මුදල: රු. ${rs(sum)}</b></p>`)};
