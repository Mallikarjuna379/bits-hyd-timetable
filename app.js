const P=D.P,$=i=>document.getElementById(i),days=['M','T','W','Th','F','S'],full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let C=D.C,src='Draft · 405 courses';const ADMIN=!!$('admin');
let S={b:'B.E. Mechanical',m:'M.Sc. Mathematics',y:'4',sel:[],pick:{},lock:{},units:{},free:'',early:false},f='All',q='',msg=[],hist=[];
try{const o=JSON.parse(localStorage[ADMIN?'slotAdmin':'slotPublic']||'null');if(o)Object.assign(S,o)}catch(e){}

const save=()=>{if(shared||openingShare)return;try{localStorage[ADMIN?'slotAdmin':'slotPublic']=JSON.stringify(S)}catch(e){}},snap=()=>hist.push(JSON.stringify(S));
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
function cores(){const msc=[S.m,S.b].find(x=>x.startsWith('M.Sc')),other=[S.m,S.b].find(x=>x&&x!=msc),b=P[other],m=P[msc],y=+S.y;let a=[];if(b&&m){if(y==2)a=m[2];if(y==3)a=[...m[3],...b[2].filter(c=>!/^(BITS|ECON|MGTS) /.test(c))];if(y==4)a=b[3]}else a=(b||m)?.[y]||[];return[...new Set(a)].filter(c=>C[c]&&c!='MGTS F211'&&!excludedCore(c))}
function cat(c){if(excludedCore(c))return 'Optional';const p=[P[S.b],P[S.m]].filter(Boolean);if(p.some(x=>[...x[2],...x[3]].includes(c)))return'CDC';if(p.some(x=>x.del.includes(c)))return'DEL';return/^(HSS|GS) /.test(c)?'HUEL':'Open'}
const hm=t=>((Math.floor(t/60)+11)%12+1)+':'+String(t%60).padStart(2,'0')+(t<720?' AM':' PM'),mid=c=>C[c].mid?C[c].mid[0]+', '+hm(C[c].mid[1]):'not listed';
function isMechanicalDual(){
 const degrees=[S.m,S.b]
 return degrees.some(x=>x.startsWith('M.Sc.'))&&degrees.some(x=>/^B\.E\. Mechanical(?: |$)/.test(x))
}
function excludedCore(c){return c==='ME F320'&&isMechanicalDual()}
function list(){const limit=matchMedia('(max-width: 860px)').matches?10:50;
 const all=Object.keys(C),core=cores()
 if(!fitCache){
  const whyMap=Object.create(null)
  fitCache={whyMap,fits:all.filter(c=>!S.sel.includes(c)&&!(whyMap[c]=why(c)))}
 }
 const {fits,whyMap}=fitCache
 $('chips').innerHTML=['All','Fits','CDC','DEL','HUEL','Selected'].map(x=>`<button data-f="${x}" aria-pressed="${f===x}" class="${f===x?'on':''}">${x==='Fits'?'Fits '+fits.length:x}</button>`).join('')
 const norm=s=>s.toLowerCase().replace(/[\s.\-]/g,'').replace(/isation/g,'ization')
 const query=norm(q)
 const pool=f==='Fits'?fits:f==='Selected'?S.sel:f==='All'?all:all.filter(c=>cat(c)===f)
 const matches=pool.filter(c=>norm(c+' '+C[c].t).includes(query))
 function rank(c){
  if(query&&norm(c)===query)return 0
  if(S.sel.includes(c))return 1
  if(core.includes(c))return 2
  if(cat(c)==='CDC')return 3
  return whyMap[c]?5:4
 }
 $('count').textContent=matches.length
 matches.sort((a,b)=>rank(a)-rank(b))
 $('list').innerHTML=matches.slice(0,limit).map(c=>{
  const selected=S.sel.includes(c),r=selected?'':whyMap[c],kind=cat(c),color=selected?hue(c):({CDC:251,DEL:185,HUEL:324,Open:211,Optional:211}[kind]||240)
  const ins=Object.values(C[c].s)[0]?.i||'',units=S.units[c]??C[c].u
  const unitsText=units==null?'Units TBA':units+' units'
  const hint=selected?'Choose sections and view exam dates':r?'View the clash and exam dates':'View instructor and exam dates'
  return `<article style="--h:${color}" class="card ${selected?'sel':r?'no':''}" data-c="${c}">
   <details>
    <summary title="${hint}">
     <span class="courseCode"><b>${c}</b><span class="tag">${kind}</span><span class="u">${unitsText}</span></span>
     <span class="courseName">${escapeAttr(displayTitle(c))}<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span>
    </summary>
    <div class="stats"><span>${unitsText}</span> <span>Mid ${C[c].mid?.[0]||'—'}</span> <span>End ${C[c].end||'—'}</span></div>
    ${ins&&!selected?'<div class="teacher">'+escapeAttr(ins)+'</div>':''}
    ${r?'<div class="why">'+escapeAttr(r)+'</div>':''}
    ${selected?chooser(c):''}
    <button class="h4trigger" type="button" data-h4="${escapeAttr(c)}" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6c-3-2-7-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1Zm0 0v14M5.5 9h3m-3 4h3m7-4h3m-3 4h3"/></svg> Extract from Handouts4U</button>
   </details>
   <button data-${selected?'del':'add'}="${c}" ${r?'disabled title="'+escapeAttr(r)+'"':''}>${selected?'Remove':r?'Blocked':'+ Add'}</button>
  </article>`
 }).join('')+(matches.length>limit?`<p class="mu">${matches.length-limit} more courses. Refine your search.</p>`:matches.length?'':'<p class="mu">No courses match. Try another code or filter.</p>')
}


