// Super Drishti. Plain JS on purpose: no build, no npm, no headache.
const $=id=>document.getElementById(id), c=$('c'), x=c.getContext('2d');
let sel=null, start=null, clip=null, history=[];
const say=t=>$('msg').textContent=t;
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};

$('key').value=store.get('key')||'';$('key').onchange=()=>store.set('key',$('key').value.trim());

// editor bits. every edit makes a new canvas, undo keeps the last 8 (RAM, people)
const copyCanvas=(src,r={x:0,y:0,w:src.width,h:src.height})=>{const n=document.createElement('canvas');n.width=r.w;n.height=r.h;n.getContext('2d').drawImage(src,r.x,r.y,r.w,r.h,0,0,r.w,r.h);return n};
function show(n){c.width=n.width;c.height=n.height;x.drawImage(n,0,0);select(null);$('empty').hidden=true}
let rev=0,pending={};
function commit(n){rev++;if(c.width){history.push(copyCanvas(c));if(history.length>8)history.shift()}show(n);$('url').value=''}
function draw(img){const s=Math.min(1,2400/Math.max(img.width,img.height)),n=document.createElement('canvas');n.width=Math.round(img.width*s);n.height=Math.round(img.height*s);n.getContext('2d').drawImage(img,0,0,n.width,n.height);commit(n)}
// DO NOT rename this to open(). it ate window.open and no search button worked. painful one.
async function openFile(blob){
 try{draw(await createImageBitmap(blob));say('Image loaded.')}
 catch{const u=URL.createObjectURL(blob),i=new Image();
  i.onload=()=>{draw(i);say('Image loaded.');URL.revokeObjectURL(u)};
  i.onerror=()=>{say('Could not read that file. Try a JPG, PNG or WebP, or paste its link.');URL.revokeObjectURL(u)};i.src=u}}

$('file').onchange=e=>{if(e.target.files[0])openFile(e.target.files[0]);e.target.value=''};
ondragover=e=>e.preventDefault();
ondrop=e=>{e.preventDefault();const d=e.dataTransfer,u=d.getData('text/uri-list').split('\n')[0].trim();
 if(/^https?:/.test(u)){$('url').value=u;$('imp').click()}else if(d.files[0])openFile(d.files[0])};
addEventListener('paste',e=>{try{const it=[...(e.clipboardData.items||[])].find(it=>it.type.startsWith('image/'));if(it){e.preventDefault();const b=it.getAsFile();if(b){clip&&sel?paste(b):openFile(b);return}}const f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();clip&&sel?paste(f):openFile(f)}}catch(err){say('Paste failed: '+err.message)}});
document.addEventListener('copy',e=>{if(!c.width||!sel||e.target.tagName==='INPUT'||String(getSelection()))return;if(!navigator.clipboard||typeof ClipboardItem==='undefined'){say('Clipboard API not available (use HTTPS or localhost).');return}e.preventDefault();const n=clip=copyCanvas(c,sel);n.toBlob(b=>{if(!b)return say('Copy failed: could not encode image.');navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(()=>say('Copied to clipboard.')).catch(err=>say('Copy failed: '+err.message))},'image/png')});

function select(r){sel=r;const s=$('sel');s.hidden=!r;if(!r)return;const k=c.clientWidth/c.width;Object.assign(s.style,{left:r.x*k+'px',top:r.y*k+'px',width:r.w*k+'px',height:r.h*k+'px'})}
// screen pixels != image pixels. forget this and the selection box drifts all over
const point=e=>{const b=c.getBoundingClientRect(),f=(v,m)=>Math.round(Math.max(0,Math.min(m,v*c.width/b.width)));return{x:f(e.clientX-b.left,c.width),y:f(e.clientY-b.top,c.height)}};
c.onpointerdown=e=>{start=point(e);c.setPointerCapture(e.pointerId);select(null)};
c.onpointermove=e=>{if(!start)return;const p=point(e),r={x:Math.min(p.x,start.x),y:Math.min(p.y,start.y),w:Math.abs(p.x-start.x),h:Math.abs(p.y-start.y)};select(r.w&&r.h?r:null)};
c.onpointerup=()=>start=null;
onresize=()=>select(sel);

