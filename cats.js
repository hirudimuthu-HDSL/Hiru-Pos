const DEFC={'Printing':['Print','Wedding card','ID card','Binding','Laminating'],'Studio':['Photo','Frame','Video','Editing'],'Phone & Computer':['Phone repair','Computer repair'],'Shop':['බඩු order'],'වෙනත්':['වෙනත්']};
function seedCats(){if(D.jc0)return;Object.entries(DEFC).forEach(([c,subs],i)=>{put({id:'jc'+i,t:'cat',kind:'job',name:c,parent:''},1);subs.forEach((s,k)=>put({id:'jt'+i+'_'+k,t:'cat',kind:'job',name:s,parent:'jc'+i},1))})}
const roots=()=>all('cat').filter(c=>!c.parent).sort((a,b)=>a.name.localeCompare(b.name));
const kids=id=>all('cat').filter(c=>c.parent===id).sort((a,b)=>a.name.localeCompare(b.name));
const catName=id=>{const c=D[id];if(!c||c.del)return'';return(c.parent&&D[c.parent]?D[c.parent].name+' › ':'')+c.name};
const catOpts=(k,sel)=>roots().map(r=>`<optgroup label="${esc(r.name)}">${[r,...kids(r.id)].map(s=>`<option value="${s.id}" ${s.id===sel?'selected':''}>${esc(s.name)}</option>`).join('')}</optgroup>`).join('');
const inCat=(cid,f)=>!f||cid===f||D[cid]?.parent===f;
const chips=(k,f,fn)=>`<div class="row" style="flex-wrap:wrap"><button class="${f?'s':''}" onclick="${fn}('')">ඔක්කොම</button>${roots(k).map(r=>`<button class="${f===r.id?'':'s'}" onclick="${fn}('${r.id}')">${esc(r.name)}</button>`).join('')}</div>`+(f&&D[f]?`<div class="row" style="flex-wrap:wrap">${kids(D[f].parent||f).map(s=>`<button class="${f===s.id?'':'s'}" onclick="${fn}('${s.id}')">${esc(s.name)}</button>`).join('')}</div>`:'');

/* category manager: stock, services, jobs share one tree */
const used=id=>[all('item').filter(i=>i.cat===id).length,all('job').filter(j=>tidOf(j)===id).length];
const usedTxt=id=>{const[i,j]=used(id);return`<small>බඩු/සේවා ${i} · Jobs ${j}</small>`};
V.cats=()=>{seedCats();const btns=id=>`<button class="s" onclick="catEdit('${id}')">Edit</button> <button class="s" onclick="catDel('${id}')">Delete</button>`;
 $('#m').innerHTML=`<h3>Categories (මුළු system එකටම)</h3><button onclick="catAdd('')">+ අලුත් category</button><table>${roots().map(r=>`<tr><td><b>${esc(r.name)}</b> ${usedTxt(r.id)}<td><button onclick="catAdd('${r.id}')">+ Sub</button> ${btns(r.id)}`+kids(r.id).map(s=>`<tr><td style="padding-left:28px">${esc(s.name)} ${usedTxt(s.id)}<td>${btns(s.id)} <select style="width:auto" onchange="catMove('${s.id}',this.value)">${roots().map(o=>`<option value="${o.id}" ${o.id===r.id?'selected':''}>${esc(o.name)}</option>`).join('')}</select>`).join('')).join('')}</table>`};
const catSave=c=>{put(c);V.cats();sync()};
function catAdd(parent){const n=prompt('නම')?.trim();if(n)catSave({id:uid(),t:'cat',name:n,parent})}
function catEdit(id){const n=prompt('අලුත් නම',D[id].name)?.trim();if(n)catSave({...D[id],name:n})}
function catDel(id){if(kids(id).length)return alert('මුලින් sub categories අයින් කරන්න හෝ වෙන category එකකට මාරු කරන්න');if(used(id).some(n=>n))return alert('මේ category එකේ බඩු හෝ jobs තියෙනවා. මුලින් ඒවා වෙන category එකකට මාරු කරන්න');if(confirm(D[id].name+' අයින් කරන්නද?'))catSave({...D[id],del:1})}
function catMove(id,parent){catSave({...D[id],parent})}
const catBtn=()=>own()?`<button class="s" onclick="show('cats')">⚙ Categories</button>`:'';

/* stock and bill screens */
let sf='',bf='';
function setSF(f){sf=f;V.items()}
function setBF(f){bf=f;V.sale()}
const oldItems=V.items;
V.items=()=>{oldItems();
 $('#is').parentElement.insertAdjacentHTML('beforebegin',`<label>Category<select id="icat"><option value="">—</option>${catOpts('stock')}</select></label>`);
 $('#m').insertAdjacentHTML('afterbegin',catBtn()+chips('stock',sf,'setSF'));
 $('#m table').innerHTML='<tr><th>බඩුව<th>Stock<th>මිල<th>'+all('item').filter(i=>inCat(i.cat,sf)).map(i=>`<tr><td>${esc(i.name)}<br><small>${esc(i.code)} ${esc(catName(i.cat))}</small><td>${i.svc?'-':stock(i.id)}<td>${rs(i.price)}<td><button class="s" onclick="edit('${esc(i.code)}')">Edit</button> <button class="s" onclick="labels('${i.id}')">Label</button>`).join('')};
const oldSale=V.sale;
V.sale=()=>{oldSale();const t=$('#m .tiles');
 t.innerHTML=all('item').filter(i=>bf?inCat(i.cat,bf):i.svc).map(i=>`<button onclick="add('${esc(i.code)}')">${esc(i.name)}</button>`).join('');
 t.insertAdjacentHTML('beforebegin',chips('stock',bf,'setBF'))};
const oldSet=V.set;
V.set=()=>{oldSet();$('#m').insertAdjacentHTML('afterbegin',catBtn())};