const hue=c=>[248,174,332,28,207,284,140,357,195,78][S.sel.indexOf(c)%10]??225;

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
$('mode').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');setTheme(dark);if(shared||openingShare)return;try{localStorage.slotTheme=dark?'dark':'light'}catch{}};
const phone=matchMedia('(max-width: 860px)');
let pane='courses',layout='',fitCache=null;
function choosePane(next,scroll=true){
 pane=next;
 $('app').dataset.pane=next;
 for(const button of $('panes').children)button.setAttribute('aria-pressed',button.dataset.pane===next);
 if(scroll&&phone.matches)$('panes').scrollIntoView({block:'start'})
}
choosePane(phone.matches?'week':'courses',false);
function meetingList(picks=S.pick){
 const out=[];
 for(const [k,n] of Object.entries(picks)){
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
 const view=layout||('grid');
 $('weekView').dataset.view=view;$('main').dataset.view=view;
 for(const b of $('layouts').children)b.setAttribute('aria-pressed',b.dataset.layout===view);
 $('weekCount').textContent=S.sel.length;
 $('agenda').innerHTML=S.sel.length?full.map((day,i)=>{
  const rows=classes.filter(x=>x.d===i);
  return '<div class="day"><h3>'+day+'</h3>'+(rows.length?rows.map(x=>`<button class="meeting" data-s="${x.k}" style="--h:${hue(x.c)}"><span>${hour(x.a)}<small>${periods(x)}</small></span><span><strong>${x.c} · ${x.n}</strong><span>${displayTitle(x.c)}</span><small>Room ${x.room}${S.lock[x.k]?' · Pinned':''}${S.prof&&x.prof?'<br>'+x.prof:''}</small></span></button>`).join(''):'<span class="freeDay">No classes</span>')+'</div>'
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
 const item=x=>`<div class="examItem"><div><b>${x.date}</b><span class="kind ${x.type}">${x.type}</span></div><div><b>${x.c}</b><div>${displayTitle(x.c)}</div><span>${x.when}</span></div></div>`;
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
    row(x.c,main,second,x.c+'  ·  '+time,displayTitle(x.c))
   }
   y+=12
  }
 }else{
  const items=meetingList();
  for(let d=0;d<6;d++){
   const day=items.filter(x=>x.d===d);if(!day.length)continue;
   heading(full[d]);
   for(const x of day)row(x.c,hour(x.a),periods(x),x.c+'  ·  '+x.n+'  ·  '+(x.room==='Unlisted'?'Room pending':x.room),displayTitle(x.c),S.prof?x.prof:'');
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
 line(exams?'My exam schedule':'Day by day',22,47,31,700,'#fff');
 line(S.sel.length+(S.sel.length===1?' course':' courses'),400,54,20,700,'#fff');
 for(const paint of ops)paint();
 return canvas
}
function gridPicture(){
 const classes=meetingList(),hours=weekHours(classes)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Canvas unavailable')
 const width=1560,edge=22,time=100,col=(width-2*edge-time)/6,top=158
 const ink='#192241',sub='#384460',banner='#efefff'
 const font=(size,bold=false)=>(bold?700:500)+' '+size+'px "Segoe UI",Arial,sans-serif'
 function split(text,max,size,bold=false){
  ctx.font=font(size,bold)
  const out=[];let line=''
  for(const word of text.split(/\s+/)){
   const next=line?line+' '+word:word
   if(ctx.measureText(next).width<=max){line=next;continue}
   if(line)out.push(line)
   line=''
   for(const c of word){
    if(line&&ctx.measureText(line+c).width>max){out.push(line);line=''}
    line+=c
   }
  }
  if(line)out.push(line)
  return out
 }
 const heights=hours.map(()=>60)
 for(const x of classes){
  x.lines=split(displayTitle(x.c),col-35,18,true)
  x.info=split('Room '+x.room,col-35,18)
  const idx=hours.indexOf(x.a),count=x.b-x.a+1
  const need=Math.ceil((56+x.lines.length*22+x.info.length*22)/count)
  for(let j=0;j<count;j++)heights[idx+j]=Math.max(heights[idx+j],need)
 }
 const y=[top];heights.forEach(v=>y.push(y.at(-1)+v))
 const tail=[]
 for(const c of S.sel){
  if(!classes.some(x=>x.c===c))tail.push(...split(c+' · '+displayTitle(c)+' — Class time not listed',width-80,19))
  if(S.prof)for(const [k,n] of Object.entries(S.pick))if(k.startsWith(c+'|')&&C[c].s[n].i)tail.push(...split(c+' · '+n+'    '+C[c].s[n].i,width-80,19))
 }
 const height=y.at(-1)+24+(tail.length?22+tail.length*25:0)
 const scale=Math.min(2,8190/height,Math.sqrt(12000000/(width*height)))
 canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);ctx.scale(scale,scale)
 const rect=(x,y,w,h,color,r=0)=>{ctx.fillStyle=color;if(r&&ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h)}
 const text=(s,x,y,size,bold=false,color=ink,align='left')=>{ctx.font=font(size,bold);ctx.textBaseline='middle';ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y)}
 rect(0,0,width,height,'#ffffff')
 const gradient=ctx.createLinearGradient(0,0,width,90)
 gradient.addColorStop(0,'#142c66');gradient.addColorStop(.53,'#4233cf');gradient.addColorStop(1,'#9d26ab')
 rect(0,0,width,92,gradient)
 text('Weekly timetable',edge+8,45,36,true,'#fff')
 text('BITS Hyderabad Timetable Maker    /    Semester II  2026–27',width-edge-8,45,23,true,'#f6f3ff','right')
 rect(edge,105,width-edge*2,53,banner,10)
 text('Time',edge+time/2,131,20,true,sub,'center')
 for(let i=0;i<6;i++)text(full[i],edge+time+(i+.5)*col,131,22,true,ink,'center')
 hours.forEach((h,r)=>{
  rect(edge,y[r],width-edge*2,heights[r],r%2?'#f7f9ff':'#fff')
  rect(edge,y[r],time,heights[r],'#f0f3fb')
  text(hour(h),edge+time/2,y[r]+heights[r]/2,20,true,sub,'center')
  rect(edge,y[r],width-edge*2,1.35,'#d5dbef')
 })
 rect(edge,y.at(-1),width-edge*2,1.35,'#d5dbef')
 for(let i=0;i<=6;i++)rect(edge+time+i*col,top,1.35,y.at(-1)-top,'#d5dbef')
 for(const x of classes){
  const r=hours.indexOf(x.a),end=hours.indexOf(x.b)+1,left=edge+time+x.d*col+5,t=y[r]+5,h=y[end]-y[r]-10
  const tone=hue(x.c)
  rect(left,t,col-10,h,'hsl('+tone+' 80% 94%)',10)
  rect(left,t+3,6,h-6,'hsl('+tone+' 70% 49%)',3)
  const start=t+(h-((x.lines.length+x.info.length)*22+26))/2+13
  text(x.c+' · '+x.n,left+15,start,21,true,'hsl('+tone+' 62% 30%)')
  let pos=start+25
  for(const line of x.lines){text(line,left+15,pos,18,true);pos+=22}
  for(const line of x.info){text(line,left+15,pos,18,false,sub);pos+=22}
 }
 tail.forEach((v,i)=>text(v,edge+8,y.at(-1)+30+i*25,19,false,sub))
 return canvas
}
// Store the PNGs without recompressing them. Only build this archive on request.
async function packPNGs(files){
 const entries=[],directory=[],now=new Date()
 const time=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1)
 const date=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate()
 const table=Uint32Array.from({length:256},(_,i)=>{
  for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0)
  return i
 })
 let size=0,dirSize=0
 for(const {name,blob} of files){
  const filename=new TextEncoder().encode(name)
  let crc=-1
  for(const b of new Uint8Array(await blob.arrayBuffer()))crc=table[(crc^b)&255]^(crc>>>8)
  const local=new DataView(new ArrayBuffer(30))
  local.setUint32(0,0x04034b50,true)
  local.setUint16(4,20,true)
  local.setUint16(10,time,true)
  local.setUint16(12,date,true)
  local.setUint32(14,~crc,true)
  local.setUint32(18,blob.size,true)
  local.setUint32(22,blob.size,true)
  local.setUint16(26,filename.length,true)
  const central=new DataView(new ArrayBuffer(46))
  central.setUint32(0,0x02014b50,true)
  central.setUint16(4,20,true)
  new Uint8Array(central.buffer,6,26).set(new Uint8Array(local.buffer,4))
  central.setUint32(42,size,true)
  entries.push(local,filename,blob)
  directory.push(central,filename)
  size+=local.byteLength+filename.length+blob.size
  dirSize+=central.byteLength+filename.length
 }
 const end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true)
 end.setUint16(8,files.length,true)
 end.setUint16(10,files.length,true)
 end.setUint32(12,dirSize,true)
 end.setUint32(16,size,true)
 return new Blob([...entries,...directory,end],{type:'application/zip'})
}
let imageURLs=[],drawing=false
function releaseImages(){
 const old=imageURLs.splice(0)
 setTimeout(()=>old.forEach(url=>URL.revokeObjectURL(url)),60000)
}
function renderPNG(type){
 return new Promise((resolve,reject)=>{
  const canvas=type==='grid'?gridPicture():picture(type==='exams')
  canvas.toBlob(blob=>{
   canvas.width=canvas.height=1
   if(!blob)reject(Error('Image could not be created'));else resolve(blob)
  },'image/png')
 })
}
async function download(){
 if(!S.sel.length||drawing)return
 drawing=true
 const dlg=$('dlg'),files=[['grid','Week grid'],['day-wise','Day by day'],['exams','Exams']]
 dlg.className='exports'
 dlg.innerHTML='<div class="title"><h2>Preparing 3 images…</h2><button data-x="1">Cancel</button></div><p id="progress" role="status"></p>'
 dlg.showModal()
 dlg.onclose=()=>{if(dlg.open)return;releaseImages();dlg.onclose=null;if(dlg.className==='exports')dlg.replaceChildren()}
 try{
  const links=[],pngs=[]
  for(const [type,label] of files){
   $('progress').textContent=label+' · '+(links.length+1)+' of 3'
   const blob=await renderPNG(type)
   if(!dlg.open||dlg.className!=='exports')return
   const url=URL.createObjectURL(blob);imageURLs.push(url)
   pngs.push({name:'bits-hyderabad-'+type+'.png',blob})
   links.push(`<div><a class="button on" href="${url}" download="bits-hyderabad-${type}.png">Save ${label.toLowerCase()}</a><button type="button" class="openImage" data-preview="${links.length}">View ${label.toLowerCase()}</button></div>`)
  }
  dlg.innerHTML='<div class="title"><h2>Three images ready</h2><button data-x="1">Close</button></div><p>If your browser blocks multiple downloads, save all three in one ZIP or pick a PNG below.</p><button id="zip">Save all as ZIP</button><div class="files">'+links.join('')+'</div><img id="imagePreview" alt="Schedule preview" hidden>'
  $('zip').onclick=async e=>{
   const b=e.currentTarget
   b.disabled=true;b.textContent='Preparing ZIP…'
   try{
    const archive=await packPNGs(pngs)
    if(dlg.open&&b.isConnected)saveFile('bits-hyderabad-timetable.zip',archive)
    b.textContent='Save all as ZIP'
   }catch{b.textContent='Could not create ZIP. Retry'}
   finally{b.disabled=false}
  }
  for(const b of dlg.querySelectorAll('[data-preview]'))b.onclick=()=>{
   const preview=$('imagePreview'),idx=Number(b.dataset.preview)
   preview.alt=files[idx][1];preview.hidden=false
   preview.onload=()=>preview.scrollIntoView({block:'nearest'})
   preview.src=imageURLs[idx]
  }
  for(const a of dlg.querySelectorAll('a[download]'))a.click()
 }catch(err){
  if(dlg.open&&dlg.className==='exports')dlg.innerHTML='<h2>Image export failed</h2><p>Try again with professor names off, or open the planner in another browser.</p><button data-x="1">Close</button>'
 }finally{drawing=false}
}


