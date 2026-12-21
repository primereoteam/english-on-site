'use strict';
const root=document.querySelector('#app');
const defaultState={done:{}, queue:{}, notes:{}, study:{}, testResults:{}, cadence:3, testTime:'20:30', sound:true, reminder:{am:'07:00',pm:'14:00',eve:'20:30'}};
const key='english-on-site-v1';
let profileKey=key;
const loadState=k=>{try{const saved=JSON.parse(localStorage.getItem(k)||'null');return {...structuredClone(defaultState),...(saved||{})};}catch{return structuredClone(defaultState);}};
let state=loadState(key);
const store=()=>{try{localStorage.setItem(profileKey,JSON.stringify(state));}catch{};window.EOSAccount?.changed(state);};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function day(delta=0){const d=new Date();d.setDate(d.getDate()+delta);return dateKey(d);}
const due=()=>Object.values(state.queue).filter(x=>x.when<=day());
const norm=s=>String(s??'').toLowerCase().replace(/[’‘]/g,"'").replace(/\b(i|you|we|they)'ve\b/g,'$1 have').replace(/\b(i|you|he|she|it|we|they)'ll\b/g,'$1 will').replace(/\b(you|we|they)'re\b/g,'$1 are').replace(/\b(it|he|she)'s\b/g,'$1 is').replace(/\bi'm\b/g,'i am').replace(/\b(did|do|does|is|are|have|has|will|can|could|should)n['’]t\b/g,(_,w)=>w==='ca'?'can not':w+' not').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/\blet's\b/g,'let us').replace(/\b(7|10|11|12|14|16|2|3|50|200|250)\b/g,n=>({7:'seven',10:'ten',11:'eleven',12:'twelve',14:'fourteen',16:'sixteen',2:'two',3:'three',50:'fifty',200:'two hundred',250:'two fifty'}[n])).replace(/[-–—/]/g,' ').replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim();
const reviewId=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,'').trim();
const mix=(arr,n)=>{if(!arr.length)return [];const k=n%arr.length;return [...arr.slice(k),...arr.slice(0,k)];};
let session=null, idx=0, answered=false, result=null, selected=[], matched=[], pairLeft=null, optionPick=null;
const btn=(label,action,extra='',klass='')=>'<button type="button" class="btn '+klass+'" data-act="'+action+'" '+extra+'>'+esc(label)+'</button>';
const reminderSlots={am:['☀️','Sáng','30 phút','Học từ, mẫu câu và ngữ pháp'], pm:['🎧','Chiều','30 phút','Ôn từ sai, trò chơi và nghe chép'],eve:['🎙️','Tối','15 phút','Chỉ luyện nói']};
const tracks = {
 vocabulary:['🧩','Vocabulary','Thẻ từ, gõ từ và nối cặp'],
 listening:['🎧','Listening','Nghe ý chính và chép lại'],
 reading:['📖','Reading','Đọc thông báo và tìm thông tin'],
 writing:['✍️','Writing','Viết câu dùng được trong công việc'],
 grammar:['💡','Grammar','Sửa lỗi và xếp câu'],
 speaking:['🎙️','Speaking','Nhập vai và nói lại']
};
const baseVocabNotes=[
 ["On track đi với to + động từ hoặc for + danh từ: on track to issue / on track for Thursday.","Ahead of schedule dùng khi xong sớm hơn mốc kế hoạch, không chỉ hoàn thành đúng hạn.","Ready for + danh từ: ready for review; ready to + động từ: ready to issue.","Hold up là làm chậm một công việc: This may hold up the review."],
 ["Due date là hạn cần hoàn tất, không nhất thiết là ngày giao hàng.","Delivery date là ngày vật tư được giao; không phải hạn gửi tài liệu.","Bring the review forward = đưa buổi QA lên sớm; cụm có thể tách quanh tân ngữ.","Push the review back = dời buổi QA muộn hơn; back ở đây không phải lùi về ngày sớm hơn."],
 ["Confirm + danh từ hoặc mệnh đề: confirm the detail / confirm which detail applies.","Slab soffit là mặt dưới sàn; the soffit of the slab cùng nghĩa.","Set-down là danh từ; phân biệt set down là cụm động từ ở ngữ cảnh khác.","Drawing revision là phiên bản bản vẽ; Revision C là cách gọi cụ thể."],
 ["A discrepancy between A and B = một sai khác giữa A và B.","Bar mark nhận diện một thanh/nhóm thanh; bar size chỉ cỡ thép.","Spacing là khoảng cách lặp lại; at 200 centres là cách ghi khoảng cách tim.","Superseded drawing là bản đã có bản mới thay thế; không dùng làm căn cứ hiện hành."],
 ["Follow up with + người; follow up on + việc.","Action item là một đầu việc sau họp, thường có người phụ trách và hạn.","Issue là động từ phát hành; revision là bản sửa đổi.","Pending confirmation = đang chờ xác nhận; pending đi trực tiếp với danh từ."]
];
const allTerms=i=>[...LESSONS[i].terms.map(([w,m],j)=>[w,m,baseVocabNotes[i][j]]),...BANK[i].terms];
const isScored=t=>['reading','vocab','order','match','fill','fix','listen','dictation'].includes(t);
function steps(i,t) {
 const a=LESSONS[i], b=BANK[i];
 if(t==='vocabulary') {
   const terms=allTerms(i), cards=mix(terms,i+1).map(([answer,prompt,why])=>({type:'vocab',answer,prompt,why}));
   return [{type:'learn'},...cards.slice(0,5),{type:'match',pairs:b.terms.slice(1,5)},...cards.slice(5)];
 }
 if(t==='listening') return b.listen.flatMap(([answer,meaning,why,options])=>[
    ...(options?[{type:'listen',audio:answer,options,meaning,why}]:[]),
    {type:'dictation',answer,meaning,why}
 ]);
 if(t==='reading') return b.read.map(([passage,prompt,options,why])=>({type:'reading',passage,prompt,options,why}));
 if(t==='writing') return b.write.map(([prompt,answer,why,also],n)=>n>=3
    ?{type:'work',prompt,model:answer,why,n}:{type:'fill',prompt,answer,why,also,meaning:MEANINGS[i].write[n]});
 if(t==='grammar') return [{type:'grammar'},...b.grammar.map(([kind,prompt,answer,why],j)=>
    kind==='mc'?{type:'reading',passage:prompt,prompt:'Chọn cách viết đúng.',options:answer,why,meaning:MEANINGS[i].grammar[j]}:
    kind==='fix'?{type:'fix',prompt,answer,why,meaning:MEANINGS[i].grammar[j]}:{type:'order',answer:prompt,why:answer,meaning:MEANINGS[i].grammar[j]})];
 return [{type:'warmup'},...[ [a.drill,a.starter,a.follow,a.model],...b.role ].map(([prompt,starter,follow,model],n)=>({type:'role',prompt,starter,follow,model,n})),{type:'retake'}];
}
const practiceCount=(i,t)=>steps(i,t).filter(x=>!['learn','grammar','warmup','retake'].includes(x.type)).length;
const dateAt=(d,n=0)=>dateKey(new Date(Number(d.slice(0,4)),Number(d.slice(5,7))-1,Number(d.slice(8,10))+n));
const displayDate=d=>d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const dailyGoal=75*60;
function totals(today=day(),since=state.startDate){
 let carry=0;const first=since&&since<=today?since:today;
 const step=Math.round((Date.parse(today)-Date.parse(first))/864e5);
 for(let j=0;j<step;j++)carry=Math.max(0,carry+dailyGoal-Number(state.study[dateAt(first,j)]||0));
 const seconds=Number(state.study[today]||0);
 return {carry,seconds,remaining:Math.max(0,dailyGoal+carry-seconds)};
}
let audioCtx, lastInput=Date.now(), lastTick=Date.now(), clockRunning=false,timerSeconds=0;
function beginClock(){lastTick=lastInput=Date.now();clockRunning=true;timerSeconds=0;setClock();}
function updateClock(){
 const now=Date.now(), elapsed=Math.min(2.5,(now-lastTick)/1000);lastTick=now;
 if(clockRunning&&!document.hidden&&now-lastInput<90000&&elapsed>0){
   if(!state.startDate)state.startDate=day();
   timerSeconds+=elapsed;
   if(timerSeconds>=1){const whole=Math.floor(timerSeconds);timerSeconds-=whole;state.study[day()]=(state.study[day()]||0)+whole;store();}
 }
 setClock();
}
function stopClock(){updateClock();clockRunning=false;}
function setClock(){
 const el=document.getElementById('active-clock');
 if(el){const {seconds,remaining}=totals();el.textContent=Math.floor(seconds/60)+' phút hôm nay · còn '+Math.ceil(remaining/60)+' phút'+(Date.now()-lastInput>=90000?' · đang tạm dừng':'');}
}
for(const ev of ['pointerdown','keydown','input']) document.addEventListener(ev,()=>{if(Date.now()-lastInput>=90000)lastTick=Date.now();lastInput=Date.now();},{passive:true});
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();if(!document.hidden){lastInput=Date.now();setClock();}});
setInterval(updateClock,1000);
function chime(ok){
 if(!state.sound)return;
 try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume().catch(()=>{});const start=audioCtx.currentTime;[...(ok?[523,659,784]:[330,247])].forEach((hz,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=start+.08*i;o.frequency.value=hz;o.type='sine';g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.10,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.13);});}catch{}
}
function nav(){
 return '<nav class="actions eosnav" aria-label="Chức năng">'+btn('🗺 Lộ trình','home')+btn('📝 Test','tests')+btn('🔁 Ôn từ','review',due().length?'':'disabled')+btn('🔔 Nhắc học','reminder')+btn(state.sound?'🔊 Bật âm':'🔇 Tắt âm','sound','','sound-btn')+btn('👤 Tài khoản','account')+'</nav>';
}
function clockCard(){
 const {carry,seconds,remaining}=totals(), goal=dailyGoal+carry;
 return '<section class="panel clock"><h2>Mục tiêu hôm nay</h2><strong class="metric">'+Math.floor(seconds/60)+' <small>/ '+Math.ceil(goal/60)+' phút</small></strong><progress aria-label="Mục tiêu thời gian hôm nay" max="'+goal+'" value="'+Math.min(goal,seconds)+'"></progress><p class="notice">'+(carry?'75 phút + '+Math.ceil(carry/60)+' phút học bù. ':'75 phút mỗi ngày. ')+(remaining?'Còn '+Math.ceil(remaining/60)+' phút.':'Đã đủ mục tiêu hôm nay.')+' Học dư không trừ vào ngày mai.</p></section>';
}
function home(){
 endMedia();
 root.classList.remove('lesson-mode');
 if(clockRunning)stopClock();
 session=null;
 const nAll=LESSONS.reduce((n,_,i)=>n+Object.keys(tracks).filter(t=>state.done[i+'-'+t]).length,0);
 root.innerHTML=nav()+'<section class="hero hascapy"><div><span class="tag">ENGLISH • CONSTRUCTION</span><h1>Tiếng Anh công trường</h1><p>5 chặng, 190 bài luyện theo tình huống công trường. Chọn kỹ năng theo thứ tự phù hợp với mình.</p></div><figure class="capyhero"><img src="capy.svg" alt="" width="160" height="145"><figcaption>Capy công trường</figcaption></figure></section><div class="grid">'+clockCard()+'<section class="panel"><h2>Tiến độ của bạn</h2><p><strong>'+nAll+' / 30</strong> ô kỹ năng hoàn thành</p><p class="notice">'+due().length+' từ đến hạn ôn. Những từ trả lời sai quay lại vào ngày hôm sau.</p><p class="notice">Đồng hồ chỉ chạy trong bài học, dừng khi ẩn tab hoặc không tương tác 90 giây.</p></section></div><section class="space"><h2>Bản đồ học tập</h2><ol class="roadmap">'+LESSONS.map((a,i)=>{
 const n=Object.keys(tracks).filter(t=>state.done[i+'-'+t]).length;
 return '<li><span class="badge '+(n===6?'done':'')+'">'+(n===6?'✓':i+1)+'</span><article class="panel"><div class="row"><h3>Chặng '+(i+1)+' · '+esc(a.title)+'</h3><span class="pill">'+n+'/6</span></div><p class="muted">'+esc(a.goal)+'</p><div class="skillgrid">'+Object.entries(tracks).map(([t,[icon,nam,desc]])=>btn((state.done[i+'-'+t]?'✓ ':icon+' ')+nam+' · '+practiceCount(i,t),'start','data-i="'+i+'" data-track="'+t+'" title="'+esc(desc)+'"',state.done[i+'-'+t]?'ok':'')).join('')+'</div></article></li>';
 }).join('')+'</ol></section>'+historyPanel()+'<p class="notice space">Không đăng nhập thì tiến độ chỉ lưu trên trình duyệt này.</p>';
}
function historyPanel(){
 const rows=Object.entries(state.study).sort(([a],[b])=>b.localeCompare(a)).slice(0,14);
 const old=Object.keys(state.done).filter(k=>/(am|pm|eve)$/.test(k)&&state.done[k]).length;
 return '<details class="panel space"><summary><strong>Lịch sử học</strong></summary>'+(rows.length?'<ul>'+rows.map(([d,n])=>'<li>'+displayDate(d)+' · '+Math.floor(n/60)+' phút '+n%60+' giây</li>').join('')+'</ul>':'<p class="space">Chưa có thời gian được ghi.</p>')+(old?'<p class="notice">Bản trước: '+old+' phiên đã hoàn thành. Không chuyển tự động sang ô kỹ năng mới.</p>':'')+'</details>';
}
function testPlan(){
 const start=state.testStart||state.startDate||day();
 const interval=Number(state.cadence)===7?7:3;
 const now=new Date();
 const elapsed=Math.max(0,Math.floor((Date.parse(day())-Date.parse(start))/864e5));
 const last=Math.floor(elapsed/interval);
 const runs=[];
 for(let n=Math.max(1,last-12);n<=Math.max(1,last+1);n++){
  const date=dateAt(start,n*interval), key=date+'@'+state.testTime;
  const due=now>=new Date(date+'T'+state.testTime);
  runs.push({date,key,due,result:state.testResults[key]});
 }
 return {start,interval,runs};
}
function tests(){
 root.classList.remove('lesson-mode');
 session=null;if(clockRunning)stopClock();
 const plan=testPlan(), upcoming=plan.runs.find(x=>!x.due), missed=plan.runs.filter(x=>x.due&&!x.result).slice(-3).reverse(), recent=Object.entries(state.testResults).sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
 root.innerHTML=nav()+'<section class="panel space"><h1>Lịch kiểm tra</h1><p>Bài kiểm tra 15 câu về đọc, nghe và ngữ pháp qua 5 tình huống. Lịch theo giờ địa phương trên thiết bị.</p><form id="testConfig" class="testform"><label>Ngày bắt đầu<input name="date" type="date" value="'+esc(plan.start)+'" required></label><label>Chu kỳ<select name="cadence"><option value="3" '+(plan.interval===3?'selected':'')+'>Mỗi 3 ngày</option><option value="7" '+(plan.interval===7?'selected':'')+'>Hằng tuần</option></select></label><label>Giờ kiểm tra<input name="time" type="time" value="'+esc(state.testTime)+'" required></label><button class="btn primary">Lưu lịch</button></form></section><section class="panel space"><h2>Mốc tiếp theo</h2><p>'+ (upcoming?displayDate(upcoming.date)+' lúc '+esc(state.testTime):'Chưa có lịch.')+'</p><div class="actions">'+btn('Làm bài thử','practice')+'</div>'+(missed.length?'<h3 class="space">Đến hạn hoặc chưa làm</h3>'+missed.map(x=>'<div class="row space"><span>'+displayDate(x.date)+' · '+esc(state.testTime)+'</span>'+btn('Làm bài','scheduled','data-track="'+esc(x.key)+'"','primary')+'</div>').join(''):'')+'</section><section class="panel space"><h2>Kết quả</h2>'+(recent.length?recent.map(([k,r])=>'<p>'+displayDate(k.slice(0,10))+' · '+esc(k.slice(11,16))+(k.includes('#practice')?' · Bài thử':'')+' · '+r.good+'/'+r.count+'</p>').join(''):'<p>Chưa có bài kiểm tra hoàn thành.</p>')+'</section>';
}
function startTest(key){
 window.scrollTo(0,0);
 const seed=key?[...key].reduce((n,ch)=>n+ch.charCodeAt(0),0):Math.floor(Math.random()*10000);
 const questions=BANK.flatMap((_,i)=>['reading','grammar','listening'].map((t,j)=>{const q=steps(i,t).filter(x=>x.options);return q[(seed+i+j)%q.length];}));
 session={i:0,t:'test',testKey:key||day()+'@'+new Date().toTimeString().slice(0,5)+'#practice',steps:questions,good:0};idx=0;restart();beginClock();draw();
}
function account(){
 root.classList.remove('lesson-mode');
 if(clockRunning)stopClock();session=null;
 root.innerHTML=nav()+'<section class="panel space" id="account-box"><h1>Tài khoản học</h1><p>Đang kiểm tra cấu hình tài khoản…</p></section>';
 if(window.EOSAccount)window.EOSAccount.draw(document.querySelector('#account-box'));
 else document.querySelector('#account-box').innerHTML='<h1>Tài khoản học</h1><p>Đồng bộ tài khoản chưa được kết nối. Tiến độ vẫn lưu riêng trên trình duyệt này.</p>';
}
const restart=()=>{answered=false;result=null;selected=[];matched=[];pairLeft=null;optionPick=null;};
function start(i,t){window.scrollTo(0,0);session={i,t,steps:t==='review'?due().map(x=>({type:'vocab',...x,review:true})):steps(i,t),good:0};idx=0;restart();beginClock();draw();}
const labels={reading:'Đọc tình huống',learn:'Thẻ từ',grammar:'Ngữ pháp',vocab:'Gõ từ tiếng Anh',order:'Xếp câu',match:'Nối cặp',fill:'Điền từ',fix:'Sửa lỗi',work:'Áp dụng vào việc',listen:'Nghe chọn ý',dictation:'Nghe và chép lại',role:'Nghe mẫu và luyện nói',warmup:'Khởi động · 3 phút',retake:'Nói lại · 4 phút'};
function draw(){
 root.classList.add('lesson-mode');
 const s=session, st=s.steps[idx], a=LESSONS[s.i];
 if(!st){stopClock();if(s.t==='test'&&s.testKey){state.testResults[s.testKey]={good:s.good,count:s.steps.length};store();}else if(s.t!=='review'&&s.t!=='test'){state.done[s.i+'-'+s.t]=true;store();}root.innerHTML='<section class="panel session"><span class="tag">HOÀN TẤT</span><h1>Phiên học đã xong!</h1><p>'+(s.steps.some(x=>isScored(x.type))?'Đúng '+s.good+'/'+s.steps.filter(x=>isScored(x.type)).length+' bài có chấm. ':'Đã làm xong '+practiceCount(s.i,s.t)+' bài thực hành. ')+''+(s.t==='review'?'Từ còn sai sẽ xuất hiện lại ngày mai.':'Mở bài kế tiếp khi bạn sẵn sàng.')+'</p><div class="actions">'+btn('Về lộ trình','home','','primary')+'</div></section>';return;}
 const input='<form id="answerForm"><label for="answer">Câu trả lời</label><input id="answer" type="text" autocomplete="off" spellcheck="false" '+(answered?'disabled':'required')+' value="'+esc(result?.value)+'"></form>';
 const audioButtons=voiceBubble('listen','Nghe câu này');
 const option=(label,j)=>btn(label,'choose','data-j="'+j+'" aria-pressed="'+(optionPick===j)+'" '+(answered?'disabled':''),answered&&j===0?'ok':optionPick===j?(answered?'wrong chosen':'chosen'):'');
 let html='';
 switch(st.type){
 case 'learn': html='<p>Tự nhắc lại nghĩa rồi mở thẻ để kiểm. Các cụm sẽ xuất hiện trong bài luyện ngay sau đây.</p><div class="stack">'+allTerms(s.i).map(([w,d,why])=>'<details class="card"><summary>'+esc(d)+'</summary><p class="big" lang="en-AU">'+esc(w)+'</p><p class="notice">'+esc(why)+'</p></details>').join('')+'</div>';break;
 case 'grammar': html='<div class="tip">'+esc(a.rule)+'</div><p>Dành 5 phút tự đặt hai câu: một câu về việc đã xong và một câu về bước tiếp theo. Sau đó làm bài kiểm tra.</p>';break;
 case 'vocab': html='<p>Dịch cụm sau sang tiếng Anh.</p><div class="card big">'+esc(st.prompt)+'</div>'+input;break;
 case 'fill': html='<p>Điền cụm từ còn thiếu.</p><div class="card big" lang="en-AU">'+esc(st.prompt)+'</div>'+input;break;
 case 'fix': html='<p>Viết lại cả câu cho tự nhiên và đúng ngữ pháp.</p><div class="card big" lang="en-AU">'+esc(st.prompt)+'</div>'+input;break;
 case 'order': {
 const w=st.answer.split(' ');let order=w.map((_,j)=>j).sort((j,k)=>((j*17+9)%w.length)-((k*17+9)%w.length));if(order.every((j,k)=>j===k))order.reverse();
 html='<p>Bấm các từ theo đúng thứ tự. Bấm lại một từ đã chọn để bỏ.</p><div class="tiles actions" aria-label="Câu đã xếp">'+selected.map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':''),'chosen')).join('')+'</div><div class="actions">'+order.filter(j=>!selected.includes(j)).map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':'') )).join('')+'</div>';break;}
 case 'match': html='<p>Chọn một cụm tiếng Anh, rồi chọn nghĩa tiếng Việt tương ứng.</p><div class="grid"><div class="stack">'+st.pairs.map(([w],j)=>btn(w,'lhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':pairLeft===j?'chosen':'')).join('')+'</div><div class="stack">'+mix(st.pairs.map((_,j)=>j),1).map(j=>btn(st.pairs[j][1],'rhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':'')).join('')+'</div></div>';break;
 case 'reading': html='<div class="tip" lang="en-AU">'+esc(st.passage)+'</div><p lang="en-AU">'+esc(st.prompt)+'</p><div class="stack space">'+mix(st.options.map((_,j)=>j),idx+s.i+1).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'listen': html='<p>Nghe câu và chọn ý đúng.</p>'+audioButtons+'<div class="stack space">'+mix(st.options.map((_,j)=>j),s.i%3).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'dictation': html='<p>Bấm nghe rồi gõ lại cả câu.</p>'+audioButtons+input+'<details class="space"><summary>Không nghe được? Xem câu để luyện đọc</summary><p lang="en-AU">'+esc(st.answer)+'</p></details>';break;
 case 'work': {
 const k=s.i+'-writing-'+st.n;
 html='<p>'+esc(st.prompt)+'</p><label for="note">Bản nháp của bạn</label><textarea id="note" data-note="'+k+'">'+esc(state.notes[k])+'</textarea><details class="tip"><summary>Xem câu mẫu và cách tự kiểm</summary><p lang="en-AU">'+esc(st.model)+'</p><p>'+esc(st.why)+'</p></details>';break;}
 case 'warmup': html='<p>Nhìn 3 ý: tình hình hiện tại, điều cần xác nhận, bước tiếp theo. Nói 30–60 giây theo tình huống sau mà không đọc mẫu.</p><div class="tip">'+esc(a.drill)+'</div><p lang="en-AU">'+esc(a.starter)+'</p>';break;
 case 'retake': html='<p>Nói lại câu trả lời không nhìn mẫu. Tự kiểm ba điểm: mình nói rõ vấn đề chưa, đã chốt ai làm gì chưa, có nhắc mốc giờ không?</p><label for="note">Hai lỗi cần nhớ</label><textarea id="note" data-note="'+s.i+'">'+esc(state.notes[s.i])+'</textarea>';break;
 case 'role': {
 const k=s.i+'-speaking-'+st.n;
 html='<p><strong>Tình huống '+(st.n+1)+'/3:</strong> '+esc(st.prompt)+'</p>'+voiceBubble('starter',st.starter)+'<div class="recordbox">'+btn('🎙 Nhấn để nói','record','','record-btn')+'<p role="status" id="recordStatus" class="notice">Thu tối đa 60 giây để tự nghe lại. Không gửi bản thu lên mạng.</p><audio id="recordPlayback" controls hidden></audio></div><details class="tip"><summary>Câu hỏi tiếp theo và câu mẫu</summary><p lang="en-AU">'+esc(st.follow)+'</p>'+btn('🔊 Nghe câu hỏi','speak','data-part="follow" data-speed="1"')+'<p class="space" lang="en-AU">'+esc(st.model)+'</p>'+btn('🔊 Nghe câu mẫu','speak','data-part="model" data-speed="1"')+'</details><div class="actions">'+btn('Sao chép để luyện với Wiu','copy')+'</div><p role="status" id="copyStatus"></p><label for="note">Điều muốn sửa khi nói lại</label><textarea id="note" data-note="'+k+'">'+esc(state.notes[k])+'</textarea>' ;break;}
 }
 const feedback=result?'<div role="status" class="feedback capy-feedback '+(result.ok?'':'wrong')+'"><img src="capy.svg" alt="" width="43" height="40"><div><b>'+(result.ok?'Capy: Tốt lắm!':'Capy: Chưa đúng, xem cách sửa nhé.')+'</b><p>'+esc(result.text)+'</p>'+(!result.ok&&result.your?'<p><strong>Bạn trả lời:</strong> '+esc(result.your)+'</p>':'')+(result.meaning?'<p><strong>Nghĩa:</strong> '+esc(result.meaning)+'</p>':'')+(result.why?'<p><strong>Vì sao:</strong> '+esc(result.why)+'</p>':'')+'</div></div>':'';
 const gate=isScored(st.type), choice=Boolean(st.options), form=['vocab','fill','fix','dictation'].includes(st.type);
 const next=btn(idx===s.steps.length-1?'Hoàn tất':'Tiếp tục','next',gate&&!answered?'disabled':'','primary');
 const check=answered||!gate||st.type==='match'?next:form
  ?'<button class="btn primary" form="answerForm" type="submit">Kiểm tra</button>'
  :choice?btn('Kiểm tra','choiceCheck',optionPick===null?'disabled':'','primary')
  :btn('Kiểm tra','orderCheck',selected.length===st.answer.split(' ').length?'':'disabled','primary');
 root.innerHTML='<section class="session practice-screen"><div class="bar">'+btn('×','home','aria-label="Thoát bài học"','exit')+'<progress aria-label="Tiến độ phiên" max="'+s.steps.length+'" value="'+(idx+Number(answered))+'"></progress><span class="counter">'+(idx+1)+'/'+s.steps.length+'</span></div><article class="prompt-sheet"><div class="row"><span class="tag sun">'+(s.t==='review'?'Ôn đến hạn':s.t==='test'?'Kiểm tra':tracks[s.t][1])+'</span><span class="muted">'+(s.t==='review'?'Từ sai':s.t==='test'?'Tổng hợp 5 chặng':esc(a.title))+'</span></div><p id="active-clock" class="notice"></p><h2 class="space">'+labels[st.type]+'</h2>'+html+'</article><footer class="exercise-dock '+(result?(result.ok?'dock-ok':'dock-wrong'):'')+'">'+feedback+'<div class="dock-actions">'+check+'</div></footer></section>';setClock();

}
function grade(st,value,isCorrect){
 if(answered)return;
 stopVoice();
 const term=st.type==='fill'&&allTerms(session.i).find(x=>reviewId(x[0])===reviewId(st.answer));
 const revisit=st.type==='vocab'||Boolean(term);
 if(revisit){
   const k=reviewId(st.answer);
   if(isCorrect&&st.review) delete state.queue[k];
   else if(!isCorrect) state.queue[k]={answer:st.answer,prompt:term?term[1]:st.prompt,when:day(1)};
   store();
 }
 answered=true;if(isCorrect)session.good++;chime(isCorrect);
 const savedNote=st.review?allTerms(0).concat(...LESSONS.slice(1).map((_,i)=>allTerms(i+1))).find(([w])=>norm(w)===norm(st.answer))?.[2]:null;
 result={ok:isCorrect,value,your:value||st.options?.[st.pick],text:isCorrect?'Đúng rồi!':'Đáp án đúng: '+(st.options?st.options[0]:st.answer)+(revisit?' · Đã thêm vào ôn ngày mai.':''),meaning:st.meaning||(st.type==='vocab'?st.prompt:''),why:st.why||savedNote||((st.review&&!isCorrect)?'Đọc lại cụm trong ngữ cảnh và thử điền lại vào lần ôn tới.':'')};
 draw();root.querySelector('[data-act=next]')?.focus({preventScroll:true});
}
function voiceBubble(part,label){
 return '<div class="voice-scene"><img src="capy.svg" alt="" width="108" height="98"><div class="voice-bubble">'+btn('▶ '+label,'speak','data-part="'+part+'" data-speed="1"','voice-main')+btn('Nghe chậm','speak','data-part="'+part+'" data-speed="0.78"','voice-slow')+'</div></div><p class="notice voice-label" id="voiceHint" role="status">Âm mẫu AI · Anh Úc</p>';
}
let player=null, rec=null, stream=null, capTimer=null, clipUrl=null, mediaSeq=0;
function stopVoice(){if(player){player.pause();player=null;}window.speechSynthesis?.cancel();}
function closeRecording(){
 ++mediaSeq;clearTimeout(capTimer);capTimer=null;
 if(rec?.state==='recording'){rec.onstop=null;rec.stop();}
 rec=null;stream?.getTracks().forEach(t=>t.stop());stream=null;
 if(clipUrl){URL.revokeObjectURL(clipUrl);clipUrl=null;}
}
function endMedia(){stopVoice();closeRecording();}
function speak(t,rate){
 if(!t)return;
 const el=document.querySelector('#voiceHint'), say=s=>{if(el)el.textContent=s;};
 const file=typeof AU_AUDIO!=='undefined'?AU_AUDIO[t]:null;
 if(!file){say('Chưa có clip cho câu này.');return;}
 if(rec?.state==='recording'){say('Dừng thu âm trước khi nghe câu mẫu.');return;}
 document.querySelector('#recordPlayback')?.pause();stopVoice();
 const current=player=new Audio(file);current.playbackRate=Number(rate)||1;
 say('Đang phát · Anh Úc'+(current.playbackRate<1?' · tốc độ chậm':''));
 const fail=()=>{if(player===current){player=null;say('Không phát được audio. Kiểm tra mạng rồi thử lại.');}};
 current.onended=()=>{if(player===current){player=null;say('Âm mẫu AI · Anh Úc');}};
 current.onerror=fail;current.play().catch(fail);
}
async function toggleRecord(button){
 const msg=document.querySelector('#recordStatus'), out=document.querySelector('#recordPlayback');
 if(!msg||!out)return;
 if(rec?.state==='recording'){clearTimeout(capTimer);rec.stop();return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  msg.textContent='Máy không thu âm được ở chế độ này. Bạn vẫn có thể nghe câu mẫu và nói lại.';return;
 }
 stopVoice();closeRecording();const seq=mediaSeq;out.hidden=true;out.removeAttribute('src');button.disabled=true;
 msg.textContent='Đang xin quyền mic…';
 try{
  const input=await navigator.mediaDevices.getUserMedia({audio:true});
  if(seq!==mediaSeq||!button.isConnected){input.getTracks().forEach(t=>t.stop());return;}
  stream=input;const r=rec=new MediaRecorder(stream), chunks=[];
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  r.onerror=()=>{closeRecording();msg.textContent='Không thu được. Bạn có thể thử lại.';button.textContent='🎙 Nhấn để nói';button.disabled=false;};
  r.onstop=()=>{
   stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null;clearTimeout(capTimer);
   if(seq!==mediaSeq||!out.isConnected)return;
   button.textContent='🎙 Thu lại';
   if(!chunks.length){msg.textContent='Chưa thu được âm thanh. Bạn thử lại nhé.';return;}
   clipUrl=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||chunks[0].type}));out.src=clipUrl;out.hidden=false;msg.textContent='Nghe lại bản thu của bạn rồi so với câu mẫu.';
  };
  r.start();button.textContent='■ Dừng thu âm';msg.textContent='Đang thu… Bấm dừng khi đã nói xong.';
  capTimer=setTimeout(()=>{if(r.state==='recording')r.stop();},60000);
 }catch{if(seq===mediaSeq){closeRecording();msg.textContent='Không mở được mic. Kiểm tra quyền mic hoặc nói lại không cần thu.';}}
 finally{button.disabled=false;}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopVoice();if(rec?.state==='recording')rec.stop();}});
