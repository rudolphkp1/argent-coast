/* Combat tab. The page's main script calls CT.start({db,save,remove,toast,esc,uid}, saved). */
window.CT=(()=>{
const $=i=>document.getElementById(i);
const CONDS=['Concentrating','Blinded','Charmed','Deafened','Exhaustion','Frightened','Grappled','Incapacitated','Invisible','Paralyzed','Petrified','Poisoned','Prone','Restrained','Stunned','Unconscious'];
const ORD=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th'],HUES=['#1f5fa8','#2f6b3a','#5b3a8c','#8a5a0b','#0f6f78','#8c3a6b'];
const FULL=['2','3','42','43','432','433','4331','4332','43331','43332','433321','433321','4333211','4333211','43332111','43332111','433321111','433331111','433332111','433332211'];
let A,all=[],st={round:1,turn:null,cols:12,rows:12},ok={},sel=null,ed=null,hid=null,cid=null,drag=null;
const n=v=>v===''||v==null||!isFinite(v)?null:Number(v),hue=c=>/^#[0-9a-f]{6}$/i.test(c.color)?c.color:'#56626b';
const kind=c=>['pc','ally','enemy'].includes(c.kind)?c.kind:'enemy',size=c=>Math.min(4,Math.max(1,n(c.size)||1));
const get=id=>all.find(c=>c.id===id),slots=c=>Array.from({length:9},(_,i)=>({max:n(c.slots?.[i]?.max)||0,used:n(c.slots?.[i]?.used)||0})),conds=c=>Array.isArray(c.conds)?c.conds:[];
const order=()=>[...all].sort((a,b)=>(n(b.init)??-99)-(n(a.init)??-99)||(n(b.mod)||0)-(n(a.mod)||0)||String(a.name).localeCompare(b.name));
const down=c=>n(c.hp)===0,out=c=>down(c)&&kind(c)==='enemy',placed=c=>n(c.x)!=null&&n(c.y)!=null;
const abbr=s=>{s=String(s||'?').trim();const d=s.match(/\d+$/);return d?s[0].toUpperCase()+d[0]:s.slice(0,2)};
function put(c){const i=all.findIndex(x=>x.id===c.id);i<0?all.push(c):all[i]=c;draw();A.save('combatants',c)}
function state(o){st={...st,...o};draw();A.save('combat',{id:'state',...st})}
const tok=(c,at)=>`<button class="tok ${kind(c)} ${st.turn===c.id?'turn':''} ${sel===c.id?'sel':''} ${down(c)?'down':''}" data-tok="${A.esc(c.id)}" style="--c:${hue(c)};--n:${size(c)}${at?`;--x:${Math.min(st.cols-size(c),Math.max(0,n(c.x)))};--y:${Math.min(st.rows-size(c),Math.max(0,n(c.y)))}`:''}" aria-label="${A.esc(c.name)}${sel===c.id?', selected':''}">${A.esc(abbr(c.name))}</button>`;
function card(c){const h=n(c.hp),m=n(c.max),p=m?Math.max(0,Math.min(100,h/m*100)):0,s=slots(c),t=n(c.temp)||0;
  return `<article class="fighter ${st.turn===c.id?'turn':''} ${down(c)?'down':''}" data-id="${A.esc(c.id)}" style="--c:${hue(c)}"><div class="r"><button class="ini" data-a="init" aria-label="Initiative for ${A.esc(c.name)}">${n(c.init)??'–'}</button><button class="nm" data-a="edit">${A.esc(c.name)}<small>${n(c.ac)!=null?'AC '+n(c.ac):'Set AC'}${down(c)?', down':''}</small></button><button class="hp" data-a="hp">${m==null?'Set health':`${h} / ${m}${t?' +'+t:''}`}</button></div>
${m==null?'':`<div class="meter"><i class="${p<=25?'low':p<=50?'mid':''}" style="width:${p}%"></i></div>`}
${s.some(x=>x.max)?`<div class="sl">${s.map((x,i)=>x.max?`<div><span>${ORD[i]}</span>${Array.from({length:x.max},(_,j)=>{const on=j<x.max-x.used;return `<button class="pip ${on?'on':''}" data-a="slot" data-l="${i}" data-on="${on?1:0}" aria-label="${ORD[i]} level slot, ${on?'available':'used'}"><i></i></button>`}).join('')}</div>`:'').join('')}</div>`:''}
<div class="cs">${conds(c).map(x=>`<button class="chip" data-a="uncond" data-v="${A.esc(x)}" aria-label="Remove ${A.esc(x)}">${A.esc(x)} ×</button>`).join('')}<button class="line" data-a="cond">Add condition</button>${s.some(x=>x.max)||kind(c)!=='pc'?'':'<button class="line" data-a="edit">Set spell slots</button>'}</div>${c.note?`<p>${A.esc(c.note)}</p>`:''}</article>`}
function draw(){
  if(!ok.combatants||!ok.combat||drag?.moved)return;
  const f=document.activeElement,fk=f?.closest?.('#combat')&&(f.dataset.tok?`[data-tok="${CSS.escape(f.dataset.tok)}"]`:f.closest('.fighter')&&f.dataset.a?`[data-id="${CSS.escape(f.closest('.fighter').dataset.id)}"] [data-a="${f.dataset.a}"]${f.dataset.l?`[data-l="${f.dataset.l}"]`:''}`:'');
  $('ct-msg').hidden=true;$('fight').hidden=false;
  const L=order(),c=get(st.turn),S=get(sel);if(!S)sel=null;
  $('now').innerHTML=c?`Round ${n(st.round)||1}<b>${A.esc(c.name)}</b>`:`${L.length} in the fight<b>Not started</b>`;
  $('next').textContent=c?'Next turn':'Start combat';$('prev').hidden=!c;
  $('fighters').innerHTML=L.map(card).join('')||'<p>No one is in the fight yet.</p>';
  $('grid').innerHTML=L.filter(placed).sort((a,b)=>size(b)-size(a)).map(x=>tok(x,1)).join('');
  const o=L.filter(x=>!placed(x));$('off').innerHTML=o.length?'<span>Off the grid</span>'+o.map(x=>tok(x)).join(''):'';
  $('hint').innerHTML=S?`<span>Tap a square to ${placed(S)?'move':'place'} ${A.esc(S.name)}.</span>${placed(S)?'<button class="ghosty" id="lift">Take off grid</button>':''}`:'<span>Drag a token, or tap it and then a square. Each square is 5 ft.</span>';
  for(const k of ['cols','rows'])if(document.activeElement!==$('g-'+k))$('g-'+k).value=st[k];
  fit();if(fk)document.querySelector('#combat '+fk)?.focus({preventScroll:true})}
function fit(){const w=$('gwrap').clientWidth-2;if(w<50)return;const s=Math.max(30,Math.min(64,Math.floor(w/st.cols*100)/100)),g=$('grid');g.style.setProperty('--s',s+'px');g.style.width=s*st.cols+'px';g.style.height=s*st.rows+'px';g._s=s}
function move(id,x,y){const c=get(id);if(!c)return;x=Math.max(0,Math.min(st.cols-size(c),x));y=Math.max(0,Math.min(st.rows-size(c),y));
  if(placed(c)){const d=Math.max(Math.abs(x-c.x),Math.abs(y-c.y))*5;if(!d)return draw();const old=c;A.toast(`${c.name} moved ${d} ft.`,'Undo',()=>{const k=get(id);if(k)put({...k,x:old.x,y:old.y})})}
  put({...c,x,y})}
function step(d){const L=order();if(!L.length)return A.toast('Add someone to the fight first.');
  const live=L.filter(c=>!out(c));if(!live.length)return A.toast('Every combatant is down.');
  let i=L.findIndex(c=>c.id===st.turn),r=n(st.round)||1;if(i<0)return state({turn:live[0].id,round:1});
  if(d<0&&r===1&&!L.slice(0,i).some(c=>!out(c)))return A.toast('This is the first turn.');
  do{i+=d;if(i>=L.length){i=0;r++}if(i<0){i=L.length-1;r--}}while(out(L[i]));
  state({turn:L[i].id,round:Math.max(1,r)})}
/* add and edit */
const blank=()=>({name:'',kind:'enemy',init:null,mod:null,hp:null,max:null,temp:null,ac:null,size:1,note:'',conds:[],slots:slots({}),qty:1});
const NUM=['init','mod','hp','max','temp','ac','size','qty'];
function open(d){ed=d;$('eh').textContent=d.id?'Edit combatant':'Add to combat';$('e-del').hidden=!d.id;$('e-qtyw').hidden=!!d.id;
  for(const k of ['name','kind','note',...NUM])$('e-'+k).value=d[k]??'';
  $('e-slots').innerHTML=ORD.map((o,i)=>`<label class="f">${o}<input type="number" inputmode="numeric" min="0" max="9" id="e-s${i}" data-s="${i}" value="${d.slots[i].max||''}"></label>`).join('');
  if(!$('ed').open)$('ed').showModal()}
const edit=c=>open({...blank(),...JSON.parse(JSON.stringify(c)),slots:slots(c)});
const roll=c=>Math.floor(Math.random()*20)+1+(n(c.mod)||0);
function bind(){
  $('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
  $('now').onclick=()=>document.querySelector('.fighter.turn')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
  $('ct-add').onclick=()=>open(blank());
  $('ef').addEventListener('input',e=>{const t=e.target,k=t.id.slice(2);if(t.dataset.s)ed.slots[t.dataset.s].max=Math.min(9,Math.max(0,n(t.value)||0));else if(k in ed||NUM.includes(k))ed[k]=NUM.includes(k)?n(t.value):t.value});
  $('e-fill').onclick=()=>{const ty=$('e-type').value,l=Math.min(20,Math.max(1,n($('e-lvl').value)||1));let a=Array(9).fill(0);
    if(ty==='pact')a[Math.min(5,Math.ceil(l/2))-1]=l<2?1:l<11?2:l<17?3:4;else{const r=ty==='full'?FULL[l-1]:FULL[Math.ceil(l/2)-1];[...r].forEach((x,i)=>a[i]=+x)}
    a.forEach((x,i)=>{ed.slots[i].max=x;$('e-s'+i).value=x||''})};
  $('ef').onsubmit=e=>{e.preventDefault();const {qty,...d}=ed;d.name=String(d.name).trim();if(!d.name)return $('e-name').focus();
    for(const k of ['hp','max','temp'])if(d[k]!=null)d[k]=Math.max(0,d[k]);
    if(d.max==null&&d.hp!=null)d.max=d.hp;if(d.max!=null)d.hp=Math.min(d.max,d.hp??d.max);d.size=size(d);d.slots=d.slots.map(s=>({max:s.max,used:Math.min(s.max,s.used)}));
    if(d.id){$('ed').close();return put(d)}
    const q=Math.min(20,Math.max(1,qty||1));$('ed').close();
    for(let i=1;i<=q;i++){const c=JSON.parse(JSON.stringify(d));if(q>1)c.name=d.name+' '+i;c.color=d.kind==='enemy'?'#a3152a':d.kind==='ally'?'#56626b':HUES[all.filter(x=>x.kind==='pc').length%HUES.length];put({...c,id:A.uid(),x:null,y:null})}};
  $('e-del').onclick=()=>{const c=get(ed.id);$('ed').close();if(!c)return;if(st.turn===c.id){const L=order().filter(x=>x===c||!out(x)),i=L.indexOf(c),w=L[(i+1)%L.length];state({turn:w===c?null:w.id,round:(n(st.round)||1)+(i===L.length-1&&w!==c?1:0)})}
    all=all.filter(x=>x!==c);draw();A.remove('combatants',c.id);A.toast(`${c.name} removed.`,'Undo',()=>put(c))};
  /* health */
  $('hf').onsubmit=e=>e.preventDefault();
  $('hf').onclick=e=>{const k=e.target.dataset.h;if(!k)return;const v=Math.max(0,Math.floor(n($('h-n').value)||0)),c=get(hid);if(!v)return $('h-n').focus();$('hd').close();if(!c)return;
    let h=n(c.hp)||0,t=n(c.temp)||0;if(k==='dmg'){const a=Math.min(t,v);t-=a;h=Math.max(0,h-(v-a))}else if(k==='heal')h=Math.min(c.max,h+v);else t=Math.max(t,v);
    put({...c,hp:h,temp:t});const undo=()=>{const x=get(c.id);if(x)put({...x,hp:c.hp,temp:c.temp})};
    A.toast(k==='dmg'?(h===0?`${c.name} is down.`:conds(c).includes('Concentrating')?`${c.name}: concentration save, DC ${Math.max(10,Math.floor(v/2))}.`:`${c.name} took ${v} damage.`):k==='heal'?`${c.name} healed ${h-(n(c.hp)||0)}.`:`${c.name} has ${t} temporary HP.`,'Undo',undo)};
  /* conditions */
  $('ctog').onclick=e=>{const v=e.target.dataset.v,c=get(cid);if(!v||!c)return;const a=conds(c);put({...c,conds:a.includes(v)?a.filter(x=>x!==v):[...a,v]});drawConds()};
  /* initiative */
  $('ct-init').onclick=()=>openInit();
  $('ilist').onclick=e=>{const id=e.target.dataset.roll;if(id)$('i-'+id).value=roll(get(id))};
  $('i-all').onclick=()=>{for(const c of all)if(kind(c)!=='pc'&&$('i-'+c.id)&&$('i-'+c.id).value==='')$('i-'+c.id).value=roll(c)};
  $('if').onsubmit=e=>{e.preventDefault();const v=all.map(c=>[c,$('i-'+c.id)]).filter(x=>x[1]&&n(x[1].value)!==n(x[0].init)).map(([c,i])=>({...c,init:n(i.value)}));$('id').close();v.forEach(put)};
  /* reset and rest */
  $('ct-reset').onclick=()=>$('rd').showModal();
  $('r-new').onclick=()=>{$('rd').close();const old=all,os=st;all=[];for(const c of old)if(kind(c)==='enemy')A.remove('combatants',c.id);else{const x={...c,init:null};all.push(x);A.save('combatants',x)}sel=null;state({turn:null,round:1});A.toast('Ready for a new fight.','Undo',()=>{all=[];old.forEach(put);state(os)})};
  $('r-rest').onclick=()=>{$('rd').close();const old=all.filter(c=>kind(c)==='pc');for(const c of old)put({...c,hp:c.max??null,temp:null,slots:slots(c).map(s=>({...s,used:0}))});A.toast('Health and spell slots restored.','Undo',()=>old.forEach(put))};
  $('fighters').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const c=get(b.closest('.fighter').dataset.id);if(!c)return;const a=b.dataset.a;
    if(a==='init')openInit(c.id);else if(a==='edit'||a==='hp'&&n(c.max)==null)edit(c);
    else if(a==='hp'){hid=c.id;$('hh').textContent=c.name;$('h-now').textContent=`${n(c.hp)} of ${n(c.max)} HP${n(c.temp)?`, plus ${n(c.temp)} temporary`:''}`;$('h-n').value='';$('hd').showModal();$('h-n').focus()}
    else if(a==='cond'){cid=c.id;$('ch').textContent=c.name;drawConds();$('kd').showModal()}
    else if(a==='uncond')put({...c,conds:conds(c).filter(x=>x!==b.dataset.v)});
    else if(a==='slot'){const s=slots(c),l=+b.dataset.l;s[l].used=Math.max(0,Math.min(s[l].max,s[l].used+(b.dataset.on==='1'?1:-1)));put({...c,slots:s})}};
  /* grid */
  const G=$('grid'),cell=e=>{const r=G.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/G._s),Math.floor((e.clientY-r.top)/G._s)]};
  G.addEventListener('pointerdown',e=>{const t=e.target.closest('.tok');if(!t||e.button)return;const c=get(t.dataset.tok),[x,y]=cell(e);drag={id:c.id,t,sx:e.clientX,sy:e.clientY,ox:x-t.style.getPropertyValue('--x'),oy:y-t.style.getPropertyValue('--y')};G.setPointerCapture(e.pointerId)});
  G.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(!drag.moved&&Math.hypot(dx,dy)<6)return;drag.moved=true;drag.t.style.transform=`translate(${dx}px,${dy}px)`;drag.t.style.zIndex=3});
  G.addEventListener('pointerup',e=>{const d=drag;drag=null;const [x,y]=cell(e);
    if(d?.moved){sel=null;if(x<0||y<0||x>=st.cols||y>=st.rows)return draw();return move(d.id,x-d.ox,y-d.oy)}
    if(d){sel=sel===d.id?null:d.id;return draw()}
    if(sel){const id=sel;sel=null;move(id,x,y)}});
  G.addEventListener('pointercancel',()=>{drag=null;draw()});
  $('combat').addEventListener('keydown',e=>{const id=e.target.dataset?.tok;if(!id)return;const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key],c=get(id);if(v&&placed(c)){e.preventDefault();move(id,c.x+v[0],c.y+v[1])}else if(e.key==='Enter'||e.key===' '){if(!e.target.closest('#grid'))return;e.preventDefault();sel=sel===id?null:id;draw()}});
  $('off').onclick=e=>{const id=e.target.closest('.tok')?.dataset.tok;if(id){sel=sel===id?null:id;draw()}};
  $('hint').onclick=e=>{if(e.target.id!=='lift')return;const c=get(sel);sel=null;if(c)put({...c,x:null,y:null})};
  for(const k of ['cols','rows'])$('g-'+k).onchange=e=>{const v=Math.min(40,Math.max(4,Math.round(n(e.target.value)||12)));e.target.value=v;state({[k]:v})};
  new ResizeObserver(fit).observe($('gwrap'));
  for(const d of document.querySelectorAll('dialog.ct')){d.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>d.close())}
  $('ed').addEventListener('close',()=>ed=null)}
