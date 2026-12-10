const $ = selector => document.querySelector(selector);
const {groups, lectures} = course;
const colors = ['#8ddaff', '#d4b0ff', '#94e5b2', '#ffc28c', '#ffaac7'];
const lightColors = ['#236e91', '#73479d', '#26714a', '#a45824', '#a04469'];
let dark = false;
try { dark = localStorage.getItem('strategy-theme') === 'dark'; } catch {}
let current = null;
let activeConcept = null;
let presentation = false;
let focus = false;
const canvas = $('#canvas');
let scale = 1;
let toastTimer;
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lesson = n => lectures[n - 1];
const groupColor = g => (dark ? colors : lightColors)[g];

const root={x:-172,y:-72,w:344,h:145,title:'Менежмент'};
const groupCenters=[[-430,-330],[430,-330],[535,70],[-345,325],[-535,65]];
const groupNodes=groups.map((group,g)=>{
  const [x,y]=groupCenters[g];
  return {x:x-115,y:y-29,w:230,h:58,title:group.title,group:g};
});
const lectureNodes=new Map();
const nodes=[root,...groupNodes];
const links=[];
const centerY=node=>node.y+node.h/2;
function connect(a,b,group,kind,axis='x',via=null){
  links.push({a,b,group,kind,axis,via});
}

const leafPitch=76;
function fanStep(depth,index,count){
  const angle=count<2?0:(index*2/(count-1)-1);
  return 278+(depth===0?166:118)*Math.cos(angle*Math.PI/2);
}
function branchReach(children,depth=0){
  if(!children.length)return depth===0?228:depth===1?210:185;
  return Math.max(...children.map((child,i)=>fanStep(depth,i,children.length)+branchReach(child.children,depth+1)));
}
function branchTilt(n){
  const group=lesson(n).group;
  if(group===0||group===1||group===4)return n%2===0?-.11:-.08;
  return n%2===0?.11:.08;
}
function buildLecture(n,edge,top,direction){
  const item=lesson(n);
  const result=[];
  const tilt=branchTilt(n);
  let nextY=top;
  function place(topic,depth,concept,reach){
    const w=depth===0?228:depth===1?210:185;
    const h=depth===0?60:50;
    const start=edge+direction*reach;
    const node={x:direction>0?start:start-w,y:0,w,h,title:topic.title,n,c:concept,depth,group:item.group};
    result.push(node);
    const children=topic.children.map((child,i)=>place(child,depth+1,depth===0?i+1:concept,reach+fanStep(depth,i,topic.children.length)));
    const y=children.length?(children[0].baseline+children.at(-1).baseline)/2:nextY+30;
    if(!children.length)nextY+=leafPitch;
    node.baseline=y;
    node.y=y+reach*tilt-h/2;
    children.forEach(child=>{
      const offset=Math.max(-17,Math.min(17,(centerY(child)-centerY(node))*.16));
      connect([direction>0?node.x+node.w:node.x,centerY(node)+offset],[direction>0?child.x:child.x+child.w,centerY(child)],item.group,'detail');
    });
    return node;
  }
  const head=place({title:item.title,children:item.concepts},0,null,0);
  lectureNodes.set(n,{head,nodes:result});
  nodes.push(...result);
  return head;
}
function leafCount(item){
  return item.children.length?item.children.reduce((sum,child)=>sum+leafCount(child),0):1;
}
function treeHeight(n){
  return leafPitch*leafCount({children:lesson(n).concepts});
}
const lectureSpan=n=>branchReach(lesson(n).concepts)+100;
const rowSpan=items=>items.reduce((sum,n)=>sum+lectureSpan(n),0);
function row(g,items,edge,apron,direction,above=false,lane=apron+(above?32:-32)){
  items.forEach(n=>{
    const top=above?apron-treeHeight(n):apron;
    const head=buildLecture(n,edge,top,direction);
    const group=groupCenters[g];

    const entry=edge-direction*27;
    connect(group,[edge,centerY(head)],g,'lecture','x',[
      [group[0],lane],[entry,lane],[entry,centerY(head)]
    ]);
    edge+=direction*lectureSpan(n);
  });
}
const middleTop=178;
const lowerTop=454;
row(0,groups[0].lectures,-655,-480,-1,true);
row(1,groups[1].lectures,655,-480,1,true);
row(2,groups[2].lectures,855,middleTop,1);
row(4,groups[4].lectures,-655-rowSpan(groups[0].lectures),-310,-1,true);
row(3,groups[3].lectures.slice(0,3),-140,lowerTop,-1);
row(3,groups[3].lectures.slice(3),855+rowSpan(groups[2].lectures),lowerTop,1,false,middleTop-42);
function roundedPath(points){
  const clean=points.filter(([x,y],i)=>i===0||x!==points[i-1][0]||y!==points[i-1][1]);
  const between=(a,b,distance)=>{
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const ratio=Math.min(.45,distance/length);
    return [a[0]+(b[0]-a[0])*ratio,a[1]+(b[1]-a[1])*ratio].join(' ');
  };
  let d='M'+clean[0].join(' ');
  for(let i=1;i<clean.length-1;i++){
    d+=' L'+between(clean[i],clean[i-1],30)+' Q'+clean[i].join(' ')+' '+between(clean[i],clean[i+1],30);
  }
  return d+' L'+clean.at(-1).join(' ');
}