function saveFile(filename,data){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
// The regular schedule ends at H10. Later hours belong only to the selected sections.
function weekHours(classes){
 const rows=Array.from({length:10},(_,i)=>i+1)
 for(const h of [11,12])if(classes.some(x=>x.a<=h&&x.b>=h))rows.push(h)
 return rows
}
function displayTitle(c){
 return C[c].t.split(' ').map(w=>/^(AI|CAD|CAM|CS|DNA|EE|EEE|IC|II|III|IV|IT|V|VI|VII|VLSI|DSP|RF|IP|ML|IOT|CNC|CMOS|MEMS|SQL|NMR)$/.test(w)?w:
 w.toLowerCase().replace(/(^|[-/(])[a-z]/g,v=>v.toUpperCase())).join(' ')
}
function grid(ghost){
 const meetings=meetingList(),rows=weekHours(meetings),g=$('g')
 g.classList.toggle('withStaff',!!S.prof)
 g.style.setProperty('--rows',rows.length)
 // Reserve extra space for occupied hours without changing the grid on hover.
 const tracks=rows.map(h=>meetings.length&&!meetings.some(x=>x.a<=h&&x.b>=h)
  ?'minmax(min(19px,7%),.41fr)':'minmax(0,1fr)')
 g.style.setProperty('--hours',tracks.join(' '))
 let html='<div class="timeLabel">Time</div>'+full.map((d,i)=>`<div class="weekday" style="grid-row:1;grid-column:${i+2}"><span>${d}</span><abbr>${d.slice(0,3)}</abbr></div>`).join('')
 rows.forEach((h,r)=>{
  html+=`<div class="hour" data-hour="${h}" style="grid-row:${r+2};grid-column:1">${hour(h)}</div>`
  for(let i=0;i<6;i++)html+=`<div class="cell" style="grid-row:${r+2};grid-column:${i+2}"></div>`
 })
 const tile=(x,preview=false)=>{
  const start=rows.indexOf(x.a),end=rows.indexOf(x.b)
  if(start<0||end<0)return ''
  const name=displayTitle(x.c),staff=x.prof||'Instructor not listed',pin=S.lock[x.k]?' · Pinned':'';
  const info=[x.c,x.n,name,full[x.d],hour(x.a),periods(x),'Room '+x.room,staff].join(' · ')+pin
  return `<button class="b${x.d>=4?" rightEdge":""}${start>=rows.length/2?" lowRow":""}${preview?' ghost':''}" ${preview?'disabled aria-hidden="true"':''} data-s="${x.k}" style="--h:${preview?191:hue(x.c)};grid-column:${x.d+2};grid-row:${start+2}/span ${end-start+1}" aria-label="${escapeAttr(info)}" title="${escapeAttr(info)}">
   <span class="blockText">
    <strong class="subject">${escapeAttr(name)}</strong>
    <span class="classInfo"><b>${x.c} ${x.n}</b><span class="room">${escapeAttr(x.room+pin)}</span></span>
    ${S.prof?'<span class="instructor">'+escapeAttr(staff)+'</span>':''}
   </span>
  </button>`
 }
 for(const x of meetings)html+=tile(x)
 if(ghost){
  const p=solve([...S.sel,ghost])
  if(p)for(const x of meetingList(p))if(x.c===ghost)html+=tile(x,true)
 }
 g.innerHTML=html
}
function escapeAttr(s){return s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function showRegistered(){
 const by=examRows(S.sel,'Midsem').map(x=>x.c);
 const dlg=$('dlg');dlg.className='registry'
 dlg.innerHTML=`<div class="title"><h2>Selected courses</h2><button data-x="1">Close</button></div>
 <p class="mu">${total(S.sel)} of 25 units · Semester II</p>
 ${by.map(c=>`<div class="reg" style="--h:${hue(c)}"><div><b>${c} · ${displayTitle(c)}</b>
 <div class="mu">Midsem &nbsp;${mid(c)} &nbsp; · &nbsp; Compre &nbsp;${C[c].end||'not listed'}</div></div>
 <div class="regControls"><label>Units <input type="number" min="0" max="25" data-u="${c}" value="${U(c)}" aria-label="Units ${c}"></label><button data-del="${c}">Remove</button></div></div>`).join('')||'<p>No courses selected yet.</p>'}`
 if(!dlg.open)dlg.showModal()
}
function main(){
 const bad=[];S.sel.forEach((a,i)=>S.sel.slice(i+1).forEach(b=>{const e=exam(a,b);if(e.length)bad.push(e+' clash: '+a+' and '+b)}))
 const alerts=[...msg,...bad]
 const optDay=opt(['',...days],S.free).replace(/>(M|T|W|Th|F|S)</g,(_,d)=>'>'+full[days.indexOf(d)]+'<')
 $('main').innerHTML=`<div class="weekhead">
 <div class="weekTitle"><h2>${shared?'Shared week':'My week'}</h2><button id="selected" title="Review courses, edit units and see exam dates" ${S.sel.length?'':'disabled'}>${S.sel.length} ${S.sel.length===1?'course':'courses'} · ${total(S.sel)} / 25 units ${S.sel.length?'›':''}</button></div>
 <div class="actions"><button id="undo" title="Undo" aria-label="Undo" ${hist.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9h10a5.5 5.5 0 0 1 0 11h-4M9 4l-5 5 5 5"/></svg><span>Undo</span></button><button id="clr" ${S.sel.length?'':'disabled'}>Clear</button>
 <button id="shareNow" title="Share timetable" aria-label="Share this timetable" aria-haspopup="dialog">${shareIcon}</button><button id="dl" class="on" ${S.sel.length?'':'disabled'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg> Download <span>3 PNGs</span></button></div></div>
 <div class="options">
 <div class="filters"><label>Free day <select id="free">${optDay}</select></label><label><input type="checkbox" id="early" ${S.early?'checked':''}>No 8 AM</label><label><input type="checkbox" id="prof" ${S.prof?'checked':''}>Professors</label></div>
 <div id="layouts" class="switches"><button data-layout="grid"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Grid</button><button data-layout="agenda"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/></svg>Day by day</button></div></div>
 <div id="weekView"><div class="w timetable"><div id="g"></div></div><div id="agenda"></div></div>
 ${alerts.length?'<button id="alerts" class="why" aria-live="polite">'+(alerts.length>1?alerts.length+' updates · ':'')+alerts[0]+'</button>':''}`
 grid();agenda()
 if(alerts.length)$('alerts').onclick=()=>{const d=$('dlg');d.className='alerts';d.innerHTML='<div class="title"><h2>Timetable updates</h2><button data-x="1">Close</button></div>'+alerts.map(x=>'<p class="why">'+x+'</p>').join('');d.showModal()}
 if($('dlg').open&&$('dlg').className==='registry')showRegistered()
}


const opt=(a,v)=>a.map(x=>`<option value="${x}" ${x==v?'selected':''}>${x||'None'}</option>`).join('');
function draw(){fitCache=null;save();const n=Object.keys(P);const na=(a,v)=>opt(a,v).replace('>None<','>None<');$('ms').innerHTML=na(['',...n],S.m);$('bs').innerHTML=na(['',...n.filter(x=>/^B\.(E|Pharm)/.test(x))],S.b);$('ys').innerHTML=opt(['2','3','4'],S.y).replace(/>(\d)</g,'>Year $1<');list();main();$('ttl').textContent=src}
function sections(k){$('dlg').className='sectionDialog';const[c,t]=k.split('|');$('dlg').innerHTML=`<h3>${c} · ${displayTitle(c)}</h3><p class=mu>Choose a section to pin it to your week.</p>`+types(c)[t].map(n=>{const ok=solve(S.sel,{...S.lock,[k]:n}),s=C[c].s[n];return`<button data-pin="${k}|${n}" ${ok?'':'disabled'} class="${S.pick[k]==n?'on':''}">${n} · ${s.m.map(m=>m[0].join(' ')+' H'+m[1].join(',')+' '+m[2]).join('; ')} · ${s.i}${ok?'':' (clashes)'}</button>`}).join('')+`<button data-pin="${k}|">Unpin (automatic)</button><button data-x=1>Close</button>`;$('dlg').showModal()}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
if(t.id==='shareNow')return openShare();if(t.id==='selected')return showRegistered();if(t.id=='dl')return download();
if(t.id==='ex')return showExams(!S.sel.length);
if(d.scope)return showExams(d.scope==='all',examType);
if(d.exam)return showExams(allExams,d.exam);
if(d.pane){choosePane(d.pane);if(t.classList.contains('jump'))$('q').focus();return}
if(d.layout){layout=d.layout;agenda();return}
if(d.f){f=d.f;list();firstCourse();return}if(d.s)return sections(d.s);if(d.x)return $('dlg').close();
if(!['load','undo','clr'].includes(t.id)&&!d.add&&!d.del&&!d.pin)return;
if(t.id=='undo'){const h=hist.pop();if(h)S=JSON.parse(h);msg=[]}
else{snap();msg=[];
if(d.add){const reason=add(d.add);if(reason)msg.push(reason);else if(phone.matches)note(d.add+' added to My week')}else if(d.del)remove(d.del);
else if(d.pin){const[c,ty,n]=d.pin.split('|'),k=c+'|'+ty,l={...S.lock};if(n)l[k]=n;else delete l[k];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}$('dlg').close()}
else if(t.id=='clr'){S.sel=[];S.pick={};S.lock={};S.units={}}
else if(t.id=='load'){q='';f='All';$('q').value='';S.sel=[];S.pick={};S.lock={};for(const c of cores()){const r=add(c);if(r)msg.push(`${c} not added: ${r}`)}}}
draw();if(t.id==='load'&&phone.matches&&S.sel.length)choosePane('week')});
document.addEventListener('change',e=>{if(e.target.id=='pdf'||e.target.closest('#sendPlan'))return;const t=e.target,key={bs:'b',ms:'m',ys:'y'}[t.id];if(t.id=='q')return;snap();msg=[];
if(t.id=='prof')S.prof=t.checked;else if(t.dataset.l){const l={...S.lock};if(t.value)l[t.dataset.l]=t.value;else delete l[t.dataset.l];const p=solve(S.sel,l);if(p){S.lock=l;S.pick=p}}else if(key)S[key]=t.value;else if(t.id=='free'||t.id=='early'){const old=S[t.id];S[t.id]=t.id=='free'?t.value:t.checked;const p=solve(S.sel);if(p)S.pick=p;else{S[t.id]=old;msg.push('That filter cannot be applied to your selected courses.')}}else if(t.dataset.u){const n=+t.value,c=t.dataset.u;if(n<0||!Number.isInteger(n)||total(S.sel)-U(c)+n>25)note('Enter whole units within the 25 unit limit.');else S.units[c]=n}draw()});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value.toLowerCase().trim();list();firstCourse()}});
document.addEventListener('mouseover',e=>{if(phone.matches||!matchMedia('(hover:hover)').matches||$('weekView')?.dataset.view!=='grid')return;const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid(S.sel.includes(c.dataset.c)?null:c.dataset.c)});
document.addEventListener('mouseout',e=>{if(phone.matches||!matchMedia('(hover:hover)').matches||$('weekView')?.dataset.view!=='grid')return;const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))grid()});