function remind(){
 if(clockRunning)stopClock();const next=day(1);root.innerHTML='<section class="panel session">'+btn('Về lộ trình','home')+'<h1 class="space">Nhắc học</h1><p>Chọn giờ Việt Nam cho 5 ngày. Tải tệp lịch và nhập vào Google Calendar hoặc Lịch trên điện thoại. Web không tự gửi thông báo khi đã đóng.</p><form id="reminderForm"><label for="startDate">Ngày bắt đầu</label><input type="date" id="startDate" value="'+esc(state.reminder.date||next)+'" required>'+Object.entries(reminderSlots).map(([t,[icon,nam,min,desc]])=>'<label for="'+t+'">'+icon+' '+nam+' · '+min+' · '+desc+'</label><input type="time" id="'+t+'" value="'+esc(state.reminder[t])+'" required>').join('')+'<div class="actions"><button class="btn primary">Tải lịch nhắc (.ics)</button></div></form><p id="reminderStatus" role="status" class="space"></p></section>';
}
function calendar(d,time){
 const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//English on Site//Learning//EN','CALSCALE:GREGORIAN','X-WR-TIMEZONE:Asia/Ho_Chi_Minh'];
 const z=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 const fmt=n=>new Date(n).toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 for(let i=0;i<5;i++) for(const [t,len,sum] of [['am',30,'English on Site - Vocabulary and Grammar'],['pm',30,'English on Site - Review and Listening'],['eve',15,'English on Site - Speaking']]){
 const n=Date.parse(d+'T'+time[t]+':00+07:00')+864e5*i;
 out.push('BEGIN:VEVENT','UID:'+d+'-'+i+'-'+t+'@english-on-site','DTSTAMP:'+z,'DTSTART:'+fmt(n),'DTEND:'+fmt(n+len*60000),'SUMMARY:'+sum,'BEGIN:VALARM','TRIGGER:-PT5M','ACTION:DISPLAY','DESCRIPTION:English on Site','END:VALARM','END:VEVENT');
 }return out.concat('END:VCALENDAR','').join('\r\n');
}
root.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-act]'); if(!b||b.disabled)return;
 const {act,j,i,track,speed,part}=b.dataset;
 const st=session?.steps[idx], a=session&&LESSONS[session.i];
 switch(act){
 case 'home': window.speechSynthesis?.cancel();home();break;
 case 'reminder':remind();break;
 case 'tests':tests();break;
 case 'practice':startTest(null);break;
 case 'scheduled':if(testPlan().runs.some(x=>x.key===track&&x.due))startTest(track);break;
 case 'sound':state.sound=!state.sound;store();b.textContent=state.sound?'🔊 Bật âm':'🔇 Tắt âm';if(state.sound)chime(true);break;
 case 'account':account();break;
 case 'start':start(Number(i),track);break;
 case 'review':start(0,'review');break;
 case 'next':endMedia();idx++;restart();draw();window.scrollTo(0,0);root.querySelector('h2')?.setAttribute('tabindex','-1');root.querySelector('h2')?.focus({preventScroll:true});break;
 case 'tile':{const n=Number(j);selected=selected.includes(n)?selected.filter(x=>x!==n):[...selected,n];draw();break;}
 case 'orderCheck':{const v=selected.map(n=>st.answer.split(' ')[n]).join(' ');grade(st,v,norm(v)===norm(st.answer));break;}
 case 'lhs':pairLeft=Number(j);result=null;draw();break;
 case 'rhs':{
 const n=Number(j);if(pairLeft===null){result={ok:false,text:'Chọn cụm tiếng Anh trước.'};draw();break;}
 const ok=n===pairLeft;chime(ok);if(ok){matched.push(n);if(matched.length===st.pairs.length){answered=true;session.good++;}}
 else {const [answer,prompt]=st.pairs[pairLeft];state.queue[reviewId(answer)]={answer,prompt,when:day(1)};store();}
 const [word,meaning,why]=st.pairs[pairLeft];result={ok,text:ok?(answered?'Đã nối đúng toàn bộ!':'Đúng cặp rồi!'):'Đáp án đúng: '+word+' · Đã lưu để mai ôn.',meaning:ok?'':meaning,why:ok?'':why};pairLeft=null;draw();break;}
 case 'choose':{
   optionPick=Number(j);
   for(const c of root.querySelectorAll('[data-act=choose]')) {
    const on=Number(c.dataset.j)===optionPick;c.classList.toggle('chosen',on);c.setAttribute('aria-pressed',String(on));
   }
   const check=root.querySelector('[data-act=choiceCheck]');if(check)check.disabled=false;break;}
 case 'choiceCheck':if(optionPick!==null){st.pick=optionPick;grade(st,'',optionPick===0);}break;
 case 'speak':if(st)speak(part&&part!=='listen'?st[part]:st.audio||st.answer,speed);break;
 case 'record':await toggleRecord(b);break;
 case 'copy':{
 const p='Luyện nói tiếng Anh công trường, ngày '+(session.i+1)+' – '+a.title+'. Nhập vai người bên site Úc, hỏi từng câu và chờ tôi trả lời bằng tiếng Anh. Tình huống: '+st.prompt+' Mở đầu: '+st.starter+' Sau 3 lượt, sửa 2 lỗi lớn bằng tiếng Việt, cho câu mẫu bằng tiếng Anh Úc, rồi yêu cầu tôi nói lại.';
 try{await navigator.clipboard.writeText(p);document.querySelector('#copyStatus').textContent='Đã sao chép. Quay lại cuộc trò chuyện với Wiu và dán vào.';}catch{const n=document.createElement('textarea');n.value=p;const el=document.querySelector('#copyStatus');el.replaceChildren(n);n.select();}
 break;}
 }
});
root.addEventListener('input',e=>{if(e.target.dataset.note!==undefined){state.notes[e.target.dataset.note]=e.target.value;store();}});
root.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='answerForm'){const st=session.steps[idx];const v=document.querySelector('#answer').value;grade(st,v,[st.answer,...(st.also||[])].some(x=>norm(x)===norm(v)));}else if(e.target.id==='testConfig'){const f=new FormData(e.target);state.cadence=f.get('cadence')==='7'?7:3;state.testTime=String(f.get('time'));state.testStart=String(f.get('date'));store();tests();}else if(e.target.id==='reminderForm'){
 const d=document.querySelector('#startDate').value;const r=Object.fromEntries(Object.keys(reminderSlots).map(t=>[t,document.getElementById(t).value]));state.reminder={...r,date:d};store();
 const url=URL.createObjectURL(new Blob([calendar(d,r)],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='English-on-Site-5-ngay.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 document.querySelector('#reminderStatus').textContent='Đã tải tệp. Trong Google Calendar trên máy tính: Cài đặt → Nhập và xuất → Nhập. Kiểm tra thông báo trên lịch sau khi nhập.';
}});
window.EOSBridge={
  scope(uid){endMedia();if(clockRunning)stopClock();profileKey=uid?key+':'+uid:key;state=loadState(profileKey);session=null;},
  guest(){return loadState(key);},
  progress(){return state;},
  cloud(p){const currentStart=state.startDate;Object.assign(state,p);if(!state.startDate&&currentStart)state.startDate=currentStart;try{localStorage.setItem(profileKey,JSON.stringify(state));}catch{};},
  home
};
if((window.location?.search||'').includes('account=1'))account();else home();
