const $=s=>document.querySelector(s), storage={get(k,d){try{return localStorage.getItem(k)??d}catch{return d}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};let data,mode=storage.get('mode','both'),font=Number(storage.get('font',18)),catalog=[],key='';
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function paragraphs(t){return t.split(/\n\s*\n/).map(p=>'<p>'+esc(p)+'</p>').join('')}
function table(rows,head){return '<div class="table-wrap"><table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function setMode(m){
 document.querySelectorAll('#browse button[data-id]').forEach(button=>{
   const item=catalog.find(x=>x.id===button.dataset.id);
   button.lang=m==='en'?'en':'zh-Hant';
   button.textContent=m==='en'?item.englishTitle:item.title;
   if(m==='both'){
     const english=document.createElement('small');
     english.lang='en';
     english.textContent=item.englishTitle;
     button.append(english);
   }
 });
 document.querySelectorAll('#browse summary[data-title]').forEach(heading=>{
   const title=heading.dataset.title;
   const [en,zh]=title.split(' / ');
   heading.textContent=m==='zh'?(zh||title):m==='en'?en:title;
 });
 mode=m;storage.set('mode',m);$('#content').className='mode-'+m;window.dispatchEvent(new Event('readingmode'));document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m))}
function setFont(n){font=Math.max(14,Math.min(28,n));document.documentElement.style.setProperty('--read',font+'px');storage.set('font',font);$('#size').value=font+' px';$('#minus').disabled=font<=14;$('#plus').disabled=font>=28}
function setTheme(t){document.body.classList.toggle('dark',t==='dark');storage.set('theme',t);$('#theme').setAttribute('aria-checked',t==='dark');$('#theme span').textContent=t==='dark'?'開啟':'關閉'}
function inline(text){return esc(text).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')}
function figure(i,caption){return '<figure><img loading="lazy" src="'+esc(i.src)+'" alt="'+esc(i.caption)+'"><figcaption>'+esc(caption||i.caption)+(i.placeholder?'（待補原圖）'+(i.suggestedFilename?'<br><span class="suggested-file">建議檔名：<code>'+esc(i.suggestedFilename)+'</code></span>':''):'')+'</figcaption></figure>'}
function flowDiagram(b){return '<div class="fidelity-card"><h3>'+esc(b.title)+'</h3>'+b.rows.map((r,j)=>'<div class="diagram-row">'+r.map(n=>'<div class="diagram-node tone-'+esc(n.tone||'neutral')+'"><strong>'+esc(n.title)+'</strong>'+(n.detail?'<div class="diagram-detail">'+esc(n.detail)+'</div>':'')+'</div>').join('')+'</div>'+(j<b.rows.length-1?'<div class="diagram-connector '+(r.length>1?'merge':b.rows[j+1].length>1?'split':'')+'" aria-hidden="true"><svg viewBox="0 0 320 42" preserveAspectRatio="none"><path d="'+(r.length>1?'M80 0 V14 H160 V34 M240 0 V14 H160':b.rows[j+1].length>1?'M160 0 V14 H80 V34 M160 14 H240 V34':'M160 0 V34')+'" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="'+(b.rows[j+1].length>1?'M74 28 L80 35 L86 28 M234 28 L240 35 L246 28':'M154 28 L160 35 L166 28')+'" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></div>':'')).join('')+(b.caption?'<p class="block-caption">'+esc(b.caption)+'</p>':'')+'</div>'}
function block(b,s){if(s.enBlocks)return renderBlock(b,s).replace(/\[([^\]<>]+)\]\((https?:\/\/[^\s<>"()]+)\)/g,'<a href="$2" rel="noopener noreferrer">$1</a>');return (b.editorial?'<div class="editorial-label">輔助研讀資料 · 非原講道正文</div><div class="editorial-body">':'')+renderBlock(b,s)+(b.editorial?'</div>':'')}
function renderBlock(b,s){switch(b.type){case 'paragraph':return '<p>'+inline(b.text).replace(/\n\n/g,'</p><p>')+'</p>';case 'quote':return '<blockquote>'+inline(b.text).replace(/\n\n/g,'</blockquote><blockquote>')+'</blockquote>';case 'list':return (b.ordered?'<ol>':'<ul>')+b.items.map(x=>'<li>'+inline(x)+'</li>').join('')+(b.ordered?'</ol>':'</ul>');case 'table':return '<div class="fidelity-card"><h3>'+esc(b.title)+'</h3>'+table(b.rows,b.head)+(b.caption?'<p>'+esc(b.caption)+'</p>':'')+'</div>';case 'diagram':return flowDiagram(b);case 'gallery':return '<div class="gallery '+(b.layout==='carousel'?'gallery-scroll':'')+'">'+b.imageIndices.map((i,j)=>figure(s.images[i],b.captions?.[j])).join('')+'</div>';case 'divider':return '<hr>';default:return ''}}
function render(){
 window.dispatchEvent(new Event('sermonchange'));
 $('#title').textContent=data.title;$('#subtitle').textContent=data.subtitle+(data.translationPolicy?' · '+data.translationPolicy:'');$('#englishTitle').textContent=data.englishTitle;$('#speaker').textContent=data.speaker+' · '+data.source+' · '+data.sections.length+' 章';
 $('#toc').innerHTML=data.sections.map(link).join('')+'<a href="#appendix">附錄與下載</a>';
 $('#toc').hidden=false;
 $('#scrollList').scrollTop=0;
 $('#current').textContent=data.title;
 const groups=new Map([
   ['Romans / 羅馬書',[]],
   ['About apostle Paul / 關於使徒保羅',[]]
 ]);
 for(const item of catalog){
   const name=item.id.startsWith('romans-')?'Romans / 羅馬書':item.id==='paul-two-diasporas'?'About apostle Paul / 關於使徒保羅':'Other sermons / 其他講道';
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(item);
 }
 const order=x=>x.id==='romans-101'?1:Number(x.id.split('-')[1])||0;
 $('#browse').innerHTML=[...groups].filter(([,items])=>items.length).map(([name,items])=>{
   if(name.startsWith('Romans'))items.sort((a,b)=>order(a)-order(b));
   const lessons=items.map(x=>'<button data-id="'+esc(x.id)+'" aria-current="'+(x.id===data.id)+'"></button>').join('');
   return '<details><summary data-title="'+esc(name)+'">'+esc(name)+'</summary>'+lessons+'</details>';
 }).join('');
 $('#content').innerHTML=data.sections.map(s=>'<section id="s'+s.id+'"><h2>'+esc(s.heading||s.id+'. '+s.title)+(s.timestamp?' <span class="timestamp">（'+esc(s.timestamp)+'）</span>':'')+'<small>'+esc(s.englishTitle)+'</small></h2><div class="parallel"><div class="zh"><div class="lang-label">繁體中文</div>'+(s.blocks?s.blocks.map(b=>block(b,s)).join(''):paragraphs(s.zh))+(s.translatorNotes?.length?'<aside class="translator-note"><h3>譯者補註（非原講道正文）</h3>'+s.translatorNotes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</aside>':'')+'</div><div class="en" lang="en"><div class="lang-label">ENGLISH TRANSCRIPT</div>'+(s.enBlocks?s.enBlocks.map(b=>block(b,s)).join(''):paragraphs(s.en))+'</div></div>'+(!s.blocks?((s.note?'<div class="note">'+esc(s.note)+'</div>':'')+(s.diagram?'<img class="diagram" src="'+esc(s.diagram)+'" alt="'+esc(s.title)+'">':'')+(s.images?.length?'<div class="gallery">'+s.images.map(i=>figure(i)).join('')+'</div>':'')):'')+'</section>').join('')+'<section id="appendix">'+appendix()+'<p><a href="source/'+esc(data.sourcePrefix||'')+'english-transcript.txt" download>下載英文原稿（無時間碼）</a> · <a href="source/'+esc(data.sourcePrefix||'')+'original-transcript.txt" download>原始來源逐字稿</a></p></section>';
 setMode(mode);$('#search').value='';$('#results').textContent='';
}
async function loadSermon(id,restore=true){const item=catalog.find(s=>s.id===id)||catalog[0]; const r=await fetch(item.file);if(!r.ok)throw Error('無法載入講道');// Save the initial response before a worker controls this page.
const firstCopy = window.caches && !navigator.serviceWorker?.controller ? r.clone() : null;
data=await r.json();
if(firstCopy) caches.open('opened-sermons-v1').then(cache=>cache.put(item.file,firstCopy)).catch(console.warn);
key='progress:'+data.id;storage.set('sermon',data.id);render();const url=new URL(location.href);url.searchParams.set('sermon',data.id);if(!restore)url.hash='';history.replaceState(null,'',url);if(restore){const saved=Number(storage.get(key,0));requestAnimationFrame(()=>window.scrollTo(0,saved))}else window.scrollTo(0,0)}
function progress(){if(!data)return;storage.set(key,scrollY);let active='s'+data.sections[0].id;document.querySelectorAll('article section').forEach(s=>{if(s.getBoundingClientRect().top<150)active=s.id});const a=$('#toc a[href="#'+active+'"]');
 if(a&&!a.classList.contains('active')){
   $('#toc .active')?.classList.remove('active');
   a.classList.add('active');
   reveal();
 }}
$('#search').addEventListener('input',()=>{if(!data)return;const q=$('#search').value.trim().toLocaleLowerCase();$('#toc').hidden=!!q;$('#scrollList').scrollTop=0;$('#results').innerHTML=!q?'':data.sections.filter(s=>(s.title+' '+s.englishTitle+' '+s.en+' '+s.zh+' '+JSON.stringify(s.blocks||[])).toLocaleLowerCase().includes(q)).map(link).join('')||'沒有符合的章節';});

function link(s){return '<a href="#s'+s.id+'"><b>'+esc(String(s.id).padStart(2,'0'))+'</b>'+esc(s.title)+'</a>'}
function reveal(){
 const list=$('#scrollList'), a=$('#toc .active');
 if(!a||!a.offsetHeight)return;
 const y=a.getBoundingClientRect().top-list.getBoundingClientRect().top;
 if(y<0||y+a.offsetHeight>list.clientHeight) list.scrollTop+=y-list.clientHeight/3;
}
function drawer(open){
 $('#sidebar').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
 if(open)reveal();
}
$('#menu').onclick=()=>drawer(!$('#sidebar').classList.contains('open'));
$('#shade').onclick=()=>drawer(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
$('#sidebar').onclick=e=>{if(e.target.closest('a'))drawer(false)};
function browse(show){
 $('#browse').hidden=!show;
 $('#outline').hidden=show;
 $('#library').setAttribute('aria-pressed',show);
 $('#chapters').setAttribute('aria-pressed',!show);
 if(!show)reveal();
}
$('#library').onclick=()=>browse(true);
$('#chapters').onclick=()=>browse(false);
$('#browse').onclick=async e=>{
 const btn=e.target.closest('[data-id]');
 if(!btn)return;
 if(btn.dataset.id!==data?.id){
   try { await loadSermon(btn.dataset.id,false); }
   catch { alert('無法載入這篇講道，請連線後再試。 / Connect to the internet to open this sermon.'); return; }
 }
 browse(false);drawer(false);progress();
};
$('#settingsOpen').onclick=()=>{
 drawer(false);
 const anchor=[...document.querySelectorAll('article section')].find(s=>s.getBoundingClientRect().bottom>100);
 const rect=anchor?.getBoundingClientRect();
 const fraction=rect?(100-rect.top)/rect.height:0;
 $('#settings').showModal();
 $('#settings').onclose=()=>{
   if(anchor&&fraction>0)window.scrollBy({top:anchor.getBoundingClientRect().top+fraction*anchor.offsetHeight-100,behavior:'instant'});
   progress();
 };
};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));$('#minus').onclick=()=>setFont(font-1);$('#plus').onclick=()=>setFont(font+1);$('#theme').onclick=()=>setTheme(document.body.classList.contains('dark')?'light':'dark');setFont(font);setTheme(storage.get('theme','light'));window.addEventListener('scroll',progress,{passive:true});let promptEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('#install').hidden=false});$('#install').onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;$('#install').hidden=true}};window.addEventListener('appinstalled',()=>$('#install').hidden=true);
fetch('data/catalog.json').then(r=>r.json()).then(c=>{catalog=c;return loadSermon(new URLSearchParams(location.search).get('sermon')||storage.get('sermon',c[0].id))}).then(()=>{progress();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn)}).catch(e=>$('#content').textContent=e.message);

function appendix(){
 const parts=[];
 if(data.glossary?.length)parts.push('<h2>附錄：講道中的重要神學詞彙</h2>',table(data.glossary,['英文','原文或縮寫','繁體中文']));
 const list=items=>'<ul>'+items.map(t=>'<li>'+inline(t)+'</li>').join('')+'</ul>';
 if(data.editorNote||data.editorNoteItems||data.translatorNotes?.length){
   parts.push('<h2>譯者補註（非原講道正文）</h2>');
   if(data.editorNote)parts.push('<p>'+esc(data.editorNote)+'</p>');
   if(data.editorNoteItems)parts.push('<p>講道中有幾項論點值得進一步查考，不宜直接視為已經確立的歷史事實：</p>',list(data.editorNoteItems),'<p>'+esc(data.editorNoteEnd)+'</p>');
   if(data.translatorNotes?.length)parts.push(list(data.translatorNotes));
 }
 if(data.notes)parts.push('<aside class="translator-note"><h3>聽寫疑點與處理</h3>',list(data.notes),'<p>'+esc(data.footer)+'</p></aside>');
 parts.push('<h2>下載 · Downloads</h2>');
 const file=data.translationFile||(data.id==='romans-101'?'source/romans-101/Romans-101-zh-Hant.md':'');
 if(data.id==='what-is-torah')parts.push('<p><a href="source/what-is-torah/what-is-torah-zh-Hant.md" download>繁體中文 Markdown</a> · <a href="source/what-is-torah/what-is-torah-en.md" download>English Markdown</a> · <a href="source/what-is-torah/translation-notes.md">Q20 校訂說明 · Corrections</a></p>');
 else if(file)parts.push('<p><a href="'+esc(file)+'" download>下載中英對照全文</a></p>');
 return parts.join('');
}