// Each browser keeps its own plan. Only the course catalogue is shared.
function reconcile(next,label,updated=false){
 if(openingShare){C=next;src=label;return}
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
// A link contains only visible plan choices. Resolve all course and section
// identifiers against the corresponding catalogue, never against link-supplied HTML.
const planPrefix='#plan='
let shared=false,openingShare=!ADMIN&&location.hash.startsWith(planPrefix)
function encodePlan(data){
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 let raw=''
 for(const b of bytes)raw+=String.fromCharCode(b)
 return btoa(raw).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function planURL(){
 const root=new URL('./',location.href)
 if(!S.sel.length)return root.href
 const rows=S.sel.map(code=>{
  const picks=Object.keys(types(code)).map(type=>{
   const key=code+'|'+type
   const section=S.pick[key]
   return S.lock[key]?section:section.toLowerCase()
  })
  return [code,picks,S.units[code]??null]
 })
 const flags=(S.prof?1:0)|(S.early?2:0)|($('weekView').dataset.view==='agenda'?4:0)|(document.documentElement.classList.contains('dark')?8:0)
 const payload=[1,version,S.m,S.b,S.y,S.free,flags,rows]
 root.hash=planPrefix+encodePlan(payload)
 return root.href
}
function requirePlan(ok){
 if(!ok)throw Error('This timetable link is incomplete or invalid. Ask the sender for a fresh link.')
}
function decodePlan(hash){
 const token=hash.slice(planPrefix.length)
 requirePlan(hash.startsWith(planPrefix)&&token.length>0&&token.length<=24000&&/^[A-Za-z0-9_-]+$/.test(token))
 let data
 try{
  const raw=atob(token.replaceAll('-','+').replaceAll('_','/'))
  data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))))
 }catch{requirePlan(false)}
 requirePlan(Array.isArray(data)&&data.length===8&&data[0]===1)
 const [,catalogue,m,b,y,free,flags,rows]=data
 const degree=x=>x===''||(typeof x==='string'&&Object.hasOwn(P,x))
 requirePlan(typeof catalogue==='string'&&catalogue.length<=512&&degree(m)&&degree(b)&&(!b||/^B\.(E|Pharm)/.test(b)))
 requirePlan(['2','3','4'].includes(y)&&['',...days].includes(free)&&Number.isInteger(flags)&&flags>=0&&flags<=15)
 requirePlan(Array.isArray(rows)&&rows.length>0&&rows.length<=405)
 return {catalogue,m,b,y,free,flags,rows}
}
function restorePlan({m,b,y,free,flags,rows},catalogue){
 const state={m,b,y,free,prof:!!(flags&1),early:!!(flags&2),sel:[],pick:{},lock:{},units:{}}
 const occupied=new Set()
 let units=0
 for(const row of rows){
  requirePlan(Array.isArray(row)&&row.length===3)
  const [code,picks,override]=row
  requirePlan(typeof code==='string'&&Object.hasOwn(catalogue,code)&&!state.sel.includes(code))
  const course=catalogue[code]
  const groups=new Set(Object.keys(course.s).map(n=>n.replace(/\d+/,'')))
  requirePlan(Array.isArray(picks)&&picks.length===groups.size)
  requirePlan(override===null||(Number.isInteger(override)&&override>=0&&override<=25))
  if(override!==null)state.units[code]=override
  units+=override??course.u??0
  requirePlan(units<=25)
  for(const entry of picks){
   requirePlan(typeof entry==='string'&&/^[LlTtPp]\d+$/.test(entry))
   const n=entry.toUpperCase(),type=n[0],key=code+'|'+type
   requirePlan(groups.delete(type)&&Object.hasOwn(course.s,n))
   state.pick[key]=n
   if(entry===n)state.lock[key]=n
   const used=new Set()
   for(const [ds,hs] of course.s[n].m)for(const d of ds)for(const h of hs){
    requirePlan(d!==free&&!(state.early&&h===1)&&!occupied.has(d+h))
    used.add(d+h)
   }
   for(const slot of used)occupied.add(slot)
  }
  state.sel.push(code)
 }
 return state
}
function showSharedBar(){
 const bar=document.createElement('div')
 bar.id='sharedBar'
 bar.innerHTML='<div><strong>Shared timetable</strong><span>Edits stay in this tab until you save.</span></div><a href="./">My timetable</a><button id="useShared" class="on">Save as mine</button>'
 $('panes').before(bar)
 $('useShared').onclick=()=>{
  if(!confirm('Replace the timetable saved in this browser with this copy?'))return
  try{localStorage.setItem('slotPublic',JSON.stringify(S))}
  catch{note('This browser could not save the timetable. Copy its link instead.');return}
  history.replaceState(null,'',new URL('./',location.href))
  shared=false;bar.remove();hist=[];draw();resizeWeek()
  note('Timetable saved on this device.')
 }
}
async function startPlanner(){
 if(!openingShare){reconcile(C,src);refresh();return}
 try{
  const data=decodePlan(location.hash)
  if(data.catalogue&&data.catalogue!==version){
   $('ttl').textContent='Loading the shared timetable…'
   await refresh(true)
   if(data.catalogue!==version)throw Error('This link uses another timetable revision. Ask the sender for a new link.')
  }
  const catalogue=data.catalogue?C:D.C
  const next=restorePlan(data,catalogue)
  if(!data.catalogue){C=D.C;src='Draft · 405 courses';version=''}
  S=next;shared=true;openingShare=false;hist=[];msg=[]
  f='Selected';layout=Math.min(screen.width,screen.height)<=600?'grid':((data.flags&4)?'agenda':'grid')
  setTheme(!!(data.flags&8))
  showSharedBar()
  choosePane('week',false);draw()
  $('sharedBar').scrollIntoView({block:'start'});resizeWeek()
 }catch(err){
  openingShare=false
  reconcile(C,src);refresh()
  note(err.message||'Could not open the shared timetable.')
 }
}
// An address change within a tab can replace only the fragment.
window.addEventListener('hashchange',event=>{
 if(!ADMIN&&[event.oldURL,event.newURL].some(url=>new URL(url).hash.startsWith(planPrefix)))location.reload()
})

