import fs from'node:fs';
const VE={e:'#VALUE!'},NE={e:'#NUM!'},DE={e:'#DIV/0!'},NA={e:'#N/A'},RE={e:'#REF!'},CE={e:'#CIRC!'},ME={e:'#NAME?'},T=Date.UTC(1899,11,30);
const Q=a=>a[0]=='r'||a[0]=='R';
const NR=/^[+-]?(\d*\.?\d+)(e[+-]?\d+)?%?$/i;
function N(v){if(v==null)return 0;if(typeof v=='number')return v;if(typeof v=='boolean')return+v;const t=v.trim();if(!NR.test(t))throw VE;return+t.replace('%','')/(t.endsWith('%')?100:1)}
function U(v){if(v==null)return'';if(typeof v=='string')return v;if(typeof v=='boolean')return v?'TRUE':'FALSE';return+v.toPrecision(15)+''}
function B(v){if(v==null)return!1;if(typeof v=='boolean')return v;if(typeof v=='number')return!!v;return{true:!0,false:!1}[v.toLowerCase()]??(()=>{throw VE})()}
let S='',P=0;
const sp=()=>{while(S[P]==' ')P++};
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function ex(m){let l=un();for(;;){sp();let o=S.slice(P,P+2);if(PR[o]===undefined)o=S[P];if(!(PR[o]>=m))break;P+=o.length;l=['o',o,l,ex(PR[o]+1)]}return l}
function un(){sp();const c=S[P];if('+-'.includes(c)){P++;return['u',c=='-'?-1:1,un()]}let l=pr();while((sp(),S[P]=='%')){P++;l=['p',l]}return l}
function rf(){const m=/^\$?([A-Za-z])\$?(\d+)/.exec(S.slice(P));if(!m)return null;P+=m[0].length;return[m[1].charCodeAt(0)%32-1,+m[2]-1]}
function pr(){sp();let c=S[P];
if(c=='('){P++;const x=ex(0);sp();P++;return x}
let m=/^"((?:""|[^"])*)"/.exec(S.slice(P));if(m){P+=m[0].length;return['s',m[1].replace(/""/g,'"')]}
m=/^\d+(\.\d*)?/.exec(S.slice(P));if(m){P+=m[0].length;return['n',+m[0]]}
const q=rf();if(q){sp();if(S[P]==':'){P++;const z=rf();return['R',q[0],q[1],z[0],z[1]]}return['r',q[0],q[1]]}
m=/^[A-Za-z]+/.exec(S.slice(P));if(m){const w=m[0].toUpperCase();P+=m[0].length;if(w=='TRUE'||w=='FALSE')return['b',w=='TRUE'];if(S[P]=='('){P++;const a=[];for(;S[P]!=')';){sp();a.push(ex(0));sp();if(S[P]==',')P++}P++;return['c',w,a]}}
return['E']}
function ev(n){if(!n||n[0]=='E')throw ME;const t=n[0];
if(t=='r')return cv(n[1],n[2]);
if(t=='R')throw VE;
if(t=='p')return N(ev(n[1]))/100;
if(t=='u')return n[1]*N(ev(n[2]));
if(t=='c')return cl(n[1],n[2]);
if(t!='o')return n[1];
const l=ev(n[2]),r=ev(n[3]),o=n[1];
if(o=='&')return U(l)+U(r);
if(PR[o]==1)return cp(o,l,r);
const a=N(l),b=N(r);let v;
if(o=='/'&&!b)throw DE;v={'+':a+b,'-':a-b,'*':a*b,'/':a/b,'^':Math.pow(a,b)}[o];if(o=='^'){if(!a&&!b)throw NE;if(!a&&b<0)throw DE;if(v!=v)throw NE}
if(!isFinite(v))throw NE;return v||0}
function cm(a,b){if(typeof a=='string')a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0}
const G=v=>typeof v=='number'?0:typeof v=='string'?1:2;
function cp(o,l,r){const z=v=>[0,'',!1][G(v)];
l??=z(r);r??=z(l);
let c=G(l)-G(r)||cm(l,r);
return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
function rc(a,f){let c=a[1],e=a[3]??c,r=a[2],d=a[4]??r;if(c>e)[c,e]=[e,c];if(r>d)[r,d]=[d,r];for(let y=r;y<=d;y++)for(let x=c;x<=e;x++)if(f)f(x,y);return[c,r,e-c+1,d-r+1]}
function lk(v,ls,ty){let b=-1,i=-1;for(const c of ls){i++;if(c==null||(c?.e)||typeof c!=typeof v)continue;const d=cm(c,v);if(ty){if(ty>0?d>0:d<0)break;b=i}else if(!d)return i}return b}
function gi(x){return N(ev(x))|0}
function fl(a,s){const o=[],t=g=>{try{g()}catch(e){if(!s)throw e}};for(const x of a){if(Q(x))rc(x,(c,r)=>t(()=>o.push([1,cv(c,r)])));else t(()=>o.push([0,ev(x)]))}return o}
function vt(a){const v=ev(a[0]);if(v==null)throw NA;if(!Q(a[1]))throw VE;return[v,...rc(a[1])]}
function cl(f,a){
if(['SUM','AVERAGE','MIN','MAX'].includes(f)){const n=[];
for(const[w,v]of fl(a))w?typeof v=='number'&&n.push(v):n.push(N(v));
let s=0;for(const v of n)s+=v;if(!isFinite(s))throw NE;
if(f=='SUM')return s;
if(f=='AVERAGE'){if(!n.length)throw DE;return s/n.length}
let m=n.length?Math[f=='MIN'?'min':'max'](...n):0;if(!isFinite(m))throw NE;return m||0}
if(f=='COUNT'){let n=0;
for(const[w,v]of fl(a,1))if(w)typeof v=='number'&&n++;else if(v!=null){try{N(v);n++}catch{}}
return n}
if(f=='IF')return B(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):!1;
if(f=='VLOOKUP'){const[v,c,r,w,h]=vt(a);
let d=gi(a[2]);
let p=a[3]?B(ev(a[3])):!0;
if(d<1)throw VE;if(d>w)throw RE;
const q=[];for(let i=0;i<h;i++)try{q.push(cv(c,r+i))}catch(e){q.push(e)}
const k=lk(v,q,p?1:0);if(k<0)throw NA;return cv(c+d-1,r+k)}
if(f=='INDEX'){if(!Q(a[0]))throw VE;const[c,r,w,h]=rc(a[0]);let y,z;
if(a[2]){y=gi(a[1]);z=gi(a[2])}else{const x=gi(a[1]);if(h==1&&w>1)z=x,y=1;else y=x,z=1}
if(y<1||z<1)throw VE;if(y>h||z>w)throw RE;return cv(c+z-1,r+y-1)}
if(f=='MATCH'){const[v,c,r,w,h]=vt(a);
let y=a[2]?Math.sign(gi(a[2])):1;
if(h>1&&w>1)throw NA;
const s=[];rc(a[1],(c,r)=>{try{s.push(cv(c,r))}catch(e){s.push(e)}});
const k=lk(v,s,y);if(k<0)throw NA;return k+1}
if(f=='CONCAT')return fl(a).reduce((s,[,v])=>s+U(v),'');
if(f=='LEFT'||f=='RIGHT'){const t=U(ev(a[0]));
let n=a[1]?gi(a[1]):1;
if(n<0)throw VE;return f[0]=='L'?t.slice(0,n):n?t.slice(-n):''}
if(f=='LEN')return U(ev(a[0])).length;
if(f=='DATE'){const y=gi(a[0]),m=gi(a[1]),d=gi(a[2]);
if(y<1900||y>9999)throw NE;const s=Date.UTC(y,m-1,d);if(s<T)throw NE;let z=(s-T)/864e5+.5|0;if(z<61||z>2958465)throw NE;return z-(z<61)}
if(f[0]=='Y'||f[0]=='M'||f=='DAY'){const s=gi(a[0]);
if(s<61||s>2958465)throw NE;const d=new Date(T+s*864e5);return d['getUTC'+(f[0]=='Y'?'FullYear':f[0]=='D'?'Date':'Month')]()+(f[0]=='M')}
throw ME}
let C={},O=[],M={};
function cv(c,r){const k=c+','+r,l=C[k];if(l&&l.y)throw CE;let v=M[k];if(!(k in M)){try{v=l?l.f?ev(l.a):l.v:null}catch(e){v=e}M[k]=v}if(v?.e)throw v;return v}
function rf2(n,o){if(!Array.isArray(n))return o;
if(Q(n)){rc(n,(x,y)=>{const k=x+','+y;if(C[k]?.f)o.add(k)});return o}
for(const x of n)rf2(x,o);return o}
function cy(k,e){const s=new Set(),w=[...e[k]];while(w.length){const x=w.pop();if(x==k)return!0;if(s.has(x))continue;s.add(x);w.push(...e[x])}return!1}
function ft(v){return v?.e??(v==null?'0':typeof v=='number'?v:typeof v=='boolean'?v?'TRUE':'FALSE':JSON.stringify(v))}
function run(d){C={};O=[];M={};
for(const ln of fs.readFileSync(d+'/workbook.txt','utf8').split('\n').filter(l=>l)){const[f,s]=ln.split('\t'),c=f.charCodeAt(0)-65,r=+f.slice(1)-1,k=c+','+r;
C[k]=s[0]=='='?{f:1,a:(S=s.slice(1),P=0,O.push(k),ex(0))}:{f:0,v:s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s}}
const e={};for(const k of O)e[k]=rf2(C[k].a,new Set());
for(const k of O)if(cy(k,e))C[k].y=1;
return O.map(k=>{const[a,b]=k.split(',').map(Number);let v;try{v=cv(a,b)}catch(e){v=e}return String.fromCharCode(65+a)+(b+1)+'\t'+ft(v)+'\n'}).join('')}
const{MAKEFUN_INPUT_DIR:ID='/input',MAKEFUN_OUTPUT_DIR:OD='/output'}=process.env;
for(const id of fs.readdirSync(ID)){const o=OD+'/'+id;fs.mkdirSync(o,{recursive:!0});fs.writeFileSync(o+'/values.txt',run(ID+'/'+id))}
