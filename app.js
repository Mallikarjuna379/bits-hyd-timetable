const P=D.P,$=i=>document.getElementById(i),days=['M','T','W','Th','F','S'],full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let C=D.C,src='Semester II draft · 405 courses';const ADMIN=!!$('admin');
let S={b:'B.E. Mechanical',m:'M.Sc. Mathematics',y:'4',sel:[],pick:{},lock:{},units:{},free:'',early:false},f='All',q='',msg=[],hist=[];
try{const o=JSON.parse(localStorage[ADMIN?'slotAdmin':'slotPublic']||'null');if(o)Object.assign(S,o)}catch(e){}

const save=()=>{try{localStorage[ADMIN?'slotAdmin':'slotPublic']=JSON.stringify(S)}catch(e){}},snap=()=>hist.push(JSON.stringify(S));
const U=c=>S.units[c]??C[c].u??0,total=a=>a.reduce((s,c)=>s+ +U(c),0),types=c=>{const g={};for(const n in C[c].s)(g[n.replace(/\d+/,'')]??=[]).push(n);return g};
const meetingCache=new WeakMap();
function cells(c,n){const section=C[c].s[n];if(!meetingCache.has(section))meetingCache.set(section,[...new Set(section.m.flatMap(([d,h])=>d.flatMap(x=>h.map(y=>x+y))))]);return meetingCache.get(section)}
const allowed=x=>x.slice(0,-1)!==undefined&&!(S.free&&x.replace(/\d+/,'')==S.free)&&!(S.early&&x.replace(/\D/g,'')=='1');
function solve(list,lock=S.lock,pref=S.pick,filters=true){const need=[];for(const c of list)for(const[t,a]of Object.entries(types(c))){const k=c+'|'+t,l=lock[k];need.push([k,c,l?[l]:[...a].sort((x,y)=>(y==pref[k])-(x==pref[k]))])}
need.sort((a,b)=>a[2].length-b[2].length);const used=new Set,out={};let steps=0;
return(function go(i){if(i==need.length)return true;if(++steps>40000)return false;const[k,c,o]=need[i];for(const n of o){const x=cells(c,n);if(x.some(v=>used.has(v)||(filters&&!allowed(v))))continue;x.forEach(v=>used.add(v));out[k]=n;if(go(i+1))return true;x.forEach(v=>used.delete(v))}return false})(0)?out:null}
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
function list(){$('count').textContent=Object.keys(C).length;const all=Object.keys(C);
if(!fitCache){const whyMap=Object.create(null);fitCache={whyMap,fits:all.filter(c=>!S.sel.includes(c)&&!(whyMap[c]=why(c)))}}
const {fits,whyMap}=fitCache,w=c=>whyMap[c];
$('chips').innerHTML=['All','Fits','CDC','DEL','HUEL','Selected'].map(x=>`<button data-f="${x}" class="${f==x?'on':''}">${x=='Fits'?'Fits '+fits.length:x}</button>`).join('');
let h=(f=='Fits'?fits:f=='Selected'?S.sel:f=='All'?all:all.filter(c=>cat(c)==f)).filter(c=>(c+' '+C[c].t).toLowerCase().includes(q));
if(!q)h=[...h].sort((a,b)=>S.sel.includes(b)-S.sel.includes(a)||(cat(b)=='CDC')-(cat(a)=='CDC'));
$('list').innerHTML=h.slice(0,50).map(c=>{const on=S.sel.includes(c),r=on?'':w(c),ins=Object.values(C[c].s)[0]?.i;
return`<div class="card ${on?'sel':r?'no':''}" data-c="${c}"><header><b>${c} <span class="mu tag">${cat(c)}</span></b><button data-${on?'del':'add'}="${c}" ${r?'disabled':''}>${on?'Remove':r?'Clash':'+ Add'}</button></header><div class="courseName">${C[c].t}</div><div class="mu">${C[c].u??S.units[c]??'?'} units · Midsem ${mid(c)} · Compre ${C[c].end||'not listed'}${ins?'<br>'+ins:''}</div>${r?`<div class="why">${r}</div>`:''}${on?chooser(c):''}</div>`}).join('')+(h.length>50?`<p class=mu>${h.length-50} more. Type to narrow.</p>`:h.length?'':'<p class=mu>No matching course.</p>')}
const hue=c=>[248,174,332,28,207,284,140,357,195,78][S.sel.indexOf(c)%10]??225;
function blocks(c,n,ghost){const k=c+'|'+n.replace(/\d+/,'');return C[c].s[n].m.map(([ds,hs,room])=>ds.map(d=>{const a=Math.min(...hs);return`<button class="b ${ghost?'ghost':''}" data-s="${k}" style="--h:${ghost?190:hue(c)};grid-column:${days.indexOf(d)+2};grid-row:${a+1}/span ${Math.max(...hs)-a+1}"><b>${c} · ${n}</b><br><span class="subject">${C[c].t}</span><br>Room ${room||'not listed'}${S.prof?'<br>'+C[c].s[n].i:''}${S.lock[k]?'<br>Pinned':''}</button>`}).join('')).join('')}
function chooser(c){return Object.entries(types(c)).map(([t,a])=>{const k=c+'|'+t,kind={L:'Lecture',T:'Tutorial',P:'Practical'}[t]||t;return`<label>${kind} professor / section<select data-l="${k}"><option value="">Automatic (now ${S.pick[k]||'none'})</option>${a.map(n=>{const ok=solve(S.sel,{...S.lock,[k]:n}),x=C[c].s[n];return`<option value="${n}" ${S.lock[k]==n?'selected':''} ${ok?'':'disabled'}>${n} · ${x.i} · ${x.m.map(m=>m[0].join('')+' H'+m[1].join(',')).join('; ')}${ok?'':' (clashes)'}</option>`}).join('')}</select></label>`}).join('')}
// Theme, schedule and exam views share the same plan.
const lightIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>';
const darkIcon=$('mode').querySelector('svg').outerHTML;
function setTheme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('mode').innerHTML=(dark?lightIcon:darkIcon)+'<span>'+(dark?'Light':'Dark')+' mode</span>';
 $('mode').title='Switch to '+(dark?'light':'dark')+' mode';
 $('mode').setAttribute('aria-label',$('mode').title);
 document.querySelector('meta[name="theme-color"]').content=dark?'#0f1222':'#f4f6fd';
}
setTheme(document.documentElement.classList.contains('dark'));
$('mode').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');setTheme(dark);try{localStorage.slotTheme=dark?'dark':'light'}catch{}};
const phone=matchMedia('(max-width: 860px)');
let pane='courses',layout='',fitCache=null;
function choosePane(next,scroll=true){
 pane=next;
 $('app').dataset.pane=next;
 for(const button of $('panes').children)button.setAttribute('aria-pressed',button.dataset.pane===next);
 if(scroll&&phone.matches)$('panes').scrollIntoView({block:'start'})
}
choosePane('courses',false);
function meetingList(){
 const out=[];
 for(const [k,n] of Object.entries(S.pick)){
  const c=k.split('|')[0],s=C[c].s[n];
  for(const [ds,hs,room] of s.m)for(const day of ds){
   const hours=[...new Set(hs)].sort((a,b)=>a-b);
   for(let j=0;j<hours.length;j++){
    const a=hours[j];while(hours[j+1]===hours[j]+1)j++;
    out.push({c,k,n,d:days.indexOf(day),a,b:hours[j],room:room||'Unlisted',prof:s.i})
   }
  }
 }
 return out.sort((a,b)=>a.d-b.d||a.a-b.a||a.c.localeCompare(b.c))
}
const hour=x=>((x+6)%12+1)+(x<5?' AM':' PM'),periods=x=>'H'+x.a+(x.b>x.a?'–H'+x.b:'');
function agenda(){
 const classes=meetingList(),noTime=S.sel.filter(c=>!classes.some(x=>x.c===c));
 const view=layout||(phone.matches?'agenda':'grid');
 $('weekView').dataset.view=view;
 for(const b of $('layouts').children)b.setAttribute('aria-pressed',b.dataset.layout===view);
 $('weekCount').textContent=S.sel.length;
 $('agenda').innerHTML=S.sel.length?full.map((day,i)=>{
  const rows=classes.filter(x=>x.d===i);
  return '<div class="day"><h3>'+day+'</h3>'+(rows.length?rows.map(x=>`<button class="meeting" data-s="${x.k}" style="--h:${hue(x.c)}"><span>${hour(x.a)}<small>${periods(x)}</small></span><span><strong>${x.c} · ${x.n}</strong><span>${C[x.c].t}</span><small>Room ${x.room}${S.lock[x.k]?' · Pinned':''}${S.prof&&x.prof?'<br>'+x.prof:''}</small></span></button>`).join(''):'<span class="freeDay">No classes</span>')+'</div>'
 }).join('')+(noTime.length?'<p class="helper">No class time listed for '+noTime.join(', ')+'.</p>':''):'<button class="jump" data-pane="courses">Browse courses</button>'
}
phone.addEventListener('change',()=>{layout='';agenda()});
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function examRows(codes,type){
 return codes.map(c=>{
  const course=C[c],mid=type==='Midsem';
  const [date,session]=(mid?course.mid?.[0]:course.end||'')?.trim().split(/\s+/)||[];
  const [day,month]=(date||'').split('/').map(Number);
  const scheduled=!!(day&&month&&months[month-1]);
  const start=scheduled?(mid?course.mid[1]:session==='FN'?0:1):0;
  const when=scheduled?(mid?hm(start)+' – '+hm(course.mid[2]):session==='FN'?'Forenoon (FN)':session==='AN'?'Afternoon (AN)':session||'Session pending'):'Date not listed';
  return {c,type,scheduled,date:scheduled?day+' '+months[month-1]:'—',when,order:scheduled?(month*32+day)*1500+start:Infinity}
 }).sort((a,b)=>a.order-b.order||a.c.localeCompare(b.c))
}
let examType='Both',allExams=false;
function showExams(all,type='Both'){
 allExams=all;examType=type;
 const codes=all?Object.keys(C):S.sel;
 const button=(title,key,val,selected)=>`<button data-${key}="${val}" aria-pressed="${selected}">${title}</button>`;
 const rows=(type==='Both'?['Midsem','Compre']:[type]).flatMap(t=>examRows(codes,t)).sort((a,b)=>a.order-b.order||a.c.localeCompare(b.c));
 const listed=rows.filter(x=>x.scheduled),missing=rows.filter(x=>!x.scheduled);
 const item=x=>`<div class="examItem"><div><b>${x.date}</b><span class="kind ${x.type}">${x.type}</span></div><div><b>${x.c}</b><div>${C[x.c].t}</div><span>${x.when}</span></div></div>`;
 $('dlg').className='exams';
 $('dlg').innerHTML=`<div class="examTop"><div class="title"><h2>Exams · 2027</h2><button data-x="1">Close</button></div>
 <div class="switches">${button('My courses ('+S.sel.length+')','scope','my',!all)}${button('All courses','scope','all',all)}</div>
 <div class="switches">${['Both','Midsem','Compre'].map(t=>button(t==='Both'?'All exams':t,'exam',t,t===type)).join('')}</div>
 <div class="mu">${listed.length} scheduled · Earliest first</div></div>
 <div class="examBody">${listed.map(item).join('')||'<p>'+(codes.length?'No dates listed.':'Add courses or choose All courses.')+'</p>'}
 ${missing.length?'<details><summary>Dates not listed ('+missing.length+')</summary>'+missing.map(item).join('')+'</details>':''}</div>`;
 if(!$('dlg').open)$('dlg').showModal();
 $('dlg').scrollTop=0;
}


