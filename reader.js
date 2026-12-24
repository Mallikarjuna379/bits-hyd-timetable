async function parseTT(lib,data,progress){
const doc=await lib.getDocument({data,isEvalSupported:false,verbosity:0}).promise,C=Object.create(null);let c=null,s=null;
try{for(let p=1;p<=doc.numPages;p++){progress&&progress(p,doc.numPages);
const pg=await doc.getPage(p),ops=await pg.getOperatorList(),items=(await pg.getTextContent()).items.filter(i=>i.str.trim());
let m=[1,0,0,1,0,0],st=[];const H=[],V=[],O=lib.OPS;
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const pt=(x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const seg=(a,b)=>{const dx=Math.abs(a[0]-b[0]),dy=Math.abs(a[1]-b[1]);if(dy<1.5&&dx>5)H.push([a[1],Math.min(a[0],b[0]),Math.max(a[0],b[0])]);if(dx<1.5&&dy>5)V.push(a[0])};
ops.fnArray.forEach((f,i)=>{const a=ops.argsArray[i];if(f==O.save)st.push(m);else if(f==O.restore)m=st.pop()||m;else if(f==O.transform)m=mul(m,a);
else if(f===O.constructPath){
for(const v of a[1]||[]){if(!v)continue;let cur,start;
for(let k=0;k<v.length;){const op=v[k++];if(op===0){start=cur=pt(v[k++],v[k++])}
else if(op===1){const next=pt(v[k++],v[k++]);if(cur)seg(cur,next);cur=next}
else if(op===4){if(cur&&start)seg(cur,start);cur=start}
else if(op===2||op===3){k+=op===2?4:2;cur=pt(v[k++],v[k++])}
else break}}}});
const hd=n=>items.find(i=>i.str.trim()==n)?.transform[4],sx=hd('SEC');if(sx==null)continue;
const names=['COMP','COURSE NO.','COURSE TITLE','L','P','T','SS','CH','U','SEC','INSTRUCTOR','ROOM','DAYS','HOURS','MIDSEM','ENDSEM'],xs=names.map(hd);if(xs.some(x=>x==null)&&p==1)throw Error('Column headings not found');

const off=[99,9,11,9,9,9,7,7,10,4,3,6,12,2,4,8],left=xs.map((x,i)=>i?x-off[i]:0);
const ys=[...new Set(H.filter(h=>h[1]<sx+3&&h[2]>sx+3).map(h=>Math.round(h[0])))].sort((a,b)=>b-a).filter((y,i,a)=>!i||a[i-1]-y>4);
for(let r=0;r+1<ys.length;r++){const row=Array(16).fill('');
items.filter(i=>{const y=i.transform[5]+3;return y<ys[r]&&y>ys[r+1]}).sort((a,b)=>Math.abs(a.transform[5]-b.transform[5])>3?b.transform[5]-a.transform[5]:a.transform[4]-b.transform[4])
.forEach(i=>{let k=15;while(k&&i.transform[4]+1<left[k])k--;row[k]=(row[k]+' '+i.str).replace(/\s+/g,' ').trim()});
if(row.some(x=>/[<>]/.test(x)))throw Error('Unexpected characters in course table');if(/^(COMP|DRAFT)/.test(row[0])||row[1].startsWith('COURSE'))continue;
if(!row[3]&&row[2].endsWith('WORKSHOP0'))row[2]=row[2].slice(0,-1);
const combined=row[9].match(/^([LTP]\d+)\s+(.+)$/);
if(combined){row[9]=combined[1];row[10]=(combined[2]+' '+row[10]).trim()}
const joined=row[10].match(/(?:^| )([A-Z]\d+&[A-Z]\d+) ((?:Th|[MTWFS])(?: (?:Th|[MTWFS]))*)$/);
if(joined&&!row[11]&&!row[12]){row[10]=row[10].slice(0,joined.index);row[11]=joined[1];row[12]=joined[2]}
if(row[1]&&!/^[A-Z0-9][A-Z0-9 .&/-]{1,40}$/.test(row[1])){c=null;s=null;continue}if(row[1]){c=C[row[1]]??={t:row[2],u:/^\d+$/.test(row[8])?+row[8]:null,s:{},mid:null,end:''};s=null}if(!c)continue;
let sec=row[9].split(' ')[0];if(!/^[LTP]\d+$/.test(sec))sec='';if(!/^[LTP]\d+$/.test(sec))sec='';if(!sec&&row[1]&&row[11]+row[12])sec='L1';
if(sec)s=c.s[sec]??={i:row[10],m:[]};
if(s&&!sec&&!row[1]&&row[10]&&!s.i.toUpperCase().includes(row[10].toUpperCase()))s.i+=', '+row[10];
if(!s){if(row[12]||row[14]||row[15])s=c.s.L1??={i:row[10],m:[]};else continue}
if(/^PROJ1/.test(row[11]))row[11]='';let room=row[11],d=row[12];const om=!room&&row[10].match(/ (H106&I011)$/);if(om){room=om[1];s.i=s.i.replace(om[0],'')}if(d.startsWith('1 ')){d=d.slice(2);room='H106&I011'}
if(d&&row[13]){const x=[d.split(' '),row[13].split(' ').map(Number),room];if(x[0].every(v=>/^(M|T|W|Th|F|S)$/.test(v))&&x[1].every(v=>v>0&&v<13)&&!s.m.some(y=>JSON.stringify(y)==JSON.stringify(x)))s.m.push(x)}
const g=row[14].match(/(\d+)\/(\d+)\s*-\s*(\d+)[.:](\d+)\s*-\s*(\d+)(?:[.:](\d+))?/);
if(g&&!c.mid){const[,dd,mo,h,mi,h2,m2]=g;const a=(+h<8?+h+12:+h)*60+ +mi;let b=h2*60+ +(m2||0);if(b<a)b+=720;c.mid=[dd.padStart(2,'0')+'/'+mo,a,b]}
if(row[15])c.end=row[15]}}
return C}finally{await doc.destroy()}}