const sendDialog=$('sendPlan'),linkBox=$('planLink')
const shareIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4"/></svg>'
function openShare(){
 if(ADMIN&&draft){note('Publish the timetable PDF before sharing a plan from this preview.');return}
 const link=planURL(),count=S.sel.length
 const title=count?'My BITS Hyderabad timetable':'BITS Hyderabad Timetable Maker'
 const text=count?'Here’s my BITS Hyderabad timetable with my classes and exams.':'Build your BITS Hyderabad timetable here.'
 const body=encodeURIComponent(text+'\n\n'+link)
 const subject=encodeURIComponent(title)
 $('shareTitle').textContent=count?'Share timetable':'Share the planner'
 $('shareSummary').textContent=count?count+(count===1?' course':' courses')+' · '+total(S.sel)+' units · Semester II':'No courses selected. Add courses to share your own timetable.'
 $('shareHint').textContent=count?'Anyone with the link can open a separate copy of your courses, sections and exams. Later edits won’t change this link.':'This link opens the planner without a shared schedule.'
 $('shareResult').textContent=''
 $('copyPlan').querySelector('span').textContent='Copy link'
 $('copyPlan').disabled=false
 linkBox.value=link
 $('waPlan').href='https://wa.me/?text='+body
 $('gmailPlan').href='https://mail.google.com/mail/?view=cm&fs=1&su='+subject+'&body='+body
 $('emailPlan').href='mailto:?subject='+subject+'&body='+body
 const data={title,text,url:link}
 let native=typeof navigator.share==='function'
 try{if(native&&navigator.canShare)native=navigator.canShare(data)}catch{native=false}
 $('nativePlan').hidden=!native
 $('nativePlan').onclick=async()=>{
  try{await navigator.share(data)}
  catch(err){if(err.name!=='AbortError')$('shareResult').textContent='Use Copy link or choose an app here.'}
 }
 sendDialog.showModal()
 $('copyPlan').focus({preventScroll:true})
}
function selectPlanLink(){
 linkBox.focus({preventScroll:true})
 linkBox.select()
 linkBox.setSelectionRange(0,linkBox.value.length)
}
async function copyPlanLink(){
 const url=linkBox.value
 let copied=false
 try{await navigator.clipboard.writeText(url);copied=true}catch{
  if(!sendDialog.open||url!==linkBox.value)return
  selectPlanLink()
  try{copied=document.execCommand('copy')}catch{}
 }
 if(!sendDialog.open||url!==linkBox.value)return
 $('copyPlan').querySelector('span').textContent=copied?'Copied':'Copy link'
 $('shareResult').textContent=copied?'Link copied. Paste it into any chat or email.':'Link selected. Use your device’s Copy command.'
}
$('share').onclick=openShare
$('share').innerHTML=shareIcon+'<span>Share</span>'
$('share').setAttribute('aria-haspopup','dialog')
$('dismissShare').onclick=()=>sendDialog.close()
$('copyPlan').onclick=copyPlanLink
linkBox.onclick=selectPlanLink
sendDialog.addEventListener('click',e=>{
 if(e.target!==sendDialog)return
 const r=sendDialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sendDialog.close()
})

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
async function refresh(forShare=false){
 if(shared||(openingShare&&!forShare)||checking||draft||(!forShare&&document.hidden)||!location.protocol.startsWith('http'))return;
 checking=true;lastCheck=Date.now();
 try{
 const url='./timetable.pdf?check='+Math.floor(Date.now()/60000);
 const head=await fetch(url,{method:'HEAD',cache:'no-store'});
 if(head.status===404){
 if(version&&!draft){try{localStorage.removeItem(cacheKey)}catch{}version='';reconcile(D.C,'Draft · 405 courses',true)}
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
// The page moves the banner and degree controls off screen. The timetable uses
// the space they leave, up to one viewport, then stays alongside the courses.
const planner=$('app')
let lastInset=-1,frame=0
function resizeWeek(){
 frame=0
 if(phone.matches){planner.style.removeProperty('--inset');lastInset=-1;return}
 const gap=parseFloat(getComputedStyle(document.body).paddingTop)
 const inset=Math.max(0,Math.ceil(planner.getBoundingClientRect().top-gap))
 if(inset!==lastInset){
  planner.style.setProperty('--inset',inset+'px')
  lastInset=inset
 }
}
function queueWeekSize(){if(!frame)frame=requestAnimationFrame(resizeWeek)}
function firstCourse(){
 if(phone.matches)return
 const gap=parseFloat(getComputedStyle(document.body).paddingTop)
 window.scrollTo(0,window.scrollY+planner.getBoundingClientRect().top-gap)
 resizeWeek()
}
window.addEventListener('scroll',queueWeekSize,{passive:true})
window.addEventListener('resize',queueWeekSize)
window.addEventListener('pageshow',queueWeekSize)
if(typeof ResizeObserver!=='undefined'){
 const headerSizes=new ResizeObserver(queueWeekSize)
 for(const node of document.querySelectorAll('nav,.setup'))headerSizes.observe(node)
}
resizeWeek()

startPlanner();setInterval(refresh,60000);
document.addEventListener('visibilitychange',()=>{if(Date.now()-lastCheck>20000)refresh()})


;(()=>{
// Extract only what the student deliberately pastes. No site credentials or
// third-party APIs. Untrusted markup stays inside an inert template.
const h4Tabs = { reviews:'Reviews', handouts:'Handouts', grading:'Grading', resources:'Resources' }
const h4Data = new Map()
const h4Max = 1800000
const h4Key = c => c.toUpperCase().replace(/[\s.-]/g,'')
function h4Url(raw) {
  if(!raw || raw.length>2048 || !/^https:\/\//i.test(raw))return ''
  try{
    const u=new URL(raw)
    if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||u.hostname==='localhost')return ''
    if(/(^|\.)h4u\.app$/i.test(u.hostname))return ''
    return u.href
  }catch{return ''}
}
function h4Text(html,plain) {
  if(!html || html.length>14000000) return plain
  const temp=document.createElement('template')
  temp.innerHTML=html
  const out=[]
  let count=0
  function walk(n,depth){
    if(depth>64||++count>155000)throw Error('Copy a smaller group of results.')
    if(n.nodeType===3){out.push(n.data.replace(/\s+/g,' '));return}
    if(n.nodeType!==1&&n.nodeType!==11)return
    const tag=n.tagName
    if(/^(SCRIPT|STYLE|SVG|IFRAME|OBJECT|TEMPLATE|NOSCRIPT|INPUT|TEXTAREA|NAV|FOOTER|HEADER|FORM|SELECT|CANVAS)$/i.test(tag))return
    const block=/^(DIV|PRE|P|H[1-6]|ARTICLE|LI|BR|SECTION|TR|TABLE|HR|BLOCKQUOTE|SUMMARY)$/.test(tag)
    if(block)out.push('\n')
    if(tag==='TD'||tag==='TH')out.push('\t')
    for(const ch of n.childNodes)walk(ch,depth+1)
    if(tag==='A'){
      const url=h4Url(n.getAttribute('href'))
      if(url)out.push(' '+url+' ')
    }
    if(block)out.push('\n')
  }
  walk(temp.content,0)
  const text=out.join('').replace(/ *\t */g,'\t').replace(/ *\n[\s\n]*/g,'\n').trim()
  return text||plain
}
function h4Parse(text,kind,active,catalogue) {
  if(text.length>h4Max)throw Error('Copy a smaller group of results.')
  const codes=new Map(Object.keys(catalogue).map(c=>[h4Key(c),c]))
  const lines=text.replace(/\r\n?/g,'\n').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'')
    .replace(/\u00a0/g,' ').replace(/(Course Name\s*:)\s*\n/gi,'$1 ')
    .replace(/\s+by\s*\n\s*Professor\s*:/gi,' by Professor:').replace(/[-–—]\s*\n\s*Prof\./gi,'- Prof.')
    .split('\n').map(t=>t.replace(/ +/g,' ').trim()).filter(Boolean)
  const rows=[]
  const ref=/^(?:Course(?:\s+Name)?\s*:\s*)?([A-Z]{1,10}[ .-]*[A-Z][ .-]*\d{3}[A-Z]?)\b/i
  const isLinkTab=kind==='resources'||kind==='handouts'
  const onlyUrl=lines.length===1&&/^https:\/\/\S+$/i.test(lines[0])&&h4Url(lines[0])
  if(onlyUrl&&isLinkTab)return [{course:active,headline:h4Tabs[kind]+' · '+active,body:[],links:[onlyUrl],term:''}]
  let row, term=''
  function finish(){
    if(!row)return
    const {body,links,course,headline}=row
    if(course && (isLinkTab ? links.length : body.length||links.length)){
      if(rows.length>=5000)throw Error('Copy a smaller group of results.')
      rows.push(row)
    }
    row=null
  }
  for(const line of lines){
    if(line.length>40000)throw Error('Copy a smaller group of results.')
    if(/^(?:No handouts found for|Made with love by|Made possible by|Your turn to contribute|©\s*handouts)/i.test(line)){finish();continue}
    if(kind==='grading' && /^(?:(?:19|20)\d{2}.*(?:sem|term)|(?:sem(?:ester)?|summer)\b.*\d{4})/i.test(line)){
      finish();term=line.replace(/\s*\(\d+ [^)]*\)\s*$/,'').slice(0,85);continue
    }
    const match=line.match(ref)
    const isHeading=match&&(kind!=='reviews'||/^Course(?: Name)?\s*:/i.test(line)||/prof(?:essor)?[.:]|\breviews?\b/i.test(line)||!row)
    if(isHeading){
      finish()
      const course=codes.get(h4Key(match[1]))
      row={course,headline:line.replace(/^Course(?: Name)?\s*:\s*/i,'').replace(/\s+https?:\/\/.*/i,'').slice(0,350),body:[],links:[],term}
    }
    if(!row?.course)continue
    let content=line.replace(/https?:\/\/[^\s<>"]+/gi,raw=>{
      const href=h4Url(raw)
      if(href&&row.links.length<60&&!row.links.includes(href))row.links.push(href)
      return ''
    }).trim()
    if(isHeading||!content||/^(View|Open|Download|Link|Add a Review|Add a Resource|Fetch Reviews)$/i.test(content))continue
    if(row.body.length<350)row.body.push(content)
    if(kind==='reviews'&&/^Submitted at\s*:/i.test(content))finish()
  }
  finish()
  return rows
}
function h4Merge(kind,rows){
  for(const r of rows){
    const k=kind+'/'+r.course
    if(!h4Data.has(k))h4Data.set(k,new Map())
    const saved=h4Data.get(k)
    const id=JSON.stringify([r.headline,r.term,r.body,r.links])
    if(saved.size<300)saved.set(id,r)
  }
}


// The course lookup is deliberately separate from the planner, exports and saved plan.
let active='', kind='reviews', box=null, originButton=null
// This optional local helper runs only on the official review form and the
// public planner. It never reads review results or authentication data.
function startReviewLookup(){
  if(location.origin==='https://mallikarjuna379.github.io'){
    if(location.pathname==='/bits-hyd-timetable/'||location.pathname==='/bits-hyd-timetable/index.html'){
      document.documentElement.dataset.reviewHelper='1'
    }
    return
  }
  if(location.origin!=='https://h4u.app'||location.pathname!=='/courses/reviews')return
  const match=/^#bits-hyd-review=([A-Z]{1,10})-([A-Z]\d{3}[A-Z]?)$/.exec(location.hash)
  if(!match)return
  const code=match[1]+' '+match[2]
  const exact=new RegExp('^'+match[1]+'\\s*'+match[2]+'(?:\\s|$)','i')
  const deadline=Date.now()+20000
  let input,chosen,manual=false
  const stop=e=>{if(e.isTrusted)manual=true}
  document.addEventListener('pointerdown',stop,true)
  document.addEventListener('keydown',stop,true)
  const done=()=>{
    document.removeEventListener('pointerdown',stop,true)
    document.removeEventListener('keydown',stop,true)
  }
  const visible=el=>el&&el.getClientRects().length&&!el.disabled
  const next=()=>setTimeout(step,200)
  function step(){
    if(manual||Date.now()>deadline||location.hash!==match[0]||location.pathname!=='/courses/reviews')return done()
    const field=document.querySelector('input[placeholder="Search by Course..."]')
    if(!visible(field))return next()
    if(!input){
      if(field.value)return done()
      input=field
      input.focus()
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,code)
      input.dispatchEvent(new Event('input',{bubbles:true}))
      return next()
    }
    if(field!==input)return done()
    if(!chosen){
      if(field.value!==code)return done()
      const options=Array.from(field.parentElement.querySelectorAll('li button')).filter(b=>visible(b)&&exact.test(b.textContent.trim()))
      if(!options.length)return next()
      if(options.length!==1)return done()
      chosen=options[0].textContent.trim()
      options[0].click()
      return next()
    }
    if(field.value.trim().toLowerCase()!==chosen.toLowerCase())return next()
    const fetchButton=Array.from(document.querySelectorAll('button')).find(b=>visible(b)&&b.textContent.trim()==='Fetch Reviews')
    if(!fetchButton)return next()
    done()
    fetchButton.click()
  }
  setTimeout(step,450)
}
async function downloadReviewHelper(){
  const manifest={manifest_version:3,name:'BITS Hyderabad Review Helper',version:'1.0.0',description:'Selects a course and clicks Fetch Reviews on Handouts4U from the BITS Hyderabad planner.',content_scripts:[{
    matches:['https://mallikarjuna379.github.io/bits-hyd-timetable/*','https://h4u.app/courses/reviews*'],
    js:['select-course.js'],run_at:'document_idle'
  }]}
  const zip=await packPNGs([{name:'manifest.json',blob:new Blob([JSON.stringify(manifest,null,2)])},{name:'select-course.js',blob:new Blob(['('+startReviewLookup.toString()+')();'])}])
  saveFile('BITS-Review-Helper.zip',zip)
}
function reviewHelperReady(){return document.documentElement.dataset.reviewHelper==='1'}

const instructions={
  reviews:'Sign in on H4U, paste the code in the course search and select the course. Choose Fetch Reviews.',
  handouts:'Paste the code in H4U search and choose Filter Handouts. Use View to open a document.',
  grading:'Select the course on H4U, fetch grading and expand the semester to see each professor’s table.',
  resources:'Search for the code on H4U. Expand the course to see its study materials.'
}
const h4Svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const closeIcon=h4Svg('M6 6l12 12M6 18 18 6')
const arrow=h4Svg('M6 18 18 6M7 6h11v11')
const book=h4Svg('M12 6c-3-2-7-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1Zm0 0v14M5 9h4m-4 4h4m6-4h4m-4 4h4')
const lockIcon=h4Svg('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3')
const itemKey=()=>kind+'/'+active
function h4Node(parent,tag,cls,text){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text)el.textContent=text
  parent.append(el)
  return el
}
function setMessage(message,bad=false){
  $('h4Message').textContent=message
  $('h4Message').classList.toggle('h4warning',bad)
}
function h4Create(){
  box=h4Node(document.body,'dialog')
  box.id='h4Dialog'
  box.setAttribute('aria-labelledby','h4Course')
  box.innerHTML=`
  <div class="h4head">
    <div class="h4brand"><i>${book}</i><strong>Handouts4U</strong><span id="h4code"></span></div>
    <button type="button" aria-label="Close Handouts4U" id="h4Close">${closeIcon}</button>
    <h2 id="h4Course"></h2>
    <p id="h4Staff"></p>
    <div id="h4Nav" role="group" aria-label="Course information">
    ${Object.entries(h4Tabs).map(([k,label])=>'<button type="button" data-topic="'+k+'">'+label+'</button>').join('')}
    </div>
  </div>
  <div class="h4body" id="h4Body">
    <div id="h4Results"></div>
    <div id="h4Actions">
      <p id="h4Instructions"></p>
      <a id="h4Open" class="button" target="_blank" rel="noopener noreferrer"><span></span>${arrow}</a>
      <details id="h4Setup" style="margin-top:14px;font-size:14px;color:var(--mu)">
        <summary style="color:var(--ac);font-weight:650">Set up one-click reviews on desktop</summary>
        <p style="margin:10px 0">The optional helper selects the course and clicks Fetch Reviews on H4U. It runs on this planner and the H4U reviews page. It does not collect your reviews or login details.</p>
        <button type="button" id="h4Download">Download review helper (.zip)</button>
        <ol style="padding-left:22px;line-height:1.6">
          <li>Extract the ZIP into a folder.</li>
          <li>In Chrome or Edge, open Manage extensions. Enable Developer mode, select Load unpacked and choose the extracted folder.</li>
          <li>Sign in on H4U and refresh this planner. Select a course and open Reviews.</li>
        </ol>
        <p>Without the helper, paste the copied code on H4U, select the course and choose Fetch Reviews.</p>
      </details>
      <details id="h4Extra" style="margin-top:14px;font-size:14px;color:var(--mu)">
      <summary style="font-weight:600">Import saved results</summary>
      <label id="h4Label" for="h4Paste">Bring results into this tab</label>
      <p id="h4Help"></p>
      <input id="h4File" type="file" accept=".html,.htm,.txt,image/png,image/jpeg,image/webp" hidden>
      <button type="button" id="h4Select">${h4Svg('M4 17v3h16v-3M12 15V3m-5 5 5-5 5 5')} Choose saved page or screenshot</button>
      <textarea id="h4Paste" rows="2" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" maxlength="1800000"></textarea>
      <button type="button" id="h4Read" hidden>Extract results</button></details>
    </div>
    <div id="h4Message" role="status" aria-live="polite"></div>
  </div>
  <div class="h4foot"><span>${lockIcon}Only in this tab. Refresh to clear.</span><button id="h4Clear" type="button" hidden>Clear results</button></div>`
  box.addEventListener('change',e=>e.stopPropagation())
  box.addEventListener('click',e=>{
    e.stopPropagation()
    const t=e.target.closest('[data-topic]')
    if(t){kind=t.dataset.topic;h4Show();return}
    if(e.target===box){
      const r=box.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
    }
  })
  box.addEventListener('close',()=>{
    if(box.open)return
    $('h4Paste').value=''
    $('h4Results').replaceChildren()
    if(originButton?.isConnected)originButton.focus({preventScroll:true})
  })
  $('h4Close').onclick=()=>box.close()
  $('h4Clear').onclick=()=>{
    for(const item of h4Data.get(itemKey())?.values()||[])if(item.image)URL.revokeObjectURL(item.image)
    h4Data.delete(itemKey());h4Show();setMessage('Cleared '+h4Tabs[kind].toLowerCase()+' for '+active+'.')
  }
  $('h4Download').onclick=()=>downloadReviewHelper().catch(()=>setMessage('Could not prepare the helper ZIP.',true))
  $('h4Open').onclick=e=>{
    if(kind==='reviews'&&reviewHelperReady())return
    // Open the real H4U origin so that its own sign-in stays in control.
    const id=itemKey(),code=active
    const report=ok=>{if(box.open&&id===itemKey())setMessage(ok?'Course code copied. Paste it in the H4U search box.':'Search for '+code+' on Handouts4U.')}
    try{navigator.clipboard.writeText(code).then(()=>report(true),()=>report(false))}catch{report(false)}
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||window.innerWidth<861)return
    const w=Math.min(970,Math.round(window.innerWidth*.85)),h=Math.round(window.innerHeight*.92)
    const left=Math.round(window.screenX+(window.outerWidth-w)/2),top=Math.round(window.screenY+(window.outerHeight-h)/2)
    const pop=window.open('about:blank','_blank','popup=yes,width='+w+',height='+h+',left='+left+',top='+top+',resizable=yes,scrollbars=yes')
    if(pop){
      pop.opener=null
      pop.location.replace(e.currentTarget.href)
      e.preventDefault()
    }
  }
  const input=$('h4Paste')
  $('h4Select').onclick=()=>$('h4File').click()
  $('h4File').onchange=e=>{
    const file=e.target.files[0]
    e.target.value=''
    if(file)h4File(file)
  }
  input.oninput=()=>{$('h4Read').hidden=!input.value.trim()}
  $('h4Read').onclick=()=>h4Accept('',input.value)
  function receive(e){
    const data=e.clipboardData||e.dataTransfer
    if(!data)return
    e.preventDefault()
    if(!$('h4Extra').open)$('h4Extra').open=true
    if(data.files?.length)return h4File(data.files[0])
    h4Accept(data.getData('text/html'),data.getData('text/plain')||data.getData('text/uri-list'))
  }
  box.addEventListener('paste',receive)
  input.ondragover=e=>e.preventDefault()
  input.ondrop=receive
}
async function h4File(file){
  const id=itemKey(),stillHere=()=>box.open&&itemKey()===id
  try{
    if(file.size>14000000)throw Error()
    if(/^image\/(?:jpeg|png|webp)$/.test(file.type)){
      const url=URL.createObjectURL(file)
      const img=new Image()
      img.src=url
      try{await img.decode()}catch{URL.revokeObjectURL(url);throw Error()}
      if(!stillHere()){URL.revokeObjectURL(url);return}
      const rows=h4Data.get(id)||new Map()
      if(rows.size>=30){URL.revokeObjectURL(url);throw Error()}
      rows.set(url,{image:url,headline:active+' · Screenshot',body:[],links:[]})
      h4Data.set(id,rows)
      h4Show()
      setMessage('Screenshot added to '+active+'.')
      return
    }
    if(!/\.(?:html?|txt)$/i.test(file.name))throw Error()
    const text=await file.text()
    if(stillHere()){
      if(/\.txt$/i.test(file.name))h4Accept('',text)
      else h4Accept(text,'')
    }
  }catch{if(stillHere())setMessage('Use a saved HTML page, TXT file or screenshot under 14 MB.',true)}
}
function h4Accept(html,plain){
  try{
    const text=h4Text(html,plain)
    if(/^https?:\/\/(?:www\.)?h4u\.app(?:[/?#]|$)/i.test(text.trim())&&!text.trim().includes('\n')){
      setMessage('H4U copied its page address. Choose a saved page or screenshot instead.',true)
      return
    }
    let rows=h4Parse(text,kind,active,C)
    if(!rows.length&&plain&&text!==plain)rows=h4Parse(plain,kind,active,C)
    if(!rows.length){
      const link=kind==='resources'||kind==='handouts'
      setMessage(link?'Copy the rows with their links or paste a single HTTPS link.':'Copy the '+h4Tabs[kind].toLowerCase()+' with the course code and professor heading.',true)
    }else{
      const courses=new Set(rows.map(r=>r.course))
      if(!courses.has(active)){
        setMessage('The pasted results have no match for '+active+'. Check the course code on H4U.',true)
      }else{
        h4Merge(kind,rows)
        h4Show()
        setMessage(courses.size>1?'Matched '+courses.size+' courses. Open any of them to view its results.':'Imported for '+active+'.')
        $('h4Paste').blur()
        $('h4Body').scrollTop=0
        return
      }
    }
  }catch{setMessage('Could not read that selection. Try a smaller group of results with the course heading.',true)}
  $('h4Message').scrollIntoView({block:'nearest'})
}
function h4Show(){
  const rows=Array.from(h4Data.get(itemKey())?.values()||[])
  const label=h4Tabs[kind]
  for(const t of $('h4Nav').children){
    const k=t.dataset.topic
    t.setAttribute('aria-pressed',String(k===kind))
    t.classList.toggle('hasData',h4Data.has(k+'/'+active))
  }
  const auto=kind==='reviews'&&reviewHelperReady()
  $('h4Open').href='https://h4u.app/courses/'+kind+(auto?'#bits-hyd-review='+active.replace(' ','-'):'')
  $('h4Open').querySelector('span').textContent=auto?'Open '+active+' reviews':'Copy '+active+' & open '+label.toLowerCase()
  $('h4Instructions').textContent=auto?'The helper will select '+active+' and fetch reviews on H4U. Sign in first.':kind==='reviews'?'Paste the copied code on H4U, select the course and choose Fetch Reviews.':instructions[kind]
  $('h4Extra').open=false
  $('h4Setup').open=false
  $('h4Setup').hidden=kind!=='reviews'||auto
  box.querySelector('.h4foot').hidden=!rows.length
  $('h4Paste').value=''
  const linkMode=kind==='handouts'||kind==='resources'
  $('h4Help').textContent='Choose a screenshot or saved HTML page with the results for '+active+'.'
  $('h4Paste').placeholder=linkMode?'Or paste a document link here':'Or paste '+label.toLowerCase()+' with the course code'
  $('h4Read').hidden=true
  $('h4Clear').hidden=!rows.length
  setMessage('')
  const area=$('h4Results')
  area.replaceChildren()
  if(rows.length){
    h4Node(area,'div','h4count',label+' · '+rows.length+' imported')
    for(const row of rows){
      const card=h4Node(area,'article','h4entry')
      if(row.term)h4Node(card,'div','h4term',row.term)
      const professor=row.headline.match(/(?:by\s+Professor\s*:|[-–—]\s*Prof\.?)\s*(.+)$/i)
      h4Node(card,'h3','',professor?'Prof. '+professor[1]:row.headline)
      if(row.image){
        const img=h4Node(card,'img','h4shot')
        img.alt=active+' '+label+' screenshot'
        img.src=row.image
      }
      let table
      for(const line of row.body){
        if(kind==='grading'&&line.includes('\t')){
          if(!table)table=h4Node(h4Node(card,'div','h4table'),'table')
          const tr=h4Node(table,'tr')
          for(const part of line.split('\t'))h4Node(tr,table.rows.length===1?'th':'td','',part)
        }else{
          table=null
          h4Node(card,'p',/^Submitted at/i.test(line)?'h4sub':'',line)
        }
      }
      row.links.forEach((href,i)=>{
        const title=(kind==='handouts'?'View handout':'Open link')+(row.links.length>1?' '+(i+1):'')+' · '+new URL(href).hostname
        const a=h4Node(card,'a','h4link',title)
        a.href=href;a.target='_blank';a.rel='noopener noreferrer nofollow'
      })
    }
  }
  $('h4Body').scrollTop=0
}
$('list').addEventListener('click',e=>{
  const target=e.target.closest('button[data-h4]')
  if(!target)return
  e.stopPropagation()
  const c=target.dataset.h4
  if(!Object.hasOwn(C,c))return
  if(!box)h4Create()
  originButton=target
  active=c
  kind=Object.keys(h4Tabs).find(k=>h4Data.has(k+'/'+c))||'reviews'
  $('h4code').textContent=c
  $('h4Course').textContent=displayTitle(c)
  const sec=S.pick[c+'|L'],instructor=sec&&C[c].s[sec]?.i
  $('h4Staff').textContent=instructor?sec+' · '+instructor:''
  $('h4Staff').hidden=!instructor
  h4Show()
  box.showModal()
  $('h4Close').focus({preventScroll:true})
})


})();