// Lay out text before allocating the high-resolution image.
function picture(exams){
 const width=540,canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 if(!g)throw Error('No canvas available');
 const ink='#152046',sub='#415273',accent='#443bc2',ops=[];
 let y=119;
 function font(size,weight){return weight+' '+size+'px Arial,sans-serif'}
 function box(x,y,w,h,fill,r=0){ops.push(()=>{
  g.fillStyle=fill;
  if(r&&g.roundRect){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)
 })}
 function line(s,x,top,size,weight=600,color=ink){
  ops.push(()=>{g.font=font(size,weight);g.fillStyle=color;g.fillText(s,x,top)})
 }
 function wrap(s,max,size,weight){
  g.font=font(size,weight);
  let rows=[],str='';
  for(let word of String(s).trim().split(/\s+/)){
   if(str&&g.measureText(str+' '+word).width>max){rows.push(str);str=''}
   if(g.measureText(word).width>max){
    for(const char of word){if(g.measureText(str+char).width>max){rows.push(str);str=''}str+=char}
   }else str+=(str?' ':'')+word
  }
  if(str)rows.push(str);return rows
 }
 function heading(s,color=accent){
  box(16,y,508,39,'#ebeefe',10);line(s,29,y+8,21,700,color);y+=42
 }
 function row(c,left,second,right,subtitle,prof){
  const caption=wrap(subtitle,363,18,500),extra=prof?wrap(prof,363,17,500):[];
  const headline=wrap(right,363,21,700);
  const h=Math.max(69,20+headline.length*25+caption.length*22+extra.length*21);
  const tone=hue(c);
  box(16,y+2,508,h-4,'hsl('+tone+' 75% 97%)',9);
  box(16,y+5,5,h-10,'hsl('+tone+' 64% 48%)',3);
  line(left,31,y+11,21,700);line(second,31,y+38,17,600,sub);
  let top=y+10;
  for(const l of headline){line(l,148,top,21,700,ink);top+=25}
  for(const l of caption){line(l,148,top,18,500,sub);top+=22}
  for(const l of extra){line(l,148,top,17,500,sub);top+=21}
  y+=h
 }
 if(exams){
  for(const type of ['Midsem','Compre']){
   const rows=examRows(S.sel,type);
   heading(type+' exams · 2027',type==='Midsem'?accent:'#883c97');
   for(const x of rows){
    const main=x.scheduled?x.date:'Pending';
    const second=x.scheduled?(type==='Midsem'?hm(C[x.c].mid[1]):C[x.c].end.split(/\s+/)[1]||'TBC'):'';
    const time=x.scheduled&&type==='Midsem'?'Ends '+hm(C[x.c].mid[2]):x.when.replace(/ \(.*\)/,'');
    row(x.c,main,second,x.c+'  ·  '+time,C[x.c].t)
   }
   y+=12
  }
 }else{
  const items=meetingList();
  for(let d=0;d<6;d++){
   const day=items.filter(x=>x.d===d);if(!day.length)continue;
   heading(full[d]);
   for(const x of day)row(x.c,hour(x.a),periods(x),x.c+'  ·  '+x.n+'  ·  '+(x.room==='Unlisted'?'Room pending':x.room),C[x.c].t,S.prof?x.prof:'');
   y+=9
  }
  const pending=S.sel.filter(c=>!items.some(x=>x.c===c));
  if(pending.length){heading('Class time not listed');for(const c of pending)row(c,'Pending','',c,C[c].t)}
 }
 const height=y+12;
 const factor=Math.min(3,8190/height,Math.sqrt(12000000/(width*height)));
 canvas.width=Math.ceil(width*factor);canvas.height=Math.ceil(height*factor);
 g.scale(factor,factor);g.fillStyle='#fff';g.fillRect(0,0,width,height);
 const gradient=g.createLinearGradient(0,0,width,100);
 gradient.addColorStop(0,'#16296c');gradient.addColorStop(.55,'#3744d0');gradient.addColorStop(1,'#9326b6');
 g.fillStyle=gradient;g.fillRect(0,0,width,104);g.textBaseline='top';
 line('BITS Hyderabad Timetable Maker     /     Sem II  2026–27',22,15,16,700,'#e7f5ff');
 line(exams?'My exam schedule':'My timetable',22,47,31,700,'#fff');
 line(S.sel.length+(S.sel.length===1?' course':' courses'),400,54,20,700,'#fff');
 for(const paint of ops)paint();
 return canvas
}
let imageURLs=[],drawing=false;
function releaseImages(){
 const old=imageURLs.splice(0);
 setTimeout(()=>old.forEach(u=>URL.revokeObjectURL(u)),60000)
}
function renderPNG(exams){
 return new Promise((resolve,reject)=>{
  const canvas=picture(exams);
  canvas.toBlob(blob=>{
   canvas.width=canvas.height=1;
   if(!blob)reject(Error('Image could not be created'));else resolve(blob)
  },'image/png')
 })
}
async function download(){
 if(!S.sel.length||drawing)return;
 drawing=true;
 const dlg=$('dlg');
 dlg.className='exports';
 dlg.innerHTML='<h2>Preparing two images…</h2>';
 dlg.showModal();
 dlg.onclose=()=>{releaseImages();dlg.onclose=null};
 try{
  const links=[];
  for(const exams of [false,true]){
   const blob=await renderPNG(exams);
   if(!dlg.open||dlg.className!=='exports')return;
   const url=URL.createObjectURL(blob);imageURLs.push(url);
   const name=exams?'exams':'timetable';
   links.push(`<div><a class="button on" href="${url}" download="bits-hyderabad-${name}.png">Save ${name}</a><button type="button" class="openImage" data-preview="${exams?1:0}">View ${name}</button></div>`)
  }
  dlg.innerHTML='<div class="title"><h2>Two images ready</h2><button data-x="1">Close</button></div><p>Allow multiple downloads to save both PNGs. If your browser blocks one, open its preview and hold or right-click the image to save it.</p><div class="files">'+links.join('')+'</div><img id="imagePreview" alt="Schedule preview" hidden>';
  for(const button of dlg.querySelectorAll('[data-preview]'))button.onclick=()=>{
   const preview=$('imagePreview');
   preview.src=imageURLs[Number(button.dataset.preview)];
   preview.alt=button.dataset.preview==='0'?'My timetable':'My exam schedule';
   preview.hidden=false;
   preview.onload=()=>preview.scrollIntoView({block:'nearest'})
  };
  for(const a of dlg.querySelectorAll('a[download]'))a.click()
 }catch(err){
  if(dlg.open)dlg.innerHTML='<h2>Image export failed</h2><p>Try again with professor names off, or open the planner in another browser.</p><button data-x="1">Close</button>'
 }finally{drawing=false}
}