async function paste(blob){const img=blob?await createImageBitmap(blob):clip;if(!img)return say('Copy or cut an area first.');if(!c.width)return draw(img);const n=copyCanvas(c);n.getContext('2d').drawImage(img,sel?.x||0,sel?.y||0);commit(n)}
function transform(w,h,fn){const n=document.createElement('canvas');n.width=w;n.height=h;const g=n.getContext('2d');fn(g);g.drawImage(c,0,0);commit(n)}
const acts={
 crop:()=>sel?commit(copyCanvas(c,sel)):say('Drag on the picture to select an area first.'),
 copy:()=>{clip=copyCanvas(c,sel||undefined);clip.toBlob(b=>navigator.clipboard?.write([new ClipboardItem({'image/png':b})]).catch(()=>{}));say('Copied.')},
 cut:()=>{if(!sel)return say('Select an area to cut.');const r=sel;acts.copy();const n=copyCanvas(c);n.getContext('2d').clearRect(r.x,r.y,r.w,r.h);commit(n)},
 clear:()=>{rev++;if(!c.width)return say('No image to remove.');c.width=0;c.height=0;sel=null;clip=null;history=[];$('sel').hidden=true;$('empty').hidden=false;$('url').value='';say('Image removed.')},
 paste:async()=>{if(clip)return paste();
  try{for(const it of await navigator.clipboard.read()){const t=it.types.find(t=>t.startsWith('image/'));if(t)return openFile(await it.getType(t))}}catch{}
  say('Press Ctrl+V or ⌘V to paste your image.')},
 fliph:()=>transform(c.width,c.height,g=>{g.translate(c.width,0);g.scale(-1,1)}),
 flipv:()=>transform(c.width,c.height,g=>{g.translate(0,c.height);g.scale(1,-1)}),
 rot:()=>transform(c.height,c.width,g=>{g.translate(c.height,0);g.rotate(Math.PI/2)}),
 undo:()=>{const n=history.pop();if(n){show(n);$('url').value=''}},
 save:()=>{const a=document.createElement('a');a.download='drishti.png';a.href=c.toDataURL();a.click()}
};
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>c.width||b.dataset.a==='paste'?acts[b.dataset.a]():say('Open an image first.'));

// ---- public link stuff ----
const link=()=>/^https?:\/\/\S+$/.test($('url').value.trim())?$('url').value.trim():'';
// two quick clicks share one upload. an edit (new rev) starts a fresh one
function upload(){
 if(pending.rev!==rev){const job={rev};pending=job;job.p=send(job.rev).finally(()=>{if(pending===job)pending={}})}
 return pending.p}
const how=()=>document.querySelector('[name=how]:checked').value;
async function post(address,field,blob){
 const body=new FormData();body.append(field,blob,'drishti.png');
 const r=await fetch(address,{method:'POST',body,signal:AbortSignal.timeout(30000)});
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j)throw Error(j?.error?.message||'server said '+r.status);
 return j}
async function viaApi(){
 const key=$('key').value.trim();if(!key)throw Error('Add your ImgBB key, or choose the no-key method');
 const q=new URLSearchParams({key});if($('exp').value)q.set('expiration',$('exp').value);
 const j=await post('https://api.imgbb.com/1/upload?'+q,'image',await new Promise(done=>c.toBlob(done,'image/png')));
 return{url:j.data.url,del:j.data.delete_url,secs:Number($('exp').value)}}
