// Canonical lessons remain in the syllabus; extra covers are lesson branches.
const lesson=id=>topics.find(t=>t.id===id);
const prezi=id=>'https://prezi.com/view/'+id+'/';
for(const [id,url] of Object.entries({'s2-24':'UkOh1efv2tSGLOteVYub','s2-26':'rNPBJfqhHynGfjPTQ0MW','s2-27':'NNSGOKKBAuofkrN0jczO','s3-14':'Vn0piCCVkG8vO2wfZnKh'}))lesson(id).url=prezi(url);
lesson('s2-16').image='assets/ming-fall.png';lesson('s2-20').image='assets/western-expansion.png';
lesson('extra-wang').parentId='s2-03';lesson('extra-political').parentId='s3-11';lesson('extra-great-leap').parentId='s3-12';
lesson('s2-03').branchLabel='文人政治';lesson('extra-wang').branchLabel='王安石變法與黨爭';
lesson('s3-11').branchLabel='中華人民共和國成立';lesson('extra-political').branchLabel='新中國政治活動';
lesson('s3-12').branchLabel='第一個五年計劃';lesson('extra-great-leap').branchLabel='大躍進';
const resource=(title,url,kind='簡報')=>({title,url,kind});
const presentations={
 's3-02':[['北洋政局①','r1MqZGbi93juxPQtNMfL'],['軍閥政治','p1aNW0JfAfNezPks3Yke'],['北洋政局②','8qTkos7C3Bn4H3vFGUua']],
 's3-03':[['五四運動','dC5m8oABe0f18VZOEb6H'],['五四後北洋政府','9wTxNpq921VsjvfTMDp5']],
 's3-08':[['國共第二次合作','bbWiNqCuGgqlXu2NWA1k'],['抗日戰爭','iUjKO0UKx22Q3wiCr4uT']],
 's3-10':[['Chinese Civil War ①','EmclVYq5JJTBeicZzGwU'],['Chinese Civil War ②','WYX255tntpKoczcxdXha']]
};
for(const [id,rows] of Object.entries(presentations)){lesson(id).presentations=rows.map(([t,u])=>resource(t,prezi(u)));lesson(id).primaryPresentationUrl=lesson(id).url.split('?')[0];}
const attach=(id,names)=>lesson(id).resources=additionalResources.filter(r=>names.includes(r.title));
attach('s3-05',['北伐地圖']);attach('s3-07',['省港大罷工｜Facebook']);attach('s3-08',['國共第二次合作｜補充影片','中國抗戰（上）']);
attach('extra-political',['土地改革①','土地改革②','三反五反']);attach('extra-great-leap',['除四害','大煉鋼鐵']);attach('s3-14',['萬隆會議','乒乓外交','尼克遜訪華']);
lesson('s3-07').resources.push(resource('省港大罷工','https://www.youtube.com/watch?v=-Xo-ue5fA_o','影片'));
lesson('s3-03').resources=[resource('五四青年節的由來','https://www.thinkhk.com/article/2023-05/02/60160.html','影片')];
lesson('s3-09').resources=videos['中三'].filter(v=>v[0].startsWith('香港日佔')).map(v=>resource(v[0],v[1],'影片'));
lesson('s3-10').resources=videos['中三'].filter(v=>v[0]==='國共內戰紀錄片').map(v=>resource(v[0],v[1],'影片'));
lesson('s2-06').resources=[resource(...videos['中二'][0],'影片'),...additionalResources.filter(r=>r.title==='宋高宗')];
lesson('s2-11').resources=[resource(...videos['中二'][1],'影片')];
// The second Qing-decline presentation stays in the directory pending scope confirmation.
let branchId=null,animating=false,fitFrame;
const parentTopic=()=>pool[active];
const currentTopic=()=>lesson(branchId)||parentTopic();
const branches=t=>[t,...topics.filter(x=>x.parentId===t.id)];
function presentationLinks(t){
 const links=(t.presentations||[]).map(r=>({...r}));
 const index=links.findIndex(r=>r.url===t.primaryPresentationUrl);
 if(t.url){if(index>=0)links[index].url=t.url;else if(!links.some(r=>r.url===t.url))links.push(resource(t.branchLabel||t.title,t.url));}
 else if(index>=0)links.splice(index,1);
 return links;
}
function fitWallet(){
 cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(()=>{
 const stage=q('.stage'),wallet=q('#wallet'),info=q('.card-info');
 const css=getComputedStyle(stage),available=stage.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
 let width=available;
 for(let i=0;i<5;i++){wallet.style.width=width+'px';const max=Math.max(100,(stage.clientHeight-36-info.offsetHeight-4)*16/9);width=Math.min(available,max);}
 wallet.style.width=width+'px';wallet.style.height=(36+width*9/16+info.offsetHeight)+'px';
 });
}
render=function(){
 const parent=parentTopic();if(!parent)return;
 if(branchId&&!branches(parent).some(t=>t.id===branchId))branchId=null;
 const t=currentTopic();pic.style.opacity=0;pic.removeAttribute('src');pic.alt=t.branchLabel||t.title;
 q('#coverPlaceholder').hidden=!!t.image;updateBackdrop(t.image);
 if(t.image){const source=t.image,p=new Image();p.onload=()=>{if(currentTopic()!==t||t.image!==source)return;pic.src=source;pic.style.opacity=1};p.onerror=()=>{if(currentTopic()===t)q('#coverPlaceholder').hidden=false};p.src=source;}
 title.textContent=parent.title;kicker.textContent=`${parent.period} · ${parent.grade}`;
 count.textContent=`${active+1} / ${pool.length}`;
 const links=presentationLinks(t);open.classList.toggle('pending',!links.length);open.textContent=links.length>1?`選擇簡報 (${links.length})`:links.length?'開啟簡報':'連結後補';
 if(links.length===1)open.href=links[0].url;else open.removeAttribute('href');
 const subs=q('#subtopics');subs.replaceChildren();const items=branches(parent);
 if(items.length>1)for(const item of items){const b=document.createElement('button');b.textContent=item.branchLabel||item.title;b.setAttribute('aria-pressed',String(item===t));b.onclick=()=>{branchId=item.id;render()};subs.append(b);}
 for(const [selector,offset] of [['.back1',1],['.back2',2]]){
 const el=q(selector);el.replaceChildren();el.hidden=pool.length<=offset;
 const next=pool[(active+offset)%pool.length];
 if(next.image){const img=document.createElement('img');img.className='stack-preview';img.src=next.image;img.alt='';img.onerror=()=>img.remove();el.append(img);}else{const label=document.createElement('div');label.className='stack-label';label.textContent=next.title;el.append(label);}
 el.style.height=(q('.active-card').offsetHeight||300)+'px';el.setAttribute('aria-hidden','true');
 }
 q('#topicResources').disabled=!items.some(x=>presentationLinks(x).length||(x.resources||[]).length);
 document.querySelectorAll('.era-btn').forEach(b=>b.classList.toggle('selected',b.dataset.era===parent.era));fitWallet();
};
setPool=function(items,i=0){pool=items.length?items:visible();active=i;branchId=null;render()};
step=async function(n){
 if(animating||pool.length<2)return;animating=true;
 const card=q('.active-card');const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{if(!reduced)await card.animate([{transform:'translateX(-50%)',opacity:1},{transform:`translateX(calc(-50% + ${n>0?'-':'+'}90px)) rotate(${n>0?-3:3}deg)`,opacity:0}],{duration:170,easing:'ease-in'}).finished;
 active=(active+n+pool.length)%pool.length;branchId=null;render();
 if(!reduced)await card.animate([{transform:'translateX(-50%) translateY(-20px) scale(.975)',opacity:.3},{transform:'translateX(-50%) translateY(0) scale(1)',opacity:1}],{duration:260,easing:'ease-out'}).finished;
 }finally{animating=false;}
};
function showLinks(label,links){sTitle.textContent=label;sSub.textContent=parentTopic().title;body.replaceChildren();const list=document.createElement('div');list.className='video-list';const seen=new Set();for(const r of links){if(seen.has(r.url))continue;seen.add(r.url);const a=document.createElement('a');a.className='video-link';a.href=r.url;a.target='_blank';a.rel='noopener';const name=document.createElement('span'),type=document.createElement('span');name.textContent=r.title;type.textContent=r.kind+' ›';a.append(name,type);list.append(a);}body.append(list);back.classList.add('show');q('#closeSheet').focus();}
open.onclick=e=>{const links=presentationLinks(currentTopic());if(links.length!==1){e.preventDefault();links.length?showLinks('選擇簡報',links):msg();}};
q('#topicResources').onclick=()=>showLinks('課題資源',branches(parentTopic()).flatMap(t=>[...presentationLinks(t),...(t.resources||[])]));
showResourceDirectory=function(){const links=[...topics.filter(t=>t.grade===grade).flatMap(t=>[...presentationLinks(t),...(t.resources||[])]),...additionalResources.filter(r=>r.grade===grade),...videos[grade].map(v=>resource(v[0],v[1],'影片'))];showLinks(grade+'｜資源總目錄',links);sSub.textContent='簡報、影片及互動地圖'};
q('#resourceDirectory').onclick=showResourceDirectory;
let backdropSource='',backdropIndex=0,backdropRequest=0;
function updateBackdrop(source){
 if(source===backdropSource)return;backdropSource=source;const request=++backdropRequest;
 const layers=document.querySelectorAll('.backdrop-layer');
 if(!source){layers.forEach(el=>el.classList.remove('visible'));return;}
 const img=new Image();img.onload=()=>{if(request!==backdropRequest)return;backdropIndex=1-backdropIndex;const next=layers[backdropIndex];next.style.backgroundImage=`url("${source}")`;next.classList.add('visible');layers[1-backdropIndex].classList.remove('visible');};img.onerror=()=>{if(request===backdropRequest)layers.forEach(el=>el.classList.remove('visible'));};img.src=source;
}
const oldRenderNav=renderNav;
renderNav=function(){oldRenderNav();const tools=q('#leftTools');tools.replaceChildren();for(const button of [...nav.children])if(button.classList.contains('all-btn')||button.dataset.era==='視訊')tools.append(button);};
window.addEventListener('resize',fitWallet);new ResizeObserver(fitWallet).observe(q('.stage'));
renderNav();setPool(visible());