function openInit(id){$('ilist').innerHTML=order().map(c=>`<div class="r"><label for="i-${A.esc(c.id)}">${A.esc(c.name)}</label><input type="number" inputmode="numeric" step="any" id="i-${A.esc(c.id)}" value="${n(c.init)??''}"><button type="button" class="line" data-roll="${A.esc(c.id)}">Roll</button></div>`).join('')||'Add someone first.';$('id').showModal();if(id)$('i-'+id).focus()}
function drawConds(){const a=conds(get(cid));$('ctog').innerHTML=CONDS.map(v=>`<button type="button" class="line" data-v="${v}" aria-pressed="${a.includes(v)}">${v}</button>`).join('')}
function listen(col,fn){const w=setTimeout(()=>$('ct-msg').textContent='Combat is taking a while to load. Check your connection.',10000);
  A.db.collection(col).onSnapshot(s=>{clearTimeout(w);if(!s.docs.length&&s.metadata?.fromCache)return;const r=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>a.id<b.id?-1:1),g=JSON.stringify(r);if(ok[col]===g)return;ok[col]=g;fn(r);draw()},()=>{clearTimeout(w);$('ct-msg').textContent='The saved board could not be read on this device.'})}
return{start(api,saved){A=api;bind();
  listen('combatants',r=>{all=r});
  listen('combat',r=>{const s=r.find(x=>x.id==='state')||{};st={round:n(s.round)||1,turn:s.turn||null,cols:Math.min(40,Math.max(4,n(s.cols)||12)),rows:Math.min(40,Math.max(4,n(s.rows)||12))}});
  if(saved?.ed)open(saved.ed)},snap:()=>({ed}),fit};
})();