function saveFile(filename,data){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
function grid(ghost){let h='<div class="timeLabel">Time</div>'+full.map((d,i)=>`<div style="grid-row:1;grid-column:${i+2}"><b>${d}</b></div>`).join('');
for(let x=1;x<=12;x++){h+=`<div style="grid-row:${x+1};grid-column:1">${(x+6)%12+1}${x<5?' AM':' PM'}<br><span class=mu>H${x}</span></div>`;for(let d=0;d<6;d++)h+=`<div style="grid-row:${x+1};grid-column:${d+2}"></div>`}
for(const k in S.pick)h+=blocks(k.split('|')[0],S.pick[k]);
if(ghost){const p=solve([...S.sel,ghost]);if(p)for(const k in p)if(k.startsWith(ghost+'|'))h+=blocks(ghost,p[k],1)}$('g').innerHTML=h}
function main(){const bad=[];S.sel.forEach((a,i)=>S.sel.slice(i+1).forEach(b=>{const e=exam(a,b);if(e.length)bad.push(e+' clash: '+a+' and '+b)}));
const by=examRows(S.sel,'Midsem').map(x=>x.c);
$('main').innerHTML=`<div class="weekhead"><div><h2>My week</h2><span class="mu">${S.sel.length} ${S.sel.length===1?'course':'courses'} &nbsp;·&nbsp; ${total(S.sel)} / 25 units</span></div><div class="actions"><button id="undo" ${hist.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10h10a6 6 0 1 1 0 12h-3M9 5l-5 5 5 5"/></svg> Undo</button><button id="clr" ${S.sel.length?'':'disabled'}>Clear</button><button id="dl" class="on" ${S.sel.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg> Download (2 PNGs)</button></div></div><div class="filters"><label>Free day <select id=free>${opt(['',...days],S.free).replace(/>(M|T|W|Th|F|S)</g,(_,d)=>'>'+full[days.indexOf(d)]+'<')}</select></label><label><input type=checkbox id=early ${S.early?'checked':''}> No 8 AM</label><label><input type=checkbox id=prof ${S.prof?'checked':''}> Show professors</label></div>${[...msg,...bad].map(m=>`<div class="why">${m}</div>`).join('')}<div class="helper">${S.sel.length?'Select a class to change or pin its section.':'Add a course or load your core courses to start your week.'}</div><div id="layouts" class="switches"><button data-layout="grid">Week grid</button><button data-layout="agenda">Day by day</button></div><div id="weekView"><div class="w timetable"><div id=g></div></div><div id="agenda"></div></div><div class="registered" ${S.sel.length?'':'hidden'}><h3>Selected courses and exams</h3><div class=w><table><tr><th>Course<th>Units<th>Midsem 2027<th>Compre 2027<th></tr>${by.map(c=>`<tr><td><b>${c}</b> ${C[c].t}<td><input type=number min=0 style=width:64px data-u="${c}" value="${U(c)}" aria-label="Units ${c}"><td>${mid(c)}<td>${C[c].end||'not listed'}<td><button data-del="${c}">Remove</button>`).join('')}</table></div></div>`;grid();agenda()}
const opt=(a,v)=>a.map(x=>`<option value="${x}" ${x==v?'selected':''}>${x||'None'}</option>`).join('');
function draw(){fitCache=null;save();const n=Object.keys(P);const na=(a,v)=>opt(a,v).replace('>None<','>None<');$('ms').innerHTML=na(['',...n],S.m);$('bs').innerHTML=na(['',...n.filter(x=>/^B\.(E|Pharm)/.test(x))],S.b);$('ys').innerHTML=opt(['2','3','4'],S.y).replace(/>(\d)</g,'>Year $1<');list();main();$('ttl').textContent=src}
function sections(k){$('dlg').className='sectionDialog';const[c,t]=k.split('|');$('dlg').innerHTML=`<h3>${c}: choose section</h3>`+types(c)[t].map(n=>{const ok=solve(S.sel,{...S.lock,[k]:n}),s=C[c].s[n];return`<button data-pin="${k}|${n}" ${ok?'':'disabled'} class="${S.pick[k]==n?'on':''}">${n} · ${s.m.map(m=>m[0].join(' ')+' H'+m[1].join(',')+' '+m[2]).join('; ')} · ${s.i}${ok?'':' (clashes)'}</button>`}).join('')+`<button data-pin="${k}|">Unpin (automatic)</button><button data-x=1>Close</button>`;$('dlg').showModal()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
if(t.id=='dl')return download();
if(t.id==='ex')return showExams(!S.sel.length);
if(d.scope)return showExams(d.scope==='all',examType);
if(d.exam)return showExams(allExams,d.exam);
if(d.pane)return choosePane(d.pane);
if(d.layout){layout=d.layout;agenda();return}
if(d.f){f=d.f;$('list').scrollTop=0;return list()}if(d.s)return sections(d.s);if(d.x)return $('dlg').close();
if(!['load','undo','clr'].includes(t.id)&&!d.add&&!d.del&&!d.pin)return;
if(t.id=='undo'){const h=hist.pop();if(h)S=JSON.parse(h);msg=[]}
else{snap();msg=[];
if(d.add){const reason=add(d.add);if(reason)msg.push(reason);else if(phone.matches)note(d.add+' added to My week')}else if(d.del)remove(d.del);
else if(d.pin){const[c,ty,n]=d.pin.split('|'),k=c+'|'+ty,l={...S.lock};if(n)l[k]=n;else delete l[k];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}$('dlg').close()}
else if(t.id=='clr'){S.sel=[];S.pick={};S.lock={};S.units={}}
else if(t.id=='load'){S.sel=[];S.pick={};S.lock={};for(const c of cores()){const r=add(c);if(r)msg.push(`${c} not added: ${r}`)}}}
draw();if(t.id==='load'&&phone.matches&&S.sel.length)choosePane('week')});
document.addEventListener('change',e=>{if(e.target.id=='pdf')return;const t=e.target,key={bs:'b',ms:'m',ys:'y'}[t.id];if(t.id=='q')return;snap();msg=[];
if(t.id=='prof')S.prof=t.checked;else if(t.dataset.l){const l={...S.lock};if(t.value)l[t.dataset.l]=t.value;else delete l[t.dataset.l];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}}else if(key)S[key]=t.value;else if(t.id=='free'||t.id=='early'){const old=S[t.id];S[t.id]=t.id=='free'?t.value:t.checked;const p=solve(S.sel);if(p)S.pick=p;else{S[t.id]=old;msg.push('That filter cannot be applied to your selected courses.')}}else if(t.dataset.u){const n=+t.value,c=t.dataset.u;if(n<0||!Number.isInteger(n)||total(S.sel)-U(c)+n>25)msg.push('Enter whole units within the 25 unit limit.');else S.units[c]=n}draw()});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value.toLowerCase().trim();$('list').scrollTop=0;list()}});
document.addEventListener('mouseover',e=>{if(!matchMedia('(hover:hover)').matches||$('weekView').dataset.view!=='grid')return;const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid(S.sel.includes(c.dataset.c)?null:c.dataset.c)});
document.addEventListener('mouseout',e=>{if(!matchMedia('(hover:hover)').matches||$('weekView').dataset.view!=='grid')return;const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid()});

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
async function readPDF(bytes,progress){
 const lib=await import('./pdf.min.js');
 lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.js',location.href).href;
 const result=await parseTT(lib,bytes,progress),values=Object.values(result);
 if(values.length<50||values.filter(c=>Object.values(c.s).some(x=>x.m.length)).length<30)throw Error('Use a full BITS Hyderabad timetable PDF with selectable text.');
 return result
}
let checking=false,version='',draft=false,selectedPDF,lastCheck=0;
const cacheKey='bits-hyderabad:2026-27:catalog:v1';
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

