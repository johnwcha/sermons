/* Native speech playback. Keep a single utterance in flight so cancellation
   and resuming work even on engines without reliable pause support. */
(()=>{
 const synth=window.speechSynthesis, supported=!!(synth&&window.SpeechSynthesisUtterance);
 const player=$('#player'), prefs=$('#speechPrefs'), settings=$('#settings');
 const checks=['follow','markText','advance','remember'];
 let queue=[], pos=0, playing=false, generation=0, current=null, timer, marked, saved=-1;
 let voices=[], plan='', lastMode='', previewing=false;
 let screenLock=null, lockRequest=0;
 async function syncScreenLock(){
   const request=++lockRequest;
   if(!playing||document.visibilityState!=='visible'){
     const lock=screenLock;
     screenLock=null;
     if(lock)await lock.release().catch(()=>{});
     return;
   }
   if(!navigator.wakeLock||screenLock)return;
   try{
     const lock=await navigator.wakeLock.request('screen');
     // Playback may have stopped while Android was granting the request.
     if(request!==lockRequest){await lock.release();return}
     screenLock=lock;
     lock.addEventListener('release',()=>{
       if(screenLock===lock)screenLock=null;
     },{once:true});
   }catch{
     // Battery saver can deny the lock. Speech should still work.
   }
 }
 function setPlaying(active){
   if(playing===active)return;
   playing=active;
   syncScreenLock();
 }
 document.addEventListener('visibilitychange',syncScreenLock);
 const txt=(zh,en)=>mode==='en'?en:zh;
 const order=()=>mode==='both'?$('#order').value:mode;
 const bookmark=()=>'listen:'+data.id+':'+plan;
 const unavailable=()=>txt('此瀏覽器不支援朗讀，請使用 Safari 或 Chrome。','Speech unavailable. Try Safari or Chrome.');
 const message=()=>txt('無法朗讀，請檢查裝置語音或更換語音。','Unable to speak. Check device voices or choose another voice.');
 function populate(){
   if(!supported)return;
   voices=synth.getVoices();
   for(const lang of ['en','zh']){
     const menu=$('#voice-'+lang), value=storage.get(menu.id,'');
     menu.replaceChildren(new Option(lang==='zh'?'自動 · 中文 (台灣)':'Automatic · English (US)',''));
     for(const v of voices.filter(v=>(lang==='zh'?/^(zh|cmn|yue)\b/i:/^en\b/i).test(v.lang))){
       menu.add(new Option(v.name+' · '+v.lang,v.voiceURI));
     }
     if([...menu.options].some(o=>o.value===value))menu.value=value;
   }
 }
 function cancel(){
   generation++;
   clearTimeout(timer);
   if(current){
     current.onend=current.onerror=current.onstart=null;
     current=null;
     synth.cancel();
   }
   previewing=false;
 }
 function say(text,lang,done,fail){
   const token=++generation;
   const error=()=>{if(token===generation){cancel();fail()}};
   try{
     const u=current=new SpeechSynthesisUtterance(text);
     const uri=$('#voice-'+lang).value;
     const voice=voices.find(v=>uri&&v.voiceURI===uri);
     if(voice)u.voice=voice;
     u.lang=voice?.lang||(lang==='zh'?'zh-TW':'en-US');
     u.rate=Number($('#rate').value);
     timer=setTimeout(error,15000);
     u.onstart=()=>{if(token===generation)clearTimeout(timer)};
     u.onerror=error;
     u.onend=()=>{
       if(token!==generation)return;
       clearTimeout(timer);current=null;done();
     };
     synth.speak(u);
   }catch{error()}
 }
 function sentences(text,lang){
   const clean=text.replace(/^[\s>–—-]+/,'').trim();
   if(!clean)return [];
   const parts=typeof Intl.Segmenter==='function'
     ?Array.from(new Intl.Segmenter(lang,{granularity:'sentence'}).segment(clean),p=>p.segment)
     :clean.split(/(?<=[。！？!?])|(?<=\.)\s+/);
   const result=[];
   for(let part of parts){
     while(part.length>180){
       let cut=part.slice(0,180).search(/[，、；,;\s][^，、；,;\s]*$/)+1;
       if(cut<60)cut=170;
       result.push(part.slice(0,cut));part=part.slice(cut);
     }
     if(part.trim())result.push(part.trim());
   }
   return result;
 }
 function build(){
   plan=order();queue=[];
   data.sections.forEach((s,chapter)=>{
     const section=document.getElementById('s'+s.id);
     for(const lang of plan.split(',')){
       const body=section.querySelector('.parallel .'+lang);
       for(const node of body.querySelectorAll(':scope > p,:scope > blockquote,:scope > ul > li,:scope > ol > li')){
         let offset=0;
         for(const text of sentences(node.textContent,lang)){
           const index=node.textContent.indexOf(text,offset);
           queue.push({text,lang,chapter,node,index});
           offset=index+text.length;
         }
       }
     }
   });
   saved=$('#remember').checked?Number(storage.get(bookmark(),-1)):-1;
   if(!queue[saved])saved=-1;
 }
 // Map a sentence back to its paragraph without altering inline formatting.
 function followSentence(item){
   if(!$('#follow').checked)return;
   const {node,index}=item;
   const box=node.getBoundingClientRect();
   const bottom=player.getBoundingClientRect().top-14;
   if(box.height<bottom-100||index<0||!document.createRange().getBoundingClientRect){
     if(box.top<75||box.bottom>bottom)node.scrollIntoView({block:'start',behavior:'instant'});
     return;
   }
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
   let offset=index;
   while(walker.nextNode()){
     const part=walker.currentNode;
     if(offset>=part.length){offset-=part.length;continue}
     const range=document.createRange();
     range.setStart(part,offset);range.setEnd(part,offset+1);
     const line=range.getBoundingClientRect();
     if(line.top<75||line.bottom>bottom-60)window.scrollBy({top:line.top-105,behavior:'instant'});
     break;
   }
 }
 function highlight(scroll){
   const node=queue[pos]?.node;
   marked?.classList.remove('speaking');marked=null;
   if(!node||player.hidden)return;
   if($('#markText').checked){marked=node;node.classList.add('speaking')}
   if(scroll)followSentence(queue[pos]);
 }
 function label(item){
   return txt('第 '+(item.chapter+1)+' 章','Chapter '+(item.chapter+1))+' / '+data.sections.length+' · '+(item.lang==='zh'?'中文':'English');
 }
 function show(note=''){
   const item=queue[pos];
   $('#transport').hidden=!item;
   $('#track').textContent=note||(item?label(item):unavailable());
   $('#toggle').textContent=playing?txt('暫停','Pause'):txt('播放','Play');
   $('#previous').disabled=!item||item.chapter===0;
   $('#next').disabled=!item||item.chapter===data.sections.length-1;
   $('#resumeAt').hidden=saved<0||saved===pos||!item;
   if(!$('#resumeAt').hidden)$('#resumeAt').textContent=txt('繼續上次朗讀 · ','Resume · ')+label(queue[saved]);
 }
 function pause(note=''){
   setPlaying(false);cancel();show(note);
 }
 function close(){
   setPlaying(false);cancel();player.hidden=true;highlight(false);
   queue=[];saved=-1;pos=0;
 }
 function speak(){
   const item=queue[pos];
   if(!item)return;
   setPlaying(true);
   if($('#remember').checked&&saved<0)storage.set(bookmark(),pos);
   if(marked!==item.node)highlight(false);
   followSentence(item);
   show();
   say(item.text,item.lang,()=>{
     if(!playing)return;
     const next=queue[pos+1];
     if(!next){
       storage.set(bookmark(),-1);saved=-1;pos=0;setPlaying(false);
       marked?.classList.remove('speaking');marked=null;
       show(txt('朗讀完畢','Finished'));return;
     }
     pos++;
     if(next.chapter!==item.chapter&&!$('#advance').checked){
       pause(txt('下一章 · ','Next · ')+label(next));highlight(false);return;
     }
     speak();
   },()=>pause(message()));
 }
 function start(index){
   if(!queue[index])return;
   cancel();pos=index;saved=-1;speak();
 }
 function chapterAtScreen(){
   const sections=data.sections.map(s=>document.getElementById('s'+s.id));
   const index=sections.findIndex(s=>s.getBoundingClientRect().bottom>110);
   return index<0?sections.length-1:index;
 }
 function jump(chapter){start(queue.findIndex(i=>i.chapter===chapter))}
 $('#listen').onclick=()=>{
   drawer(false);
   if(!player.hidden){close();return}
   const chapter=chapterAtScreen();
   player.hidden=false;
   if(!supported){show(unavailable());return}
   build();
   pos=queue.findIndex(i=>i.chapter===chapter);
   if(pos<0){show(message());return}
   if(saved>=0&&saved!==pos){show();return}
   start(pos);
 };
 $('#toggle').onclick=()=>playing?pause():start(pos);
 $('#previous').onclick=()=>jump(queue[pos].chapter-1);
 $('#next').onclick=()=>jump(queue[pos].chapter+1);
 $('#resumeAt').onclick=()=>start(saved);
 $('#dismiss').onclick=close;
 $('#toc').addEventListener('click',e=>{if(e.target.closest('a'))close()});
 $('#results').addEventListener('click',e=>{if(e.target.closest('a'))close()});
 window.addEventListener('sermonchange',close);
 window.addEventListener('pagehide',close);
 function syncMode(){
   $('#orderRow').hidden=mode!=='both';
   $('#listen').disabled=!data;
   $('#listen').textContent=txt('▷ 朗讀','▷ Listen');
   if(lastMode!==mode){close();lastMode=mode}
 }
 window.addEventListener('readingmode',syncMode);
 $('#settingsOpen').addEventListener('click',()=>{
   if(playing)pause();
   populate();$('#voiceNote').textContent=supported?'':unavailable();
 });
 settings.addEventListener('close',()=>{
   if(previewing)cancel();
   if(!player.hidden)highlight(false);
 });
 function rate(value){
   $('#rate').value=value;
   $('#speed').textContent=$('#rateLabel').textContent=Number($('#rate').value).toFixed(1)+'×';
   storage.set('speechRate',$('#rate').value);
 }
 rate(storage.get('speechRate',1));
 $('#rate').oninput=e=>rate(e.target.value);
 $('#speed').onclick=()=>{
   rate([0.5,0.8,1,1.2,1.5,1.8,2].find(n=>n>Number($('#rate').value))||0.5);
   if(playing)start(pos);
 };
 for(const id of checks){
   const control=$('#'+id);
   control.checked=storage.get('speech:'+id,'true')==='true';
   control.onchange=()=>{
     storage.set('speech:'+id,control.checked);
     if(id==='remember'&&!control.checked){
       saved=-1;
       try{Object.keys(localStorage).filter(k=>k.startsWith('listen:')).forEach(k=>localStorage.removeItem(k))}catch{}
       if(!player.hidden)show();
     }
   };
 }
 $('#order').value=storage.get('speechOrder','zh,en');
 prefs.addEventListener('change',e=>{
   if(previewing)cancel();
   if(e.target.id==='order'){storage.set('speechOrder',order());close()}
   if(e.target.id.startsWith('voice-'))storage.set(e.target.id,e.target.value);
 });
 $('#previewVoice').onclick=()=>{
   if(!supported){$('#voiceNote').textContent=unavailable();return}
   if(previewing){cancel();$('#voiceNote').textContent='';return}
   const languages=order().split(',');
   function preview(){
     const lang=languages.shift();
     previewing=!!lang;
     $('#voiceNote').textContent=lang?txt('試聽中…','Playing preview…'):'';
     if(lang)say(lang==='zh'?'起初，神創造天地。':'In the beginning God created the heavens and the earth.',lang,preview,()=>$('#voiceNote').textContent=message());
   }
   preview();
 };
 if(supported){populate();synth.addEventListener?.('voiceschanged',populate)}
 syncMode();
})();