const ports=[[-116,-69],[116,-69],[170,14],[-100,72],[-170,14]];
groupNodes.forEach((node,g)=>{
  const [x,y]=groupCenters[g];
  connect(ports[g],[x,y],g,'main',g===0||g===1||g===3?'y':'x');
});

const minX=Math.min(...nodes.map(node=>node.x))-70;
const minY=Math.min(...nodes.map(node=>node.y))-70;
const width=Math.ceil(Math.max(...nodes.map(node=>node.x+node.w))-minX+70);
const height=Math.ceil(Math.max(...nodes.map(node=>node.y+node.h))-minY+70);
nodes.forEach(node=>{node.x-=minX;node.y-=minY;});
const hierarchy=links.map(({a,b,group,kind,axis,via})=>{
  if(via)return {group,kind,d:roundedPath([a,...via,b].map(([x,y])=>[x-minX,y-minY]))};
  const x=a[0]-minX,y=a[1]-minY,u=b[0]-minX,v=b[1]-minY;
  const dx=(x+u)/2,dy=(y+v)/2;
  const control=axis==='x'?[dx,y,dx,v]:[x,dy,u,dy];
  return {group,kind,d:'M'+x+' '+y+' C'+control.join(' ')+' '+u+' '+v};
});
const groupIsDim=g=>focus&&current&&lesson(current).group!==g;
const box=node=>'left:'+node.x+'px;top:'+node.y+'px;width:'+node.w+'px;height:'+node.h+'px;--c:'+groupColor(node.group);
function renderMap(){
  $('#branches').innerHTML=groups.map((group,g)=>{
    const trees=group.lectures.map(n=>{
      const tree=lectureNodes.get(n);
      return '<div role="group" aria-label="'+escapeHtml(tree.head.title)+'">'+tree.nodes.map(node=>{
        const title=escapeHtml(node.title);
        if(node.depth>1)return '<span class="map-node map-subtopic" style="'+box(node)+'">'+title+'</span>';
        if(node.depth===0)return '<button class="map-node map-lecture" style="'+box(node)+'" data-lecture="'+n+'"><span>'+n+'</span>'+title+'</button>';
        return '<button class="map-node map-concept" data-lecture="'+n+'" data-concept="'+node.c+'" aria-pressed="'+(current===n&&activeConcept===node.c)+'" style="'+box(node)+'">'+title+'</button>';
      }).join('')+'</div>';
    }).join('');
    return '<section class="map-column'+(groupIsDim(g)?' dim':'')+'" aria-labelledby="map-group-'+g+'"><h2 class="map-node map-group" id="map-group-'+g+'" style="'+box(groupNodes[g])+'">'+escapeHtml(group.title)+'</h2>'+trees+'</section>';
  }).join('');
  $('#connections').innerHTML=hierarchy.map(({d,group,kind})=>'<path class="map-branch '+kind+(groupIsDim(group)?' dim':'')+'" stroke="'+groupColor(group)+'" d="'+d+'"/>').join('');
  $('#focusToggle').setAttribute('aria-pressed',focus);
}



