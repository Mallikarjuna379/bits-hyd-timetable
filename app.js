const P=D.P,$=i=>document.getElementById(i),days=['M','T','W','Th','F','S'],full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let C=D.C,src='Semester II draft · 405 courses';const ADMIN=!!$('admin');
let S={b:'B.E. Mechanical',m:'M.Sc. Mathematics',y:'4',sel:[],pick:{},lock:{},units:{},free:'',early:false},f='All',q='',msg=[],hist=[];
try{const o=JSON.parse(localStorage[ADMIN?'slotAdmin':'slotPublic']||'null');if(o)Object.assign(S,o)}catch(e){}

const save=()=>{try{localStorage[ADMIN?'slotAdmin':'slotPublic']=JSON.stringify(S)}catch(e){}},snap=()=>hist.push(JSON.stringify(S));
const U=c=>S.units[c]??C[c].u??0,total=a=>a.reduce((s,c)=>s+ +U(c),0),types=c=>{const g={};for(const n in C[c].s)(g[n.replace(/\d+/,'')]??=[]).push(n);return g};
const cells=(c,n)=>C[c].s[n].m.flatMap(([d,h])=>d.flatMap(x=>h.map(y=>x+y)));
const allowed=x=>x.slice(0,-1)!==undefined&&!(S.free&&x.replace(/\d+/,'')==S.free)&&!(S.early&&x.replace(/\D/g,'')=='1');
function solve(list,lock=S.lock,pref=S.pick,filters=true){const need=[];for(const c of list)for(const[t,a]of Object.entries(types(c))){const k=c+'|'+t,l=lock[k];need.push([k,c,l?[l]:[...a].sort((x,y)=>(y==pref[k])-(x==pref[k]))])}
need.sort((a,b)=>a[2].length-b[2].length);const used=new Set,out={};let steps=0;
return(function go(i){if(i==need.length)return true;if(++steps>40000)return false;const[k,c,o]=need[i];for(const n of o){const x=[...new Set(cells(c,n))];if(x.some(v=>used.has(v)||(filters&&!allowed(v))))continue;x.forEach(v=>used.add(v));out[k]=n;if(go(i+1))return true;x.forEach(v=>used.delete(v))}return false})(0)?out:null}
function exam(a,b){const p=C[a],r=[];const q=C[b];if(p.mid&&q.mid&&p.mid[0]==q.mid[0]&&p.mid[1]<q.mid[2]&&q.mid[1]<p.mid[2])r.push('Midsem');if(p.end&&p.end==q.end)r.push('Compre');return r}
function why(c){for(const x of S.sel){const e=exam(c,x);if(e.length)return e.join(' and ')+' clash with '+x}
if(total(S.sel)+ +U(c)>25)return`Takes you to ${total(S.sel)+ +U(c)} units (limit 25)`;
if(solve([...S.sel,c]))return'';
for(const[t,a]of Object.entries(types(c))){const hit=a.map(n=>S.sel.filter(x=>Object.entries(types(x)).some(([tt,b])=>b.every(m=>cells(x,m).some(v=>cells(c,n).includes(v))))));if(hit.every(h=>h.length))return`Every ${({L:'lecture',T:'tutorial',P:'practical'})[t]||t} section clashes with ${[...new Set(hit.flat())].join(', ')}`}
const x=S.sel.find(x=>!solve([x,c],{},{}));if(x)return'Class hours clash with '+x;
if((S.free||S.early)&&solve([...S.sel,c],S.lock,S.pick,false))return'Blocked by your free day or 8 AM filter';
if(Object.keys(S.lock).length&&solve([...S.sel,c],{}))return'Blocked by a pinned section';
return'No section combination fits with all your selected courses'}
function add(c){const r=why(c);if(r)return r;const old={...S.pick},p=solve([...S.sel,c]);S.sel.push(c);S.pick=p;
const moved=Object.keys(old).filter(k=>p[k]&&p[k]!=old[k]).map(k=>`${k.split('|')[0]} ${old[k]} to ${p[k]}`);if(moved.length)msg.push('Sections moved to fit: '+moved.join(', '));return''}
function remove(c){S.sel=S.sel.filter(x=>x!=c);for(const o of[S.pick,S.lock])for(const k in o)if(k.startsWith(c+'|'))delete o[k]}
function cores(){const msc=[S.m,S.b].find(x=>x.startsWith('M.Sc')),other=[S.m,S.b].find(x=>x&&x!=msc),b=P[other],m=P[msc],y=+S.y;let a=[];if(b&&m){if(y==2)a=m[2];if(y==3)a=[...m[3],...b[2].filter(c=>!/^(BITS|ECON|MGTS) /.test(c))];if(y==4)a=b[3]}else a=(b||m)?.[y]||[];return[...new Set(a)].filter(c=>C[c]&&c!='MGTS F211')}
function cat(c){const p=[P[S.b],P[S.m]].filter(Boolean);if(p.some(x=>[...x[2],...x[3]].includes(c)))return'CDC';if(p.some(x=>x.del.includes(c)))return'DEL';return/^(HSS|GS) /.test(c)?'HUEL':'Open'}
const hm=t=>((Math.floor(t/60)+11)%12+1)+':'+String(t%60).padStart(2,'0')+(t<720?' AM':' PM'),mid=c=>C[c].mid?C[c].mid[0]+', '+hm(C[c].mid[1]):'not listed';
function list(){$('count').textContent=Object.keys(C).length;const cache={},w=c=>cache[c]??=why(c),all=Object.keys(C);const fits=all.filter(c=>!S.sel.includes(c)&&!w(c));
$('chips').innerHTML=['All','Fits','CDC','DEL','HUEL','Selected'].map(x=>`<button data-f="${x}" class="${f==x?'on':''}">${x=='Fits'?'Fits '+fits.length:x}</button>`).join('');
let h=(f=='Fits'?fits:f=='Selected'?S.sel:f=='All'?all:all.filter(c=>cat(c)==f)).filter(c=>(c+' '+C[c].t).toLowerCase().includes(q));
if(!q)h=[...h].sort((a,b)=>S.sel.includes(b)-S.sel.includes(a)||(cat(b)=='CDC')-(cat(a)=='CDC'));
$('list').innerHTML=h.slice(0,50).map(c=>{const on=S.sel.includes(c),r=on?'':w(c),ins=Object.values(C[c].s)[0]?.i;
return`<div class="card ${on?'sel':r?'no':''}" data-c="${c}"><header><b>${c} <span class="mu tag">${cat(c)}</span></b><button data-${on?'del':'add'}="${c}" ${r?'disabled':''}>${on?'Remove':r?'Clash':'+ Add'}</button></header><div class="courseName">${C[c].t}</div><div class="mu">${C[c].u??S.units[c]??'?'} units · Midsem ${mid(c)} · Compre ${C[c].end||'not listed'}${ins?'<br>'+ins:''}</div>${r?`<div class="why">${r}</div>`:''}${on?chooser(c):''}</div>`}).join('')+(h.length>50?`<p class=mu>${h.length-50} more. Type to narrow.</p>`:h.length?'':'<p class=mu>No matching course.</p>')}
const hue=c=>[248,174,332,28,207,284,140,357,195,78][S.sel.indexOf(c)%10]??225;
function blocks(c,n,ghost){const k=c+'|'+n.replace(/\d+/,'');return C[c].s[n].m.map(([ds,hs,room])=>ds.map(d=>{const a=Math.min(...hs);return`<button class="b ${ghost?'ghost':''}" data-s="${k}" style="--h:${ghost?190:hue(c)};grid-column:${days.indexOf(d)+2};grid-row:${a+1}/span ${Math.max(...hs)-a+1}"><b>${c} · ${n}</b><br><span class="subject">${C[c].t}</span><br>Room ${room||'not listed'}${S.prof?'<br>'+C[c].s[n].i:''}${S.lock[k]?'<br>Pinned':''}</button>`}).join('')).join('')}
function chooser(c){return Object.entries(types(c)).map(([t,a])=>{const k=c+'|'+t,kind={L:'Lecture',T:'Tutorial',P:'Practical'}[t]||t;return`<label>${kind} professor / section<select data-l="${k}"><option value="">Automatic (now ${S.pick[k]||'none'})</option>${a.map(n=>{const ok=solve(S.sel,{...S.lock,[k]:n}),x=C[c].s[n];return`<option value="${n}" ${S.lock[k]==n?'selected':''} ${ok?'':'disabled'}>${n} · ${x.i} · ${x.m.map(m=>m[0].join('')+' H'+m[1].join(',')).join('; ')}${ok?'':' (clashes)'}</option>`}).join('')}</select></label>`}).join('')}
function download(){if(!S.sel.length)return
const cv=document.createElement('canvas'),g=cv.getContext('2d'),W=1600,cw=250,rh=150,left=100;
const cls=[];for(const k in S.pick){const c=k.split('|')[0],n=S.pick[k];for(const[ds,hs,room]of C[c].s[n].m)for(const d of ds)cls.push({c,n,room,d:days.indexOf(d),a:Math.min(...hs),b:Math.max(...hs)})}
const last=Math.max(9,...cls.map(x=>x.b)),dk=d=>d.split('/').reverse().join('');
const mids=S.sel.filter(c=>C[c].mid).sort((a,b)=>(dk(C[a].mid[0])+String(C[a].mid[1]).padStart(4,'0')).localeCompare(dk(C[b].mid[0])+String(C[b].mid[1]).padStart(4,'0')));
const ek=c=>dk(C[c].end.split(' ')[0])+(C[c].end.endsWith('AN')?1:0),ends=S.sel.filter(c=>C[c].end).sort((a,b)=>ek(a).localeCompare(ek(b)));
const top=130,H=top+last*rh+(mids.length+ends.length)*40+260;cv.width=W;cv.height=H;
g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textBaseline='top';
const text=(t,x,y,size=18,bold=false,col='#15212a')=>{g.font=`${bold?800:600} ${size}px Arial,sans-serif`;g.fillStyle=col;g.fillText(t,x,y)};
const wrap=(t,w,size,bold,max)=>{g.font=`${bold?800:600} ${size}px Arial,sans-serif`;const out=[''];for(const word of t.split(' ')){const l=out[out.length-1],n=l?l+' '+word:word;if(g.measureText(n).width>w&&l)out.push(word);else out[out.length-1]=n}if(out.length>max){out.length=max;out[max-1]+='…'}return out};
text('My timetable',20,20,32,true);text(src+' · '+S.sel.length+' courses · '+total(S.sel)+' units',20,62,18,false,'#5b6b76');
full.forEach((d,i)=>text(d,left+i*cw+10,top-30,20,true));g.strokeStyle='#dce3e8';
for(let h=1;h<=last;h++){const y=top+(h-1)*rh;text((h+6)%12+1+(h<5?' AM':' PM'),15,y+8,18,true);for(let d=0;d<6;d++)g.strokeRect(left+d*cw,y,cw,rh)}
for(const x of cls){const X=left+x.d*cw+4,Y=top+(x.a-1)*rh+4,h=(x.b-x.a+1)*rh-8;g.fillStyle=`hsl(${hue(x.c)} 60% 90%)`;g.fillRect(X,Y,cw-8,h);let y=Y+6;
const line=(t,size,bold,max)=>{for(const l of wrap(t,cw-24,size,bold,max)){text(l,X+8,y,size,bold);y+=size+3}};
line(C[x.c].t,16,true,3);line(x.c+' · '+x.n,15,false,1);line('Room '+(x.room||'not listed'),15,false,1);if(S.prof)line(C[x.c].s[x.n].i,13,false,2)}
let y=top+last*rh+30;
const table=(title,list,info)=>{text(title,20,y,24,true);y+=40;for(const c of list){const[d,t]=info(c);text(d,20,y);text(t,140,y);text(c+'  '+C[c].t,420,y);y+=40}y+=20};
table('Midsem exams 2027 (date/month)',mids,c=>[C[c].mid[0],hm(C[c].mid[1])+' to '+hm(C[c].mid[2])]);
table('Compre exams 2027 (date/month)',ends,c=>C[c].end.split(' '));
cv.toBlob(async blob=>saveFile('my-timetable.png',blob))}
function saveFile(filename,data){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
function grid(ghost){let h='<div class="timeLabel">Time</div>'+full.map((d,i)=>`<div style="grid-row:1;grid-column:${i+2}"><b>${d}</b></div>`).join('');
for(let x=1;x<=12;x++){h+=`<div style="grid-row:${x+1};grid-column:1">${(x+6)%12+1}${x<5?' AM':' PM'}<br><span class=mu>H${x}</span></div>`;for(let d=0;d<6;d++)h+=`<div style="grid-row:${x+1};grid-column:${d+2}"></div>`}
for(const k in S.pick)h+=blocks(k.split('|')[0],S.pick[k]);
if(ghost){const p=solve([...S.sel,ghost]);if(p)for(const k in p)if(k.startsWith(ghost+'|'))h+=blocks(ghost,p[k],1)}$('g').innerHTML=h}
function main(){const bad=[];S.sel.forEach((a,i)=>S.sel.slice(i+1).forEach(b=>{const e=exam(a,b);if(e.length)bad.push(e+' clash: '+a+' and '+b)}));
const by=[...S.sel].sort((a,b)=>{const k=c=>C[c].mid?C[c].mid[0].split('/').reverse().join('')+String(C[c].mid[1]).padStart(4,'0'):'9';return k(a).localeCompare(k(b))});
$('main').innerHTML=`<div class="weekhead"><div><h2>My week</h2><span class="mu">${S.sel.length} ${S.sel.length===1?'course':'courses'} &nbsp;·&nbsp; ${total(S.sel)} / 25 units</span></div><div class="actions"><button id="undo" ${hist.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10h10a6 6 0 1 1 0 12h-3M9 5l-5 5 5 5"/></svg> Undo</button><button id="clr" ${S.sel.length?'':'disabled'}>Clear</button><button id="dl" class="on" ${S.sel.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg> Download<span> PNG</span></button></div></div><div class="filters"><label>Free day <select id=free>${opt(['',...days],S.free).replace(/>(M|T|W|Th|F|S)</g,(_,d)=>'>'+full[days.indexOf(d)]+'<')}</select></label><label><input type=checkbox id=early ${S.early?'checked':''}> No 8 AM</label><label><input type=checkbox id=prof ${S.prof?'checked':''}> Show professors</label></div>${[...msg,...bad].map(m=>`<div class="why">${m}</div>`).join('')}<div class="helper">${S.sel.length?'Select a class to change or pin its section.':'Add a course or load your core courses to start your week.'}</div><div class="w timetable"><div id=g></div></div><h3>Selected courses and exams</h3><div class=w><table><tr><th>Course<th>Units<th>Midsem 2027<th>Compre 2027<th></tr>${by.map(c=>`<tr><td><b>${c}</b> ${C[c].t}<td><input type=number min=0 style=width:64px data-u="${c}" value="${U(c)}" aria-label="Units ${c}"><td>${mid(c)}<td>${C[c].end||'not listed'}<td><button data-del="${c}">Remove</button>`).join('')}</table></div>`;grid()}
const opt=(a,v)=>a.map(x=>`<option value="${x}" ${x==v?'selected':''}>${x||'None'}</option>`).join('');
function draw(){save();const n=Object.keys(P);const na=(a,v)=>opt(a,v).replace('>None<','>None<');$('ms').innerHTML=na(['',...n],S.m);$('bs').innerHTML=na(['',...n.filter(x=>/^B\.(E|Pharm)/.test(x))],S.b);$('ys').innerHTML=opt(['2','3','4'],S.y).replace(/>(\d)</g,'>Year $1<');list();main();$('ttl').textContent=src}
function showExams(all){const a=all?Object.keys(C):S.sel;
const table=(title,get,key,time)=>{const r=a.filter(c=>get(c)).sort((x,y)=>key(x).localeCompare(key(y)));return`<h3>${title}</h3><div class=w><table><tr><th>Date (2027)<th>Time<th>Subject</tr>${r.map(c=>{const v=time(c),clash=!all&&S.sel.some(o=>o!=c&&exam(c,o).includes(title));return`<tr><td>${v[0]}<td>${v[1]}<td><b>${c}</b> ${C[c].t}${clash?' <span class=why>Clash</span>':''}`}).join('')}</table></div>${r.length?'':'<p>No dates listed.</p>'}`};
const dk=d=>d.split('/').reverse().join('');
$('dlg').innerHTML=`<button data-x=1>Close</button><button data-exall="${all?0:1}">${all?'Show my courses only':'Show all courses'}</button>`+(a.length?table('Midsem',c=>C[c].mid,c=>dk(C[c].mid[0])+String(C[c].mid[1]).padStart(4,'0'),c=>[C[c].mid[0],hm(C[c].mid[1])+' to '+hm(C[c].mid[2])])+table('Compre',c=>C[c].end,c=>dk(C[c].end.split(' ')[0])+(C[c].end.endsWith('AN')?1:0),c=>C[c].end.split(' ')):'<p>Add courses first, or show all courses.</p>');
if(!$('dlg').open)$('dlg').showModal()}
function sections(k){const[c,t]=k.split('|');$('dlg').innerHTML=`<h3>${c}: choose section</h3>`+types(c)[t].map(n=>{const ok=solve(S.sel,{...S.lock,[k]:n}),s=C[c].s[n];return`<button data-pin="${k}|${n}" ${ok?'':'disabled'} class="${S.pick[k]==n?'on':''}">${n} · ${s.m.map(m=>m[0].join(' ')+' H'+m[1].join(',')+' '+m[2]).join('; ')} · ${s.i}${ok?'':' (clashes)'}</button>`}).join('')+`<button data-pin="${k}|">Unpin (automatic)</button><button data-x=1>Close</button>`;$('dlg').showModal()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
if(t.id=='dl')return download();
if(t.id=='ex'||d.exall)return showExams(d.exall?d.exall=='1':!S.sel.length);
if(d.f){f=d.f;$('list').scrollTop=0;return list()}if(d.s)return sections(d.s);if(d.x)return $('dlg').close();
if(!['load','undo','clr'].includes(t.id)&&!d.add&&!d.del&&!d.pin)return;
if(t.id=='undo'){const h=hist.pop();if(h)S=JSON.parse(h);msg=[]}
else{snap();msg=[];
if(d.add){const reason=add(d.add);if(reason)msg.push(reason)}else if(d.del)remove(d.del);
else if(d.pin){const[c,ty,n]=d.pin.split('|'),k=c+'|'+ty,l={...S.lock};if(n)l[k]=n;else delete l[k];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}$('dlg').close()}
else if(t.id=='clr'){S.sel=[];S.pick={};S.lock={};S.units={}}
else if(t.id=='load'){S.sel=[];S.pick={};S.lock={};for(const c of cores()){const r=add(c);if(r)msg.push(`${c} not added: ${r}`)}}}
draw()});
document.addEventListener('change',e=>{if(e.target.id=='pdf')return;const t=e.target,key={bs:'b',ms:'m',ys:'y'}[t.id];if(t.id=='q')return;snap();msg=[];
if(t.id=='prof')S.prof=t.checked;else if(t.dataset.l){const l={...S.lock};if(t.value)l[t.dataset.l]=t.value;else delete l[t.dataset.l];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}}else if(key)S[key]=t.value;else if(t.id=='free'||t.id=='early'){const old=S[t.id];S[t.id]=t.id=='free'?t.value:t.checked;const p=solve(S.sel);if(p)S.pick=p;else{S[t.id]=old;msg.push('That filter cannot be applied to your selected courses.')}}else if(t.dataset.u){const n=+t.value,c=t.dataset.u;if(n<0||!Number.isInteger(n)||total(S.sel)-U(c)+n>25)msg.push('Enter whole units within the 25 unit limit.');else S.units[c]=n}draw()});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value.toLowerCase().trim();$('list').scrollTop=0;list()}});
document.addEventListener('mouseover',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid(S.sel.includes(c.dataset.c)?null:c.dataset.c)});
document.addEventListener('mouseout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid()});

// Each browser keeps its own plan. Only the course catalogue is shared.
function reconcile(next,label,updated=false){
 const previous=C, chosen=S.sel.slice(), original={...S.pick};
 C=next;src=label;hist=[];msg=[];
 const changed=chosen.filter(c=>JSON.stringify(previous[c])!==JSON.stringify(C[c]));
 if(updated)msg.push('Timetable updated.'+(changed.length?' Check '+changed.join(', ')+'.':' Your courses are unchanged.'));
 for(const k in S.lock){const c=k.split('|')[0];if(!C[c]?.s[S.lock[k]])delete S.lock[k]}
 S.sel=[];S.pick={};
 for(const c of chosen){
  if(!C[c]){msg.push(c+' is no longer listed.');continue}
  const r=add(c);if(r)msg.push(c+' could not be retained. '+r);
 }
 const p=solve(S.sel,S.lock,original);if(p)S.pick=p;
 draw()
}
let guideTimer;
function note(s,sticky=false){clearTimeout(guideTimer);$('notice').textContent=s;$('notice').hidden=!s;if(!sticky)guideTimer=setTimeout(()=>$('notice').hidden=true,5000)}
$('share').onclick=async()=>{const url=new URL('./',location.href).href;try{await navigator.clipboard.writeText(url);note('Public planner link copied. Your course choices stay private.')}catch{prompt('Public planner link',url)}}
try{if(localStorage.slotTheme==='dark')document.documentElement.classList.add('dark')}catch{}
$('mode').onclick=()=>{const dark=document.documentElement.classList.toggle('dark');try{localStorage.slotTheme=dark?'dark':'light'}catch{}}
async function readPDF(bytes,progress){
 const lib=await import('./pdf.min.js');
 lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.js',location.href).href;
 const result=await parseTT(lib,bytes,progress),values=Object.values(result);
 if(values.length<50||values.filter(c=>Object.values(c.s).some(x=>x.m.length)).length<30)throw Error('Use a full BITS Hyderabad timetable PDF with selectable text.');
 return result
}
let checking=false,version='',draft=false,selectedPDF,lastCheck=0;
const cacheKey='slotwise:hyd:2026-27:catalog:v1';
function label(c){return 'Published timetable · '+Object.keys(c).length+' courses'}
try{const cache=JSON.parse(localStorage.getItem(cacheKey));if(cache?.version&&cache.C){C=cache.C;src=label(C);version=cache.version}}catch{}
async function refresh(){
 if(checking||draft||document.hidden||!location.protocol.startsWith('http'))return;
 checking=true;lastCheck=Date.now();
 try{
 const url='./timetable.pdf?check='+Math.floor(Date.now()/60000);
 const head=await fetch(url,{method:'HEAD',cache:'no-store'});
 if(head.status===404){
 if(version&&!draft){try{localStorage.removeItem(cacheKey)}catch{}version='';reconcile(D.C,'Semester II draft · 405 courses',true)}
 if(!draft)$('ttl').textContent=src;
 return}
 if(!head.ok)throw Error();
 let stamp=head.headers.get('etag')||head.headers.get('last-modified');
 if(stamp&&stamp===version){if(!draft)$('ttl').textContent=src;return}
 const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw Error();
 const buffer=await r.arrayBuffer();
 if(!stamp){stamp=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))).join('.');if(stamp===version)return}
 const next=await readPDF(new Uint8Array(buffer),(p,n)=>{if(!draft)$('ttl').textContent='Reading updated timetable · '+p+' / '+n});
 if(draft)return;
 version=stamp;try{localStorage.setItem(cacheKey,JSON.stringify({C:next,version}))}catch{}
 reconcile(next,label(next),true)
 }catch{if(!draft)$('ttl').textContent=src+' · Update check failed. Retrying shortly.'}
 finally{checking=false}
}
if(ADMIN){
 $('admin').onclick=()=>$('editor').showModal();
 $('up').onclick=()=>$('pdf').click();
 $('pdf').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 const out=$('check');$('publish').hidden=true;$('up').disabled=true;selectedPDF=null;
 try{
 if(file.size>25*1024*1024)throw Error('Choose a PDF under 25 MB.');
 const N=await readPDF(new Uint8Array(await file.arrayBuffer()),(p,n)=>out.textContent='Reading page '+p+' of '+n+'…');
 const codes=Object.keys(N),added=codes.filter(c=>!C[c]),gone=Object.keys(C).filter(c=>!N[c]),changed=codes.filter(c=>C[c]&&JSON.stringify(C[c])!==JSON.stringify(N[c]));
 out.textContent=file.name+' · '+codes.length+' courses. '+added.length+' added, '+gone.length+' removed, '+changed.length+' changed.'+(changed.length?' Review '+changed.slice(0,10).join(', ')+'.':'')+' Close this window to check the preview.';
 selectedPDF=file;draft=true;reconcile(N,'Local preview · '+codes.length+' courses · Unpublished');
 $('publish').hidden=false;
 }catch(err){out.textContent='Could not read this PDF. '+err.message+' Nothing was published.'}
 finally{$('up').disabled=false}
 };
 $('copyPDF').onclick=()=>{if(selectedPDF)saveFile('timetable.pdf',selectedPDF)}
 $('editor').showModal()
}
reconcile(C,src);refresh();setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(Date.now()-lastCheck>20000)refresh()})