// no key: tmpfiles.org, strictly 3 hours. it answers with a preview PAGE, so we try to pull the real image link out of it
const isPage=u=>/^https:\/\/tmpfiles\.org\/(?!dl\/)/.test(u);
// the Worker reads the preview page for us (browsers are not allowed to)
const RELAY=(location.hostname.endsWith('.workers.dev')?'':'https://superdrishti.kumarakarsh513.workers.dev')+'/api/direct?page=';
async function direct_link(u){
 const page=u.replace(/^http:/,'https:').replace(/\/dl\/[^/]+\//,'/');
 const j=await(await fetch(RELAY+encodeURIComponent(page),{signal:AbortSignal.timeout(20000)})).json().catch(()=>({}));
 return j.url||''}
async function viaHost(){
 const body=new FormData();body.append('file',await new Promise(done=>c.toBlob(done,'image/png')),'drishti.png');body.append('expire','10800');
 const r=await fetch('https://tmpfiles.org/api/v1/upload',{method:'POST',body,signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('tmpfiles.org refused the upload');
 const page=(await r.json()).data.url.replace(/^http:/,'https:');
 const file=await direct_link(page).catch(()=>'');
 return{url:file||page,secs:10800}}
async function send(at){
 const thumb=copyCanvas(c);const small=document.createElement('canvas');small.width=96;small.height=Math.max(1,Math.round(96*c.height/c.width));small.getContext('2d').drawImage(thumb,0,0,small.width,small.height);
 say('Uploading…');let got;
 try{got=await(how()==='web'?viaHost():viaApi())}catch(e){throw Error('Upload failed: '+e.message)}
 remember({...got,thumb:small.toDataURL()});say(isPage(got.url)?'Uploaded, but this is a preview page. Search tools cannot read it.':'Public link ready.');
 if(at===rev)$('url').value=got.url;
 return got.url}
$('up').onclick=()=>c.width?upload().catch(e=>say(e.message)):say('Open an image first.');

// some sites refuse to let canvas touch their images, so we retry through a proxy. ugh.
function load(src,fail){const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{const u=link();draw(i);$('url').value=u;say('Image loaded.')};i.onerror=fail;i.src=src}
$('imp').onclick=()=>{const u=link();if(!u)return say('Paste a full image link.');say('Loading…');
 load(u,()=>load('https://images.weserv.nl/?url='+encodeURIComponent(u),()=>say('Could not load a preview. Search buttons still use your link.')))};
$('url').onchange=()=>link()&&$('imp').click();

// open the blank tab FIRST, then upload. otherwise the popup blocker kills it
async function search(tpl){
 const go=u=>tpl.replace('{u}',tpl.startsWith('https://imgops')?u:encodeURIComponent(u));
 const url=isPage(link())?'':link();
 if(url&&!url.startsWith('https://tmpfiles.org/'))return window.open(go(url),'_blank','noopener');
 // no key: these four take the picture straight from the browser, nothing gets stored by us
 if(url){ // tmpfiles links carry a token, so get a fresh one for every search
  const w=window.open('about:blank','_blank');if(!w)return say('Allow pop-ups for this page, then try again.');w.opener=null;
  return w.location=go(await direct_link(url).catch(()=>'')||url)}
 if(c.width&&how()==='web'&&forms.some(([s])=>s.includes('{u}')?tpl===s:tpl.startsWith(s)))return direct(tpl);
 if(!c.width)return say('Open an image or paste a link first.');
 if(how()==='api'&&!$('key').value.trim()){$('key').focus();return say('Local images need an ImgBB key to get a public link.')}
 const w=window.open('about:blank','_blank');if(!w)return say('Allow pop-ups for this page, then try again.');w.opener=null;
 try{const u=await upload();if(isPage(u))throw Error('No direct image link from tmpfiles. Use Lens, Yandex, SauceNAO or IQDB, or an ImgBB key.');w.location=go(u)}catch(e){w.close();say(e.message)}}

// name|cost|API|address ({u} = takes your link)
// add a tool = add a line. {u} gets your image link
const groups={
'Search with your image':`Google Lens|Free|No official API|https://lens.google.com/uploadbyurl?url={u}
Reddit posts via Lens|Free|No API|https://lens.google.com/uploadbyurl?url={u}&q=site%3Areddit.com
Yandex Images|Free|Not needed|https://yandex.com/images/search?rpt=imageview&url={u}
Bing Images|Free|Not needed|https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:{u}
TinEye|Free and paid|Paid API|https://tineye.com/search?url={u}
Baidu Images|Free|Not needed|https://graph.baidu.com/details?isfromtusoupc=1&tn=pc&image={u}
Sogou (added)|Free|Not needed|https://pic.sogou.com/ris?query={u}
SauceNAO|Free and paid|API key|https://saucenao.com/search.php?url={u}
IQDB|Free|Not needed|https://iqdb.org/?url={u}
ascii2d, anime art (added)|Free|Not needed|https://ascii2d.net/search/url/{u}
trace.moe, anime scenes (added)|Free and paid|Free API|https://trace.moe/?url={u}
Repost Sleuth, Reddit (added, untested)|Free|Not needed|https://www.repostsleuth.com/search?url={u}
KarmaDecay, Reddit (often down)|Free|No API|http://karmadecay.com/search?q={u}
ImgOps|Free|Not needed|https://imgops.com/{u}`,
'Upload on their site':`Lenso.ai (added)|Free and paid|Paid API|https://lenso.ai
Copyseeker (added)|Free and paid|Paid API|https://copyseeker.net
Pinterest (added)|Free|Not needed|https://pinterest.com
Berify|Free trial, paid|Not needed|https://berify.com
Dupli Checker|Free|Not needed|https://www.duplichecker.com/reverse-image-search.php
Small SEO Tools|Free|Not needed|https://smallseotools.com/reverse-image-search
Reverse-image-search.org|Free|Not needed|http://www.reverse-image-search.org
Reverse-image-search.com|Free|Not needed|http://www.reverse-image-search.com
Nohat|Free|Not needed|https://nohat.cc
OSINT Combine|Free|Not needed|https://www.osintcombine.com/reverse-image-analyzer
IntelligenceX|Free and paid|Paid API|https://intelx.io/tools?tab=image
FotoForensics|Free|Not needed|http://fotoforensics.com
PimEyes, your own face only|Paid|Paid API|https://pimeyes.com/en
Social Catfish|Paid|Paid API|https://socialcatfish.com/reverse-image-search
Stolen Camera Finder|Free|Not needed|https://www.stolencamerafinder.com`,
'Photo, place and text search':`500px|Free and paid|No public API|https://500px.com
Flickr|Free and paid|API key|https://www.flickr.com
Flickr Map|Free|API key|https://www.flickr.com/map
Fotki|Free and paid|Not needed|http://www.fotki.com
SmugMug|Paid|API key|https://www.smugmug.com/search
Picsearch|Free|Not needed|http://www.picsearch.com
Startpage Images|Free|Not needed|https://www.startpage.com
X (Twitter) images|Free, sign-in|Paid API|https://x.com/search?f=media
Locationscout|Free and paid|Not needed|https://www.locationscout.net
ShotHotspot|Free|Not needed|https://www.shothotspot.com
Photo Map|Free|Not needed|http://photo-map.ru
Openverse (added)|Free|Free API|https://openverse.org
Wikimedia Commons (added)|Free|Free API|https://commons.wikimedia.org`,
'Extensions and code':`Search by Image (dessant)|Free|Not needed|https://github.com/dessant/search-by-image
RevEye|Free|Not needed|https://www.google.com/search?q=RevEye+extension
Fast Image Research|Free|Not needed|https://www.google.com/search?q=Fast+Image+Research+extension
Reverse Image Search extension|Free|Not needed|https://www.google.com/search?q=Reverse+Image+Search+extension
Search by Image (Google)|Free|Not needed|https://www.google.com/search?q=Search+by+Image+Google+extension
View Image|Free|Not needed|https://www.google.com/search?q=View+Image+extension
Who Stole My Pictures?|Free|Not needed|https://www.google.com/search?q=Who+Stole+My+Pictures+extension
EagleEye|Free|Keys may be needed|https://github.com/ThoughtfulDev/EagleEye
photosint|Free|Keys may be needed|https://github.com/Haris87/photosint
VGG VISE|Free|Self-hosted|http://www.robots.ox.ac.uk/~vgg/software/vise`};
for(const [title,rows] of Object.entries(groups)){
 const s=document.createElement('section');s.innerHTML=`<h2>${title}</h2><div class="grid"></div>`;
 for(const row of rows.split('\n')){const [n,cost,api,url]=row.split('|'),takes=url.includes('{u}'),b=document.createElement('button');
  b.className='tool';b.innerHTML=`<b>${n}</b><small>${cost}. API: ${api.toLowerCase()}.</small>`;
  b.onclick=()=>takes?search(url):window.open(url,'_blank','noopener');s.lastChild.append(b)}
 $('engines').append(s)}
$('find').oninput=()=>{const t=$('find').value.toLowerCase();document.querySelectorAll('.tool').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(t))};

// upload timer (v0.4). only tracks the latest upload
// history survives reloads. each entry goes away when its upload expires
const uploads=[];store.set('last','null');
const save=()=>store.set('history',JSON.stringify(uploads.map(({url,del,secs,at,thumb})=>({url,del,secs,at,thumb}))));
const forget=u=>{uploads.splice(uploads.indexOf(u),1);u.row.remove();if($('url').value===u.url)$('url').value='';save()};
const span=ms=>{const s=Math.floor(ms/1000);return `${Math.floor(s/3600)}h ${Math.floor(s/60)%60}m ${s%60}s`};
const make=(tag,props)=>Object.assign(document.createElement(tag),props);
function remember(got){
 const row=make('li'),time=make('small'),info=make('div'),link=make('a',{href:got.url,textContent:got.url,target:'_blank',rel:'noopener'});
 const use=make('button',{textContent:'Use',onclick:()=>{$('url').value=got.url;say('URL selected. Click a search tool.')}});
 const copy=make('button',{textContent:'Copy',onclick:()=>navigator.clipboard.writeText(got.url).then(()=>say('Link copied.'),()=>say('Could not copy.'))});
 const drop=make('button',{textContent:'Remove',title:'Removes it from this list only',onclick:()=>{forget(item);tick()}});
 const item={at:Date.now(),...got,row,time};
 info.append(link,time);if(got.del)info.append(make('a',{href:got.del,textContent:'Delete on ImgBB',target:'_blank',rel:'noopener'}));
 row.append(make('img',{src:got.thumb,alt:''}),info,use,copy,drop);$('items').prepend(row);uploads.push(item);if(uploads.length>30)forget(uploads[0]);save();tick()}
function tick(){
 for(const u of [...uploads]){const past=Date.now()-u.at,left=u.secs*1000-past;
  if(u.secs&&left<=0){forget(u);continue}
  u.time.textContent=`${u.del?'ImgBB':'tmpfiles.org'} · ${span(past)} ago · ${u.secs?span(left)+' left':'no auto-delete'}`}
 $('history').hidden=!uploads.length}
$('wipe').onclick=()=>{if(!$('wipe').dataset.sure){$('wipe').dataset.sure=1;$('wipe').textContent='Click again to clear';setTimeout(()=>{delete $('wipe').dataset.sure;$('wipe').textContent='Clear history'},3000);return}
 [...uploads].forEach(forget);tick()};
try{JSON.parse(store.get('history')||'[]').forEach(remember)}catch{}
setInterval(tick,1000);

// empty box = big open button
$('drop').onclick=()=>{if(!c.width)$('file').click()};
addEventListener('paste',e=>{const t=e.clipboardData.getData('text').trim();
 if(e.target.tagName!=='INPUT'&&!e.clipboardData.files.length&&/^https?:/.test(t)){$('url').value=t;$('imp').click()}});
document.querySelectorAll('[name=how]').forEach(r=>r.onchange=()=>{const web=how()==='web';$('apibox').hidden=web;$('exp').parentElement.hidden=web;$('webnote').hidden=!web;
});
$('copylink').onclick=()=>link()?navigator.clipboard.writeText(link()).then(()=>say('Link copied.'),()=>{$('url').select();say('Press Ctrl+C to copy.')}):say('No link yet.');



// hosted site: the visitor's browser hands the picture to the engine itself. we never store it
// [start of address, where to post, name of the file field]
const forms=[
 ['https://lens.google.com/uploadbyurl?url={u}',()=>'https://lens.google.com/v3/upload?st='+Date.now(),'encoded_image'],
 ['https://yandex.com/',()=>'https://yandex.com/images/search?rpt=imageview','upfile'],
 ['https://saucenao.com/',()=>'https://saucenao.com/search.php','file'],
 ['https://iqdb.org/',()=>'https://iqdb.org/','file']];
function direct(tpl){
 // exact match for Lens, so the Reddit filter is not silently dropped
 const hit=forms.find(([start])=>start.includes('{u}')?tpl===start:tpl.startsWith(start));
 if(!hit)return say('This tool needs a public URL. Use Google Lens, Yandex, SauceNAO or IQDB, or paste a URL.');
 const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.92).split(',')[1]),ch=>ch.charCodeAt(0));
 const files=new DataTransfer();files.items.add(new File([bytes],'image.jpg',{type:'image/jpeg'}));
 const form=Object.assign(document.createElement('form'),{action:hit[1](),method:'post',enctype:'multipart/form-data',target:'_blank',rel:'noopener',hidden:true});
 const input=Object.assign(document.createElement('input'),{type:'file',name:hit[2]});input.files=files.files;
 form.append(input);document.body.append(form);form.submit();form.remove();
 say('Sent your image to the search site.')}
document.querySelector('[name=how]:checked').onchange();

// someone pasted a tmpfiles page link: swap in the real image link first
const loadTyped=$('url').onchange;
$('url').onchange=async()=>{if(isPage(link())){say('Getting the direct link…');const u=await direct_link(link()).catch(()=>'');if(!u)return say('Could not get the direct link.');$('url').value=u}loadTyped()};