function nested(items) {
  return items.length ? '<ul>'+items.map(item=>'<li>'+escapeHtml(item.title)+nested(item.children)+'</li>').join('')+'</ul>' : '';
}
const footer = $('#detailSource');
function renderDetail(scroll = true) {
  if (!current) {
    $('#detailContent').innerHTML='<h2>MGM121</h2><p>Лекц эсвэл ойлголт сонгож тайлбар, жишээг үзээрэй.</p>';
    footer.hidden = true;
    $('#copyTopicLink').hidden = true;
    return;
  }
  const item = lesson(current);
  const buttons = item.concepts.map((concept,i)=>'<button data-lecture="'+current+'" data-concept="'+(i+1)+'" aria-pressed="'+(activeConcept===i+1)+'">'+escapeHtml(concept.title)+'</button>').join('');
  const concept = item.concepts[activeConcept-1];
  const conceptDetail = concept ? '<article class="concept-detail" id="conceptDetail" tabindex="-1"><h3>'+escapeHtml(concept.title)+'</h3><p>'+escapeHtml(concept.definition)+'</p>'+nested(concept.children)+(concept.pages.length?'<p class="course-source-note">Лекцийн '+item.sourceType+' '+concept.pages.join(', ')+'</p>':'')+'</article>' : '';
  $('#detailContent').style.setProperty('--c',groupColor(item.group));
  $('#detailContent').innerHTML='<div class="detail-color"></div><h2>'+escapeHtml(item.title)+'</h2><div class="detail-en">Лекц '+current+' · '+escapeHtml(groups[item.group].title)+'</div><div class="related concept-buttons">'+buttons+'</div>'+conceptDetail
    +'<div class="example"><div class="example-label">Хэрэглээний жишээ</div><p>'+escapeHtml(item.example)+'</p></div>';
  footer.hidden = false;
  footer.innerHTML = 'Эх сурвалж · MGM121, лекц '+current+' · '+item.sourceCount+' '+item.sourceType+(current===4?' <a href="strategy.html">Стратегийн дэлгэрэнгүй зураглал</a>':'');
  $('#copyTopicLink').hidden = false;
  if (scroll) $('.detail-pane').scrollTop = 0;
}
function resetSearch() {
  $('#search').value='';
  $('#searchResults').hidden=true;
  $('#detailContent').hidden=false;
}
function select(n,concept=null) {
  if (!lesson(n)) return;
  current=n;
  activeConcept=lesson(n).concepts[concept-1] ? concept : presentation?1:null;
  if(presentation)syncPresentation();
  resetSearch();
  renderMap();
  renderDetail(!activeConcept);
  $('.detail-pane').classList.add('open');
  if (activeConcept) $('#conceptDetail').focus();
}
document.addEventListener('click', event => {
  const button=event.target.closest('[data-lecture]');
  if (!button) return;
  const n=Number(button.dataset.lecture);
  select(n,Number(button.dataset.concept)||null);
  if (!button.closest('#branches')) revealSelection();
  if (!button.dataset.concept) {
    const panelTitle=$('#detailContent h2');
    panelTitle.tabIndex=-1;
    panelTitle.focus({preventScroll:true});
  }
});
function selectedMapNode() {
  const selector=activeConcept?'[data-concept="'+activeConcept+'"]':'.map-lecture';
  return $('#branches [data-lecture="'+current+'"]'+selector);
}
function revealSelection() {
  const node=selectedMapNode();
  if(!node)return;
  const world=$('#world');
  const tree=lectureNodes.get(current);
  const card=tree.nodes.find(item=>item.depth===1&&item.c===activeConcept)||tree.head;
  const pane=$('.detail-pane');
  const verticalPanel=canvas.clientWidth<761;
  const visibleWidth=canvas.clientWidth-(verticalPanel?0:pane.offsetWidth);
  const visibleHeight=canvas.clientHeight-(verticalPanel?pane.offsetHeight:0);
  canvas.scrollTo(world.offsetLeft+(card.x+card.w/2)*scale-Math.max(100,visibleWidth/2),(card.y+card.h/2)*scale-Math.max(55,visibleHeight/2));
}
function showOverview() {
  current=null;
  activeConcept=null;
  focus=false;
  resetSearch();
  renderMap();
  renderDetail();
  fit();
}
$('#centerNode').onclick=()=>{ showOverview(); $('.detail-pane').classList.remove('open'); };
$('#closeDetail').onclick=()=>{
  $('.detail-pane').classList.remove('open');
  (selectedMapNode()||$('#mobileSearch')).focus({preventScroll:true});
};
$('#focusToggle').onclick=()=>{ focus=!focus; if(focus&&!current)select(1); else renderMap(); };
function theme() {
  document.body.classList.toggle('light',!dark);
  $('#theme').textContent=dark?'Цайвар':'Бараан';
  renderMap();
  renderDetail(false);
}
$('#theme').onclick=()=>{ dark=!dark; theme(); try {localStorage.setItem('strategy-theme',dark?'dark':'light');} catch {} };

function transform() {
  const world=$('#world');
  const scaledWidth=width*scale;
  const sizer=$('#mapSizer');
  sizer.style.width=Math.max(canvas.clientWidth,scaledWidth)+'px';
  sizer.style.height=Math.ceil(height*scale)+'px';
  world.style.left=Math.max(0,(canvas.clientWidth-scaledWidth)/2)+'px';
  world.style.transform='scale('+scale+')';
  $('#zoomValue').textContent=Math.round(scale*100)+'%';
}
function fit() {
  if(!canvas.clientWidth)return;
  scale=Math.min(1,Math.max(.66,canvas.clientWidth/1420));
  transform();
  canvas.scrollTo((root.x+root.w/2)*scale+$('#world').offsetLeft-canvas.clientWidth/2,(root.y+root.h/2-15)*scale-canvas.clientHeight/2);
}
function zoom(factor,x=canvas.clientWidth/2,y=canvas.clientHeight/2) {
  const world=$('#world');
  const anchorX=(canvas.scrollLeft+x-world.offsetLeft)/scale;
  const anchorY=(canvas.scrollTop+y)/scale;
  scale=Math.min(2.2,Math.max(Math.min(.55,overviewScale()),scale*factor));
  transform();
  canvas.scrollTo(anchorX*scale+world.offsetLeft-x,anchorY*scale-y);
}
$('#zoomIn').onclick=()=>zoom(1.2);
$('#zoomOut').onclick=()=>zoom(1/1.2);
function overviewScale() {
  return Math.max(.03,Math.min(1,(canvas.clientWidth-14)/width,(canvas.clientHeight-14)/height));
}
function fitWholeMap() {
  scale=overviewScale();
  transform();
  canvas.scrollTo(0,0);
}
$('#fit').onclick=fitWholeMap;
canvas.addEventListener('wheel',event=>{
  if(!event.ctrlKey&&!event.metaKey)return;
  event.preventDefault();
  const rect=canvas.getBoundingClientRect();
  zoom(Math.exp(-event.deltaY*.002),event.clientX-rect.left,event.clientY-rect.top);
},{passive:false});
let drag=null;
let dragged=false;
canvas.addEventListener('pointerdown',event=>{
  if(event.pointerType!=='mouse'||event.button!==0)return;
  dragged=false;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:canvas.scrollLeft,top:canvas.scrollTop};
});
window.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
  if(!dragged){
    if(Math.hypot(dx,dy)<5)return;
    dragged=true;
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('dragging');
  }
  canvas.scrollTo(drag.left-dx,drag.top-dy);
});
['pointerup','pointercancel','lostpointercapture'].forEach(type=>window.addEventListener(type,()=>{
  drag=null;
  canvas.classList.remove('dragging');
}));
canvas.addEventListener('click',event=>{
  if(!dragged||event.detail===0)return;
  event.preventDefault();
  event.stopImmediatePropagation();
  dragged=false;
},true);
canvas.addEventListener('copy',event=>event.preventDefault());
canvas.addEventListener('dragstart',event=>event.preventDefault());
canvas.addEventListener('keydown',event=>{
  if(event.target!==canvas)return;
  if(event.key==='+')zoom(1.2);
  else if(event.key==='-')zoom(1/1.2);
  else if(event.key==='0')fitWholeMap();
  else return;
  event.preventDefault();
});
new ResizeObserver(transform).observe(canvas);

const normalize = value=>value.toLocaleLowerCase('mn').normalize('NFKC');
function treeText(nodes) { return nodes.map(node=>node.title+' '+treeText(node.children)).join(' '); }
$('#search').oninput=()=>{
  const query=normalize($('#search').value.trim());
  const matches=lectures.flatMap(item=>[
    ...(normalize(item.title).includes(query)?[{n:item.number,title:item.title}]:[]),
    ...item.concepts.flatMap((c,i)=>normalize(c.title+' '+c.definition+' '+treeText(c.children)).includes(query)?[{n:item.number,c:i+1,title:c.title,lesson:item.title}]:[])
  ]);
  $('#searchResults').hidden=!query;
  $('#detailContent').hidden=Boolean(query);
  $('#searchResults').innerHTML=query?(matches.length?matches.map(({n,c,title,lesson:parent})=>'<button data-lecture="'+n+'"'+(c?' data-concept="'+c+'"':'')+'>'+escapeHtml(title)+(parent?'<small>'+escapeHtml(parent)+'</small>':'')+'</button>').join(''):'<p>Тохирох сэдэв олдсонгүй.</p>'):'';
};
function toast(message) {
  $('#toast').textContent=message;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000);
}
$('#copyTopicLink').onclick=async()=>{
  const url=new URL('./',location.href);
  url.searchParams.set('lecture',current);
  if(activeConcept) url.searchParams.set('concept',activeConcept);
  try { await navigator.clipboard.writeText(url.href); toast('Сэдвийн холбоос хуулагдлаа.'); }
  catch { window.prompt('Сэдвийн холбоосыг хуулна уу.',url.href); }
};
const presentationSteps=lectures.flatMap(item=>item.concepts.map((concept,i)=>({
  lecture:item.number,concept:i+1,count:item.concepts.length
})));
let presentationStep=-1;

function syncPresentation(){
  presentationStep=presentationSteps.findIndex(step=>step.lecture===current&&step.concept===activeConcept);
  const step=presentationSteps[presentationStep];
  if(!step)return;
  $('#stepLabel').textContent='Лекц '+step.lecture+' · Ойлголт '+step.concept+' / '+step.count;
  $('#prev').disabled=presentationStep===0;
  $('#next').disabled=presentationStep===presentationSteps.length-1;
}
function present(index){
  const step=presentationSteps[index];
  if(!step)return;
  presentation=true;
  document.body.classList.add('presenting');
  focus=true;
  $('#presentation').hidden=false;
  select(step.lecture,step.concept);
  if(scale<.95){scale=.95;transform();}
  revealSelection();
}
function endPresentation(){
  presentation=false;
  presentationStep=-1;
  document.body.classList.remove('presenting');
  focus=false;
  $('#presentation').hidden=true;
  renderMap();
}
$('#present').onclick=()=>present(Math.max(0,presentationSteps.findIndex(step=>step.lecture===current&&step.concept===(activeConcept||1))));
$('#prev').onclick=()=>present(presentationStep-1);
$('#next').onclick=()=>present(presentationStep+1);
$('#endPresentation').onclick=endPresentation;
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){if(presentation)endPresentation();$('.detail-pane').classList.remove('open');}
  if(event.target.matches('input,textarea'))return;
  if(event.key==='/'){event.preventDefault();$('.detail-pane').classList.add('open');$('#search').focus();}
  if(presentation&&event.key==='ArrowLeft'){event.preventDefault();present(presentationStep-1);}
  if(presentation&&event.key==='ArrowRight'){event.preventDefault();present(presentationStep+1);}
});
$('#exportButton').onclick=()=>{ const menu=$('#exportMenu'); menu.hidden=!menu.hidden; $('#exportButton').setAttribute('aria-expanded',!menu.hidden); };
$('#print').onclick=()=>{
  $('#exportButton').click();
  $('#printContent').innerHTML='<h1>MGM121 — Менежментийн нэгдсэн оюуны зураглал</h1>'+lectures.map(item=>'<h2>'+item.number+'. '+escapeHtml(item.title)+'</h2>'+item.concepts.map(c=>'<article><h3>'+escapeHtml(c.title)+'</h3><p>'+escapeHtml(c.definition)+'</p>'+nested(c.children)+'</article>').join('')+'<p>'+escapeHtml(item.example)+'</p>').join('');
  window.print();
};
$('#png').onclick=()=>{
  $('#exportButton').click();
  const image=document.createElement('canvas');
  const ratio=Math.min(2,7200/Math.max(width,height));
  image.width=Math.ceil(width*ratio);
  image.height=Math.ceil(height*ratio);
  const ctx=image.getContext('2d');
  ctx.scale(ratio,ratio);
  ctx.fillStyle=dark?'#080b12':'#f1f4fa';
  ctx.fillRect(0,0,width,height);
  ctx.lineCap='round';
  hierarchy.forEach(({d,group,kind})=>{
    ctx.strokeStyle=groupColor(group);
    ctx.lineWidth=kind==='main'?13:kind==='lecture'?4:2;
    ctx.stroke(new Path2D(d));
  });
  const ink=dark?'#eef2fa':'#16223a';
  const paper=dark?'#10151f':'#fff';
  function panel(node,stroke,radius){
    ctx.beginPath();
    ctx.roundRect(node.x,node.y,node.w,node.h,radius);
    ctx.fillStyle=paper;
    ctx.fill();
    ctx.strokeStyle=stroke;
    ctx.lineWidth=2;
    ctx.stroke();
  }
  function textLines(title,max){
    const lines=[];
    for(const word of title.split(' ')){
      const last=lines.at(-1);
      if(!last||ctx.measureText(last+' '+word).width>max)lines.push(word);
      else lines[lines.length-1]+=' '+word;
    }
    return lines;
  }
  function label(title,x,y,max,gap){
    const lines=textLines(title,max);
    lines.forEach((line,i)=>ctx.fillText(line,x,y+(i-(lines.length-1)/2)*gap,max));
  }
  ctx.textBaseline='middle';
  ctx.textAlign='center';
  panel(root,dark?'#a6b5ff':'#434fc5',42);
  ctx.fillStyle=ink;
  ctx.font='bold 43px Segoe UI';
  ctx.fillText(root.title,root.x+root.w/2,root.y+61,root.w-20);
  ctx.font='19px Segoe UI';
  ctx.fillText('MGM121 · 14 лекц',root.x+root.w/2,root.y+102);
  groupNodes.forEach(node=>{
    const color=groupColor(node.group);
    panel(node,color,20);
    ctx.fillStyle=color;
    ctx.font='bold 19px Segoe UI';
    label(node.title,node.x+node.w/2,node.y+node.h/2,node.w-24,21);
  });
  lectureNodes.forEach(({nodes:items})=>{
    items.forEach(node=>{
      const color=groupColor(node.group);
      panel(node,color,node.depth===0?15:10);
      ctx.fillStyle=ink;
      ctx.font=(node.depth===0?'bold 17px':node.depth===1?'600 16px':'14px')+' Segoe UI';
      const title=node.depth===0?node.n+'. '+node.title:node.title;
      label(title,node.x+node.w/2,node.y+node.h/2,node.w-18,17);
    });
  });
  image.toBlob(blob=>{
    if(!blob){toast('Зураг үүсгэж чадсангүй.');return;}
    const url=URL.createObjectURL(blob);
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download='MGM121-mindmap.png';
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  });
};
const params=new URL(location.href).searchParams;
const legacy=params.get('topic');
if(legacy&&course.legacy.includes(legacy)){
  const target=new URL('strategy.html',location.href);target.searchParams.set('topic',legacy);location.replace(target);
}
Object.assign($('#centerNode').style,{left:root.x+'px',top:root.y+'px'});
$('#world').style.setProperty('--map-width',width+'px');
$('#world').style.setProperty('--map-height',height+'px');
$('#connections').setAttribute('viewBox','0 0 '+width+' '+height);
theme();
fit();
if(lesson(Number(params.get('lecture')))) {
  select(Number(params.get('lecture')),Number(params.get('concept'))||null);
  revealSelection();
}
$('#mobileSearch').onclick=()=>{$('.detail-pane').classList.add('open');$('#search').focus();};
