'use strict';
const root=document.querySelector('#app');
const defaultState={lessonDays:{},haptics:true,mistakes:{},mixed:{},done:{}, queue:{}, notes:{}, study:{}, testResults:{}, cadence:3, testTime:'20:30', sound:true, reminder:{am:'07:00',pm:'14:00',eve:'20:30'}};
const key='english-on-site-v1';
let profileKey=key, surface='welcome', activeStage=null, afterAuth='settings';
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
let session=null, idx=0, answered=false, result=null, selected=[], matched=[], pairLeft=null, optionPick=null, flashIndex=0,flashOpen=false;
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
const allTerms=i=>[...LESSONS[i].terms.map(([w,m],j)=>[w,m,(baseVocabNotes[i]||['For here = ăn hoặc uống tại chỗ; trái với takeaway.','Takeaway là danh từ hoặc tính từ, khác với cụm động từ take away.','Change trains dùng khi chuyển sang chuyến khác để đi tiếp.','Catch up with someone = gặp lại và trò chuyện.'])[j]]),...BANK[i].terms];
const vocabDistractors={
 'on track':['ahead of schedule','running behind','under review'],
 'ahead of schedule':['on track','running behind','under review'],
 'ready for review':['ready for delivery','awaiting approval','under construction'],
 'hold up':['speed up','hand over','follow up'],
 'outstanding':['complete','approved','delivered'],
 'awaiting approval':['approved for issue','ready for delivery','returned for revision'],
 'under review':['under construction','ready for issue','already approved'],
 'issue an update':['request an update','hold the issue','approve delivery'],
 'running behind':['ahead of schedule','on track','ready for review'],
 'flag a delay':['confirm a delivery','approve an update','close an item'],
 'due date':['delivery date','start date','review period'],
 'delivery date':['due date','order date','booking reference'],
 'bring forward':['push back','put on hold','rule out'],
 'push back':['bring forward','confirm in writing','sign off'],
 'no later than':['no earlier than','around','well after'],
 'reschedule':['cancel','confirm','complete'],
 'allow time for':['run out of time for','set a deadline for','finish ahead of'],
 'booking':['deadline','quotation','reminder'],
 'meet the deadline':['miss the deadline','extend the deadline','set a deadline'],
 'turnaround time':['delivery date','start time','booking window'],
 'confirm':['estimate','question','postpone'],
 'soffit':['top of concrete','section cut','dimension line'],
 'set-down':['upstand','centreline','wall face'],
 'drawing revision':['drawing scale','drawing title','drawing number'],
 'top of concrete':['slab soffit','wall face','underside'],
 'reduced level':['nominal thickness','clear spacing','overall width'],
 'section cut':['grid bubble','dimension line','revision cloud'],
 'dimension line':['grid line','centreline','section marker'],
 'underside':['top face','edge','side face'],
 'point of reference':['point of delivery','line of sight','overall dimension'],
 'discrepancy':['agreement','revision','tolerance'],
 'bar mark':['bar size','bar spacing','bar quantity'],
 'spacing':['thickness','quantity','unit weight'],
 'superseded drawing':['current drawing','approved schedule','marked-up photo'],
 'variance':['quantity','tolerance','unit rate'],
 'quantity':['spacing','diameter','length'],
 'bar size':['bar mark','bar quantity','bar spacing'],
 'flag for review':['approve for issue','release to site','remove from scope'],
 'omit':['include','replace','highlight'],
 'reconcile':['split','duplicate','round up'],
 'follow up':['sign off','close out','hand over'],
 'action item':['meeting venue','attendance list','discussion topic'],
 'issue the revision':['request the revision','hold the revision','archive the revision'],
 'pending confirmation':['already confirmed','ready for delivery','closed out'],
 'sign off':['bring forward','flag for review','follow up'],
 'take ownership':['hand over responsibility','request sign-off','postpone review'],
 'send a recap':['book a call','send an invoice','mark an item complete'],
 'close out':['open a new item','put on hold','flag for review'],
 'next step':['previous decision','final result','original deadline'],
 'keep me posted':['leave it with me','send it to site','let me finish first'],
 'for here':['to take away','for delivery','to go'],
 'takeaway':['dine-in','table service','eat-in'],
 'change trains':['miss the train','catch the bus','stay on the train'],
 'catch up':['check out','hang up','head off'],
 'pay by card':['pay in cash','split the bill','ask for a refund'],
 'straight ahead':['around the corner','across the road','on your left'],
 'get off':['get on','wait for','walk past'],
 'are you free':['are you ready','are you nearby','are you sure'],
 'works for me':['that clashes with my plans','I need to check first','I can’t make it'],
 'receipt':['menu','booking confirmation','price list']
};
function vocabChoices(answer){
 const key=normalizedTerm(answer);
 const raw=[answer,...(vocabDistractors[key]||[]),'no longer needed','still on hold','already sent','ready tomorrow'];
 const seen=new Set();
 return raw.filter(x=>x&&!seen.has(normalizedTerm(x))&&seen.add(normalizedTerm(x))).slice(0,4);
}
function normalizedTerm(t){return String(t??'').trim().toLowerCase().replace(/[’‘]/g,"'");}
function vocabOrder(st){
 const order=[0,1,2,3];
 let seed=[...String(st.type==='vocab'?st.answer:st.prompt)].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)||1;
 for(let i=3;i>0;i--){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;const j=(seed>>>0)%(i+1);[order[i],order[j]]=[order[j],order[i]];}
 return order;
}
// Distractors are specific to the sentence, not just the missing word.
const fillDistractors=[
 [['complete','approved','closed out'],['at','of','by'],['issuing','granting','withdrawing']],
 [['during','since','around'],['to','at','of'],['push back','put on hold','wait for']],
 [['what','which','how'],['caught','catching','catches'],['during','until','since']],
 [['deadline','receipt','booking'],['therefore','as soon as','unless'],['confirming','confirmed','is confirmed']],
 [['until','since','unless'],['during','since','around'],['followed up','following up','have followed up']],
 [['with a','on a','in a'],['of','off','with'],['with','during','for']]
];
const fillHints={
 'The truck is booked ___ Monday morning.':'Ý cần nói: xe được đặt cho sáng thứ Hai.',
 'I’ll send the revision ___ the detail is confirmed.':'Ý cần nói: chỉ gửi sau khi chi tiết được xác nhận.',
 "Get ___ at the next stop.":'Ý cần nói: xuống xe ở trạm kế tiếp.'
};
const fixDistractors={
 'Two checks is still outstanding.':['Two checks are still outstand.','Two checks still outstanding.'],
 'The drawing is on review.':['The drawing under review.','The drawing is at review.'],
 'The truck is booked in Monday morning.':['The truck are booked for Monday morning.','The truck is booked at Monday morning.'],
 'The review will starts at two.':['The review will starting at two.','The review will started at two.'],
 'Could you tell me where is the section cut?':['Could you tell me where the section are cut?','Could you tell me where the section cut is it?'],
 'I didn’t caught the level.':['I didn’t catching the level.','I didn’t catches the level.'],
 'There are a discrepancy in the quantity.':['There be a discrepancy in the quantity.','There have a discrepancy in the quantity.'],
 'Two bars is missing from the schedule.':['Two bars am missing from the schedule.','Two bars be missing from the schedule.'],
 'Could you to send the recap?':['Could you sending the recap?','Could you sends the recap?'],
 'I will sends the revision after QA.':['I will sending the revision after QA.','I will sent the revision after QA.'],
 'Are you free in Saturday?':['Are you free at Saturday?','Are you free to Saturday?'],
 'How about meet for coffee?':['How about to meet for coffee?','How about meets for coffee?']
};
function closedChoices(st,unit){
 if(st.type==='fix')return [st.answer,st.prompt,...fixDistractors[st.prompt]];
 const i=BANK[unit].write.slice(0,3).findIndex(([p])=>p===st.prompt);
 return [st.answer,...fillDistractors[unit][i]];
}
function gapMarkup(st,pick){
 const [left,right]=st.prompt.split('___');
 const selectedWord=pick==null?'':st.options[pick];
 return esc(left)+'<span class="gap-answer '+(selectedWord?'has-word':'')+'">'+(selectedWord?esc(selectedWord):'___')+'</span>'+esc(right);
}
const isScored=t=>['reading','vocab','order','match','fill','fix','listen','dictation'].includes(t);
const DAILY_STAGE=LESSONS.length-1, WORK_STAGES=DAILY_STAGE;
function steps(i,t) {return skillSteps(i,t).map((st,n)=>({...st,origin:i,kid:i+':'+t+':'+n}));}
function skillSteps(i,t) {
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
const blocks=[
 {name:'Làm quen',glyph:'✦'}, {name:'Luyện theo ngữ cảnh',glyph:'◆'},
 {name:'Xử lý tình huống',glyph:'⚑'}, {name:'Vận dụng',glyph:'★'}
];
const blockCounts={
 vocabulary:[3,3,3,2],listening:[2,2,2,2],reading:[1,1,1,2],
 writing:[1,1,1,2],grammar:[2,2,1,1],speaking:[0,1,1,1]
};
const extras=new Set(['learn','grammar','warmup','retake']);
function workMix(i,k){
 const sequence=[
  ['vocabulary','listening','grammar','reading','vocabulary','writing','listening','grammar','vocabulary'],
  ['listening','vocabulary','reading','grammar','speaking','vocabulary','listening','writing','grammar','vocabulary'],
  ['reading','listening','vocabulary','speaking','grammar','vocabulary','writing','listening','vocabulary'],
  ['speaking','vocabulary','listening','reading','writing','grammar','vocabulary','reading','listening','writing']
 ][k];
 const pools=Object.fromEntries(Object.keys(blockCounts).map(t=>{
  const counts=blockCounts[t], start=counts.slice(0,k).reduce((sum,n)=>sum+n,0);
  return [t,steps(i,t).filter(x=>!extras.has(x.type)).slice(start,start+counts[k])];
 }));
 const m=sequence.map(t=>pools[t].shift()).filter(Boolean);
 if(k===0){m.unshift({type:'learn'});m.splice(3,0,{type:'grammar'});}
 if(k===1)m.splice(4,0,{type:'warmup'});
 if(k===3)m.push({type:'retake'});
 return m;
}
const dailyBank=Array.from({length:4},(_,k)=>workMix(DAILY_STAGE,k)).flat().filter(x=>!extras.has(x.type));
function mixedSteps(i,k,classic=false){
 const base=workMix(i,k);
 if(classic||i>=WORK_STAGES)return base;
 const slot=i*blocks.length+k, offset=slot<18?slot*2:36+slot-18;
 const add=dailyBank.slice(offset,offset+(slot<18?2:1));
 if(add[0])base.splice(3,0,add[0]);
 if(add[1])base.splice(Math.min(8,base.length-1),0,add[1]);
 return base;
}
const mixKey=(i,k)=>i+'-mini-'+k;
const blockState=(i,k)=>state.mixed?.[mixKey(i,k)];
const oldStageDone=i=>Object.keys(tracks).every(t=>state.done[i+'-'+t]);
const blockDone=(i,k)=>oldStageDone(i)||!!blockState(i,k)?.done;
function beginMixed(i,k){
 if(!Number.isInteger(i)||i<0||i>=WORK_STAGES||!Number.isInteger(k)||k<0||k>=blocks.length)return;
 window.scrollTo(0,0);activeStage=i;const prev=blockState(i,k),classic=prev?.schema===1&&!prev.done&&prev.idx>0,entries=mixedSteps(i,k,classic);
 const canResume=[1,2].includes(prev?.schema)&&!prev.done&&Number.isInteger(prev.idx)&&prev.idx>=0&&prev.idx<entries.length;
 session={i,k,t:'mixed',steps:entries,good:canResume?Math.max(0,Math.min(prev.idx,Number(prev.good)||0)):0,replaying:blockDone(i,k),classic};
 idx=canResume?prev.idx:0;restart();beginClock();draw();
}
function saveMixed(complete=false){
 const s=session;if(s?.t!=='mixed'||s.replaying)return;
 state.mixed??={};
 state.mixed[mixKey(s.i,s.k)]={schema:s.classic?1:2,idx,good:s.good,done:complete};
 if(complete&&blocks.every((_,k)=>blockDone(s.i,k)))for(const t of Object.keys(tracks))state.done[s.i+'-'+t]=true;
 store();
}
const dateAt=(d,n=0)=>dateKey(new Date(Number(d.slice(0,4)),Number(d.slice(5,7))-1,Number(d.slice(8,10))+n));
function streakInfo(today=day(), study=state.study, lessonDays=state.lessonDays){
 const dates=new Set([...Object.keys(study||{}).filter(k=>Number(study[k])>=60),...Object.keys(lessonDays||{}).filter(k=>lessonDays[k]===true)].filter(d=>/^20\d\d-\d\d-\d\d$/.test(d)&&d<=today));
 const todayDone=dates.has(today);
 let current=0,previous='',run=0,best=0;
 for(let d=todayDone?today:dateAt(today,-1);dates.has(d);d=dateAt(d,-1))current++;
 for(const d of [...dates].sort()){run=previous&&dateAt(previous,1)===d?run+1:1;best=Math.max(best,run);previous=d;}
 return {current,best,todayDone,total:dates.size,dates};
}
function streakWeek(info,today=day()){
 const weekday=new Date(today+'T12:00:00').getDay(), monday=dateAt(today,-((weekday+6)%7));
 return '<div class="streak-week" aria-label="Lịch học trong tuần">'+['T2','T3','T4','T5','T6','T7','CN'].map((label,i)=>{const d=dateAt(monday,i),done=info.dates.has(d);return '<div class="streak-day '+(done?'day-done':'')+(d===today?' day-today':'')+'" aria-label="'+d+(done?' đã học':' chưa học')+'"><small>'+label+'</small><span>'+(done?'✓':d===today?'•':'–')+'</span></div>';}).join('')+'</div>';
}
function streakScreen(){
 if(clockRunning)stopClock();session=null;enter('streak',true);
 const info=streakInfo();
 root.innerHTML=nav()+'<section class="panel streak-panel"><span class="streak-flame" aria-hidden="true">🔥</span><h1>'+info.current+' ngày liên tiếp</h1><p>'+(info.todayDone?'Hôm nay bạn đã giữ chuỗi!':'Hoàn thành một bài hoặc học từ 1 phút để giữ chuỗi hôm nay.')+'</p>'+streakWeek(info)+'<div class="streak-metrics"><div><strong>'+info.best+'</strong><small>Kỷ lục chuỗi</small></div><div><strong>'+info.total+'</strong><small>Ngày đã học</small></div></div><p class="notice">Chuỗi dựa trên ngày học được ghi nhận, không tăng khi chỉ mở app. Mục tiêu 75 phút vẫn tính riêng.</p>'+btn('Luyện tiếp','home','','primary')+'</section>';
}
function recordLessonDay(){const today=day();state.lessonDays??={};if(state.lessonDays[today])return false;const fresh=!streakInfo().todayDone;state.lessonDays[today]=true;store();return fresh;}

const displayDate=d=>d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const dailyGoal=75*60;
function totals(today=day(),since=state.startDate){
 let carry=0;const first=since&&since<=today?since:today;
 const step=Math.round((Date.parse(today)-Date.parse(first))/864e5);
 for(let j=0;j<step;j++)carry=Math.max(0,carry+dailyGoal-Number(state.study[dateAt(first,j)]||0));
 const seconds=Number(state.study[today]||0);
 return {carry,seconds,remaining:Math.max(0,dailyGoal+carry-seconds)};
}
let lastInput=Date.now(), lastTick=Date.now(), clockRunning=false,timerSeconds=0;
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
const fx=new Set(['correct','wrong','tile','tap','start','complete','match','next']);
const hapticPatterns={tap:10,tile:12,start:[20,25,20],next:15,correct:[20,30,35],wrong:[60,40,45],match:18,complete:[30,35,30,35,65]};
function tactile(kind){
 if(!state.haptics||document.hidden||recordPending||rec?.state==='recording')return;
 try{if(typeof navigator.vibrate==='function')navigator.vibrate(hapticPatterns[kind]||10);}catch{}
}

let ambient=null, fxPlayer=null, sampleElement=null, musicOn=false, musicPending=false, audioReady=false;
const standalone=Boolean(navigator.standalone||window.matchMedia?.('(display-mode: standalone)').matches);
try{const saved=localStorage.getItem('eos-music-v1');musicOn=saved===null?standalone:saved==='on';}catch{musicOn=standalone;}
function audioMode(type='playback'){
 try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type;}catch{}
}
function soundStatus(message){
 const el=document.getElementById('sound-test-status');if(el)el.textContent=message;
}
function playFailure(error){
 return error?.name==='NotAllowedError'?'iPhone chưa cho phát. Bấm nút phát lại.':'Không phát được. Kiểm tra kết nối rồi thử lại.';
}
function music(){
 const take=document.querySelector('#recordPlayback');
 if(!audioReady||!musicOn||document.hidden||surface==='welcome'||surface==='auth'||player||rec?.state==='recording'||recordPending||(take?.src&&!take.paused)){ambient?.pause();return;}
 audioMode();
 if(!ambient){ambient=new Audio('capy-lofi-v9.mp3');ambient.loop=true;ambient.preload='auto';ambient.volume=.62;}
 if(!ambient.paused||musicPending)return;
 musicPending=true;
 ambient.play().then(()=>soundStatus('Đang phát nhạc nền.')).catch(error=>{if(error?.name!=='AbortError')soundStatus(playFailure(error));}).finally(()=>{musicPending=false;});
}
function fxSound(kind,force=false){
 tactile(kind);
 if((!state.sound&&!force)||recordPending||rec?.state==='recording'||document.hidden)return;
 audioMode();
 if(!fxPlayer){fxPlayer=new Audio();fxPlayer.preload='auto';}
 const file='sfx-'+(fx.has(kind)?kind:'tap')+'.mp3';
 fxPlayer.pause();fxPlayer.src=file;
 fxPlayer.play().then(()=>{if(force)soundStatus('Đang phát thử hiệu ứng.');}).catch(error=>{if(force)soundStatus(playFailure(error));});
}
function chime(ok){fxSound(ok?'correct':'wrong');}
function enter(view,focus=false){
 surface=view;root.classList.toggle('lesson-mode',view==='lesson');
 root.classList.toggle('welcome-mode',view==='welcome'||view==='auth');
 root.classList.toggle('eos-shell',!['welcome','auth','lesson'].includes(view));
 if(focus)window.scrollTo(0,0);
 music();
}
const symbols={
 home:'<path d="M2 11.5 12 3l10 8.5" fill="none" stroke="#ff675c" stroke-width="4"/><path d="M5.5 10.5h13V21H5.5z" fill="#ffc34e"/><path d="M10 15h4v6h-4z" fill="#99602f"/>',
 review:'<path d="M4 6h16v14H4z" fill="#fdbf3d"/><path d="M3 7h18M7 4v16M17 4v16" fill="none" stroke="#c37a24" stroke-width="3"/><path d="M10 12h4v4h-4z" fill="#fff1b0"/>',
 test:'<path d="M8 4h8v4c0 4-2 6-4 6S8 12 8 8zM5 5H3c0 5 2 7 5 7m11-7h2c0 5-2 7-5 7M12 14v4m-5 2h10" fill="none" stroke="#df8c13" stroke-width="3"/>',
 remind:'<path d="M7 10a5 5 0 0 1 10 0c0 5 3 5 3 7H4c0-2 3-2 3-7ZM10 20h4" fill="none" stroke="#d6509e" stroke-width="3"/><circle cx="17.5" cy="5" r="3" fill="#f591cf"/>',
 profile:'<circle cx="12" cy="12" r="10" fill="#9b65d7"/><path d="M7 17a5 5 0 0 1 10 0M12 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" stroke="#fff" stroke-width="2" fill="none"/>',
 star:'<path d="M12 2.7 15 9l6.9 1-5 4.9 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-5-4.9L9 9Z" fill="currentColor"/>',
};
const icon=x=>'<svg viewBox="0 0 24 24" width="28" height="28" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[x]+'</svg>';
function nav(on='home'){
 const tabs=[['home','home','Lộ trình'],['review','reviewHub','Ôn tập'],['test','tests','Test'],['remind','reminder','Nhắc học'],['profile','settings','Hồ sơ']];
 return '<nav class="bottomnav" aria-label="Điều hướng chính">'+tabs.map(([i,act,label])=>'<button type="button" class="tab-btn '+(act===on?'current':'')+'" data-act="'+act+'" aria-label="'+label+'" '+(act===on?'aria-current="page"':'')+'><span class="tab-icon">'+icon(i)+'</span><span>'+label+'</span></button>').join('')+'</nav>';
}
function welcome(){
 endMedia();if(clockRunning)stopClock();session=null;enter('welcome',true);
 root.innerHTML='<section class="launch"><div class="launch-brand"><img src="capy.svg" width="210" height="190" alt="Capy đội mũ bảo hộ"><h1>English on Site</h1><p>Mỗi ngày một bước, tự tin nói tiếng Anh công trường.</p></div><div class="launch-actions">'+btn('Bắt đầu ngay','guest','','primary')+btn('Tôi đã có tài khoản','loginOpen','','outline-green')+'<p class="notice">Học ngay không cần tài khoản. Đăng nhập để đồng bộ tiến độ.</p></div></section>';
}
function clockCard(){
 const {carry,seconds,remaining}=totals(), goal=dailyGoal+carry;
 return '<section class="panel clock"><h2>Mục tiêu hôm nay</h2><strong class="metric">'+Math.floor(seconds/60)+' <small>/ '+Math.ceil(goal/60)+' phút</small></strong><progress aria-label="Mục tiêu thời gian hôm nay" max="'+goal+'" value="'+Math.min(goal,seconds)+'"></progress><p class="notice">'+(carry?'75 phút + '+Math.ceil(carry/60)+' phút học bù. ':'75 phút mỗi ngày. ')+(remaining?'Còn '+Math.ceil(remaining/60)+' phút.':'Đã đủ mục tiêu hôm nay.')+' Học dư không trừ vào ngày mai.</p></section>';
}
function home(scroll=false){
 if(surface==='lesson')endMedia();
 if(clockRunning)stopClock();session=null;enter('home',scroll);
 const stagesDone=LESSONS.slice(0,WORK_STAGES).map((l,i)=>blocks.filter((_,k)=>blockDone(i,k)).length);
 const nextStage=Math.max(0,stagesDone.findIndex(n=>n<blocks.length));
 const i=activeStage??(stagesDone.every(n=>n===blocks.length)?WORK_STAGES-1:nextStage), a=LESSONS[i];
 const next=blocks.findIndex((_,k)=>!blockDone(i,k));
 const streak=streakInfo();
 const mark=[0,-1,1,0];
 root.innerHTML=nav()+'<section class="roadmap" aria-label="Lộ trình học"><div class="path-stats"><button class="path-cap" data-act="settings" aria-label="Hồ sơ"><img src="capy.svg" width="50" height="47" alt=""></button><span aria-label="Giọng Anh Úc">🇦🇺 <b>EN–AU</b></span><button class="streak-chip '+(streak.todayDone?'streak-kept':'')+'" data-act="streak" aria-label="Chuỗi học '+streak.current+' ngày">🔥 <b>'+streak.current+'</b></button><span title="Tổng bài nhỏ đã hoàn tất">⭐ <b>'+stagesDone.reduce((a,b)=>a+b,0)+'/20</b></span></div><div class="path-banner"><span>CHẶNG '+(i+1)+' / '+WORK_STAGES+'</span><h1>'+esc(a.title)+'</h1><p>'+esc(a.goal)+'</p><small>4 bài nhỏ · Công trường xen đời sống</small></div><div class="stagepick" aria-label="Chọn chặng">'+LESSONS.slice(0,WORK_STAGES).map((l,j)=>btn(String(j+1),'stage','data-i="'+j+'" aria-label="Chặng '+(j+1)+': '+esc(l.title)+'" aria-pressed="'+(i===j)+'"',i===j?'chosen':'')).join('')+'</div><div class="lesson-path"><img class="path-guide" src="capy.svg" width="136" height="124" alt=""><ol class="path-nodes">'+blocks.map(({name,glyph},j)=>{
   const done=blockDone(i,j),target=j===next,resume=!!blockState(i,j)?.idx&&!done;
   const classic=blockState(i,j)?.schema===1&&resume;
   const count=mixedSteps(i,j,classic).filter(x=>!extras.has(x.type)).length;
   return '<li class="path-step bend-'+(mark[j]+1)+'">'+(target?'<span class="speech-tag">'+(resume?'HỌC TIẾP':'BẮT ĐẦU')+'</span>':'')+'<button type="button" class="path-node '+(done?'path-done':target?'path-next':'')+'" data-act="mixed" data-i="'+i+'" data-mini="'+j+'" aria-label="Bài '+(j+1)+': '+esc(name)+' · '+count+' bài tập'+(done?' · Đã hoàn tất':resume?' · Học tiếp':'')+'">'+(done?'✓':target?icon('star'):glyph)+'</button><b>'+(j+1)+'. '+esc(name)+'</b></li>';
  }).join('')+'</ol></div></section><div class="path-goal">'+clockCard()+'</div>'+historyPanel();
}
const bankById=new Map(LESSONS.flatMap((_,i)=>Object.keys(tracks).flatMap(t=>steps(i,t).filter(x=>isScored(x.type)).map(x=>[x.kid,x]))));
function mistakes(){
 return Object.entries(state.mistakes||{}).filter(([id,info])=>bankById.has(id)&&Number.isFinite(info?.at)).sort((a,b)=>b[1].at-a[1].at);
}
function rememberMistake(st,ok){
 if(!st.kid||!bankById.has(st.kid)||st.type==='vocab'||st.type==='match')return;
 state.mistakes??={};
 if(ok){if(!(st.kid in state.mistakes))return;delete state.mistakes[st.kid];}
 else{
  state.mistakes[st.kid]={at:Date.now()};
  const pending=mistakes();
  for(const [id] of pending.slice(100))delete state.mistakes[id];
 }
 store();
}
function reviewHub(){
 if(clockRunning)stopClock();session=null;enter('review',true);const items=due(), queued=Object.values(state.queue),wrong=mistakes().length;
 root.innerHTML=nav('reviewHub')+'<section class="panel app-pane"><span class="tag">ÔN TẬP</span><h1>Ôn cùng Capy</h1><div class="review-cards"><article><h2>Sửa lỗi đã gặp</h2><p>'+wrong+' câu nghe, đọc, viết hoặc ngữ pháp cần ôn lại.</p>'+btn('Sửa lỗi','repair',wrong?'':'disabled','primary')+'</article><article><h2>Ôn nhanh 5 câu</h2><p>Trộn công trường và đời sống khi chỉ có vài phút.</p>'+btn('Luyện nhanh','quick','','primary')+'</article><article><h2>Từ vựng đến hạn</h2><p>'+items.length+' từ'+(items.length?' cần ôn hôm nay.':queued.length?' · Sớm nhất '+esc(displayDate(queued.map(x=>x.when).sort()[0]))+'.':' · Chưa có từ cần ôn.')+'</p>'+btn('Ôn từ','review',items.length?'':'disabled')+'</article></div><p class="notice space">Danh sách lỗi lưu trên thiết bị này. Trả lời đúng để bỏ câu khỏi danh sách.</p></section>';
}
function startPractice(mode){
 const ids=mistakes().map(([id])=>id), first=ids.slice(0,mode==='repair'?8:2);
 const theme=activeStage??Math.max(0,LESSONS.slice(0,WORK_STAGES).findIndex((_,i)=>!oldStageDone(i)));
 const aim=mode==='repair'?first: first.concat([theme,DAILY_STAGE].flatMap((i,index)=>
  ['listen','grammar','reading','dictation','fill'].map((kind,j)=>{
   const t=kind==='listen'||kind==='dictation'?'listening':kind==='fill'?'writing':kind;
   const q=steps(i,t).filter(o=>isScored(o.type)&&(kind!=='listen'&&kind!=='dictation'||o.type===kind));
   return q[(Number(day().slice(-2))+index+j)%q.length]?.kid;
  })));
 let list=[...new Set(aim)].filter(x=>bankById.has(x));
 if(mode==='quick'){
  const front=first.slice(),rest=list.filter(x=>!front.includes(x)), daily=rest.filter(x=>x.startsWith(DAILY_STAGE+':')), work=rest.filter(x=>!x.startsWith(DAILY_STAGE+':'));
  list=[...front];let turn=list.some(x=>x.startsWith(DAILY_STAGE+':'))?work:daily;
  while(list.length<5&&(daily.length||work.length)){const next=turn.shift();if(next)list.push(next);turn=turn===daily?work:daily;}
 }
 if(!list.length)return;
 window.scrollTo(0,0);
 session={i:theme,t:mode,steps:list.map(x=>({...bankById.get(x)})),good:0};
 idx=0;restart();beginClock();draw();
}
function settings(){
 if(clockRunning)stopClock();session=null;enter('settings',true);
 root.innerHTML=nav('settings')+'<section class="panel app-pane"><span class="tag">HỒ SƠ</span><h1>Tài khoản và âm thanh</h1>'+btn('Quản lý tài khoản','account','','primary')+'<h2 class="space">Âm thanh</h2><label class="switch-row"><span><b>Nhạc nền</b><small>Nhạc nhẹ, tự dừng khi nghe mẫu hoặc thu âm.</small></span><input id="music-toggle" data-toggle="music" type="checkbox" '+(musicOn?'checked':'')+'></label><label class="switch-row"><span><b>Hiệu ứng âm thanh</b><small>Âm báo chọn, đúng, sai và hoàn tất bài.</small></span><input id="sfx-toggle" data-toggle="sfx" type="checkbox" '+(state.sound?'checked':'')+'></label><label class="switch-row"><span><b>Phản hồi rung</b><small>'+(typeof navigator.vibrate==='function'?'Rung khi chạm, đúng, sai và hoàn thành.':'Thiết bị web này không hỗ trợ API rung; vẫn có hiệu ứng hình ảnh.')+'</small></span><input data-toggle="haptics" type="checkbox" '+(state.haptics?'checked':'')+'></label><div class="sound-tests"><h2>Thử loa</h2><div class="actions">'+btn('Phát nhạc','musicTest')+btn('Đúng','fxTest')+btn('Sai','fxWrong')+btn('Hoàn tất','fxComplete')+btn('Thử giọng mẫu','sampleTest')+'</div><p class="notice space" role="status" id="sound-test-status"></p></div></section>'+historyPanel();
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
 session=null;if(clockRunning)stopClock();enter('tests',true);
 const plan=testPlan(), upcoming=plan.runs.find(x=>!x.due), missed=plan.runs.filter(x=>x.due&&!x.result).slice(-3).reverse(), recent=Object.entries(state.testResults).sort(([a],[b])=>b.localeCompare(a)).slice(0,7);
 root.innerHTML=nav('tests')+'<section class="panel app-pane"><h1>Lịch kiểm tra</h1><p>Bài kiểm tra 15 câu về đọc, nghe và ngữ pháp qua 5 tình huống. Lịch theo giờ địa phương trên thiết bị.</p><form id="testConfig" class="testform"><label>Ngày bắt đầu<input name="date" type="date" value="'+esc(plan.start)+'" required></label><label>Chu kỳ<select name="cadence"><option value="3" '+(plan.interval===3?'selected':'')+'>Mỗi 3 ngày</option><option value="7" '+(plan.interval===7?'selected':'')+'>Hằng tuần</option></select></label><label>Giờ kiểm tra<input name="time" type="time" value="'+esc(state.testTime)+'" required></label><button class="btn primary">Lưu lịch</button></form></section><section class="panel space"><h2>Mốc tiếp theo</h2><p>'+ (upcoming?displayDate(upcoming.date)+' lúc '+esc(state.testTime):'Chưa có lịch.')+'</p><div class="actions">'+btn('Làm bài thử','practice')+'</div>'+(missed.length?'<h3 class="space">Đến hạn hoặc chưa làm</h3>'+missed.map(x=>'<div class="row space"><span>'+displayDate(x.date)+' · '+esc(state.testTime)+'</span>'+btn('Làm bài','scheduled','data-track="'+esc(x.key)+'"','primary')+'</div>').join(''):'')+'</section><section class="panel space"><h2>Kết quả</h2>'+(recent.length?recent.map(([k,r])=>'<p>'+displayDate(k.slice(0,10))+' · '+esc(k.slice(11,16))+(k.includes('#practice')?' · Bài thử':'')+' · '+r.good+'/'+r.count+'</p>').join(''):'<p>Chưa có bài kiểm tra hoàn thành.</p>')+'</section>';
}
function startTest(key){
 window.scrollTo(0,0);
 const seed=key?[...key].reduce((n,ch)=>n+ch.charCodeAt(0),0):Math.floor(Math.random()*10000);
 const questions=BANK.slice(0,WORK_STAGES).flatMap((_,i)=>['reading','grammar','listening'].map((t,j)=>{const q=steps(i,t).filter(x=>x.options);return q[(seed+i+j)%q.length];}));
 session={i:0,t:'test',testKey:key||day()+'@'+new Date().toTimeString().slice(0,5)+'#practice',steps:questions,good:0};idx=0;restart();beginClock();draw();
}
function account(from='settings',mode='login'){
 if(clockRunning)stopClock();session=null;afterAuth=from;enter('auth',true);
 root.innerHTML='<section class="auth-page"><div class="auth-top">'+btn('‹','authBack','aria-label="Quay lại"','exit')+'<span>English on Site</span></div><div id="account-box"><h1>Đăng nhập</h1><p>Đang mở biểu mẫu…</p></div></section>';
 const box=document.querySelector('#account-box');box.dataset.mode=mode;
 if(window.EOSAccount)window.EOSAccount.draw(box);
}
const restart=()=>{answered=false;result=null;selected=[];matched=[];pairLeft=null;optionPick=null;flashIndex=0;flashOpen=false;};
function start(i,t){window.scrollTo(0,0);session={i,t,steps:t==='review'?due().map(x=>({type:'vocab',...x,review:true})):steps(i,t),good:0};idx=0;restart();beginClock();draw();}
const labels={reading:'Đọc tình huống',learn:'Thẻ từ',grammar:'Ngữ pháp',vocab:'Chọn từ tiếng Anh',order:'Xếp câu',match:'Nối cặp',fill:'Điền từ',fix:'Sửa lỗi',work:'Áp dụng vào việc',listen:'Nghe chọn ý',dictation:'Nghe và xếp câu',role:'Nghe mẫu và luyện nói',warmup:'Khởi động · 3 phút',retake:'Nói lại · 4 phút'};
function wordsOf(st){
 return String(st.answer||'').trim().split(/\s+/).map(w=>w.replace(/^[“"([{]+|[,.!?;:”"\])}]+$/g,'')).filter(Boolean);
}
function shuffledWords(st,words){
 const options=words.map((_,j)=>j);
 let seed=[...(st.kid||st.answer)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,2166136261);
 for(let i=options.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=seed%(i+1);[options[i],options[j]]=[options[j],options[i]];
 }
 if(options.length>1&&options.every((j,i)=>words[j]===words[i]))options.push(options.shift());
 return options;
}
function listenWordBank(st){
 const words=wordsOf(st), order=shuffledWords(st,words);
 const item=(j,on)=>btn(words[j],'tile','data-j="'+j+'" aria-label="'+esc(words[j]+(on?', bỏ khỏi câu':', thêm vào câu'))+'" '+(answered?'disabled':''),on?'word-chip chosen':'word-chip');
 return '<section class="listen-tiles" aria-label="Xếp các từ thành câu"><div id="words-selected" class="answer-lanes" aria-label="Câu đang xếp">'+
 (selected.length?selected.map(j=>item(j,true)).join(''):'<span class="lane-placeholder">Câu của bạn sẽ hiện ở đây</span>')+
 '</div><div id="words-options" class="word-bank" aria-label="Các từ có sẵn">'+order.map(j=>selected.includes(j)?'<span class="word-chip-placeholder" aria-hidden="true">'+esc(words[j])+'</span>':item(j,false)).join('')+'</div></section>';
}
function updateListenWordBank(st){
 const node=root.querySelector('.listen-tiles'), check=root.querySelector('[data-act=orderCheck]');
 if(node)node.outerHTML=listenWordBank(st);
 if(check)check.disabled=selected.length!==wordsOf(st).length;
}
function draw(){
 enter('lesson');
 const s=session, st=s.steps[idx], unit=st?.origin??s.i,a=LESSONS[unit];
 if(st?.type==='vocab')st.options=vocabChoices(st.answer);
 if(st?.type==='fill'||st?.type==='fix')st.options=closedChoices(st,unit);
 if(!st){stopClock();const first=recordLessonDay(),chain=streakInfo();fxSound('complete');if(s.t==='mixed'){saveMixed(true);}else if(s.t==='test'&&s.testKey){state.testResults[s.testKey]={good:s.good,count:s.steps.length};store();}else if(!['review','test','repair','quick'].includes(s.t)){state.done[s.i+'-'+s.t]=true;store();}root.innerHTML='<section class="panel session"><span class="tag">HOÀN TẤT</span><div class="completion-mascot"><img src="capy.svg" alt="" width="138" height="126"></div><h1>Phiên học đã xong!</h1><div class="streak-celebrate"><strong>🔥 '+chain.current+' ngày liên tiếp</strong><span>'+(first?'Bạn vừa giữ chuỗi hôm nay!':'Tiếp tục phát huy!')+'</span>'+streakWeek(chain)+'</div><p>'+(s.steps.some(x=>isScored(x.type))?'Đúng '+s.good+'/'+s.steps.filter(x=>isScored(x.type)).length+' bài có chấm. ':'Đã làm xong '+(s.t==='mixed'?s.steps.filter(x=>!extras.has(x.type)).length:practiceCount(s.i,s.t))+' bài thực hành. ')+''+(s.t==='review'?'Từ còn sai sẽ xuất hiện lại ngày mai.':'Mở bài kế tiếp khi bạn sẵn sàng.')+'</p><div class="actions">'+btn(['repair','quick'].includes(s.t)?'Về ôn tập':'Về lộ trình',['repair','quick'].includes(s.t)?'reviewHub':'home','','primary')+'</div></section>';return;}

 const audioButtons=voiceBubble('listen','Nghe câu này');
 const option=(label,j)=>btn(label,'choose','data-j="'+j+'" aria-pressed="'+(optionPick===j)+'" '+(answered?'disabled':''),answered&&j===0?'ok':optionPick===j?(answered?'wrong chosen':'chosen'):'');
 let html='';
 switch(st.type){
 case 'learn': {
  const terms=allTerms(s.i),[word,meaning,note]=terms[flashIndex];
  html='<p>Chạm thẻ để lật Anh–Việt.</p><div class="flash-deck"><div class="flash-count" id="flashCount">THẺ '+(flashIndex+1)+' / '+terms.length+'</div><button type="button" class="flash-card '+(flashOpen?'flipped':'')+'" data-act="flip" aria-pressed="'+flashOpen+'" aria-label="'+esc((flashOpen?'Tiếng Anh: '+word:'Tiếng Việt: '+meaning)+'. Chạm để lật thẻ.')+'"><span class="flash-inner"><span class="flash-face flash-front" aria-hidden="'+flashOpen+'"><span class="flash-label">TIẾNG VIỆT</span><strong>'+esc(meaning)+'</strong><span class="flash-hint">↻ Chạm để lật</span></span><span class="flash-face flash-back" lang="en-AU" aria-hidden="'+(!flashOpen)+'"><span class="flash-label" lang="vi">TIẾNG ANH</span><strong>'+esc(word)+'</strong><span class="flash-hint" lang="vi">↻ Chạm để lật</span></span></span></button><p class="flash-note" '+(flashOpen?'':'hidden')+'>'+esc(note)+'</p><div class="flash-nav">'+btn('‹ Thẻ trước','flashPrev',flashIndex===0?'disabled':'')+btn('Thẻ sau ›','flashNext',flashIndex>=terms.length-1?'disabled':'')+'</div></div>';break;
 }

 case 'grammar': html='<div class="tip">'+esc(a.rule)+'</div><p>Dành 5 phút tự đặt hai câu: một câu về việc đã xong và một câu về bước tiếp theo. Sau đó làm bài kiểm tra.</p>';break;
 case 'vocab': html='<p>Chọn 1 trong 4 đáp án tiếng Anh phù hợp.</p><div class="card big">'+esc(st.prompt)+'</div><div class="stack space vocab-options" lang="en-AU" aria-label="Bốn đáp án">'+vocabOrder(st).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'fill': html='<p>Chọn từ hoặc cụm từ điền vào chỗ trống.</p>'+(fillHints[st.prompt]?'<p class="notice">'+esc(fillHints[st.prompt])+'</p>':'')+'<div class="card big gap-card" id="fillPreview" lang="en-AU">'+gapMarkup(st,optionPick)+'</div><div class="stack space vocab-options" lang="en-AU" aria-label="Bốn đáp án">'+vocabOrder(st).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'fix': html='<p>Chọn cách sửa đúng mà vẫn giữ nguyên ý.</p><div class="card big" lang="en-AU">'+esc(st.prompt)+'</div><div class="stack space vocab-options" lang="en-AU" aria-label="Bốn cách viết">'+vocabOrder(st).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'order': {
 const w=st.answer.split(' ');let order=w.map((_,j)=>j).sort((j,k)=>((j*17+9)%w.length)-((k*17+9)%w.length));if(order.every((j,k)=>j===k))order.reverse();
 html='<p>Bấm các từ theo đúng thứ tự. Bấm lại một từ đã chọn để bỏ.</p><div class="tiles actions" aria-label="Câu đã xếp">'+selected.map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':''),'chosen')).join('')+'</div><div class="actions">'+order.filter(j=>!selected.includes(j)).map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':'') )).join('')+'</div>';break;}
 case 'match': html='<p>Chọn một cụm tiếng Anh, rồi chọn nghĩa tiếng Việt tương ứng.</p><div class="grid"><div class="stack">'+st.pairs.map(([w],j)=>btn(w,'lhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':pairLeft===j?'chosen':'')).join('')+'</div><div class="stack">'+mix(st.pairs.map((_,j)=>j),1).map(j=>btn(st.pairs[j][1],'rhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':'')).join('')+'</div></div>';break;
 case 'reading': html='<div class="tip" lang="en-AU">'+esc(st.passage)+'</div><p lang="en-AU">'+esc(st.prompt)+'</p><div class="stack space">'+mix(st.options.map((_,j)=>j),idx+s.i+1).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'listen': html='<p>Nghe câu và chọn ý đúng.</p>'+audioButtons+'<div class="stack space">'+mix(st.options.map((_,j)=>j),s.i%3).map(j=>option(st.options[j],j)).join('')+'</div>';break;
 case 'dictation': html='<p>Nghe câu rồi chạm các thẻ từ theo đúng thứ tự. Chạm lại một thẻ để bỏ.</p>'+audioButtons+listenWordBank(st);break;
 case 'work': {
 const k=unit+'-writing-'+st.n;
 html='<p>'+esc(st.prompt)+'</p><label for="note">Bản nháp của bạn</label><textarea id="note" data-note="'+k+'">'+esc(state.notes[k])+'</textarea><details class="tip"><summary>Xem câu mẫu và cách tự kiểm</summary><p lang="en-AU">'+esc(st.model)+'</p><p>'+esc(st.why)+'</p></details>';break;}
 case 'warmup': html='<p>Nhìn 3 ý: tình hình hiện tại, điều cần xác nhận, bước tiếp theo. Nói 30–60 giây theo tình huống sau mà không đọc mẫu.</p><div class="tip">'+esc(a.drill)+'</div><p lang="en-AU">'+esc(a.starter)+'</p>';break;
 case 'retake': html='<p>Nói lại câu trả lời không nhìn mẫu. Tự kiểm ba điểm: mình nói rõ vấn đề chưa, đã chốt ai làm gì chưa, có nhắc mốc giờ không?</p><label for="note">Hai lỗi cần nhớ</label><textarea id="note" data-note="'+s.i+'">'+esc(state.notes[s.i])+'</textarea>';break;
 case 'role': {
 const k=unit+'-speaking-'+st.n;
 html='<p><strong>Tình huống '+(st.n+1)+'/3:</strong> '+esc(st.prompt)+'</p>'+voiceBubble('starter',st.starter)+'<div class="recordbox">'+btn('🎙 Nhấn để nói','record','','record-btn')+'<p role="status" id="recordStatus" class="notice">Thu tối đa 60 giây để tự nghe lại. Không gửi bản thu lên mạng.</p><audio id="recordPlayback" playsinline controls preload="metadata" hidden></audio><button type="button" class="btn record-replay" data-act="playRecording" hidden>▶ Nghe lại bản thu</button></div><details class="tip"><summary>Câu hỏi tiếp theo và câu mẫu</summary><p lang="en-AU">'+esc(st.follow)+'</p>'+btn('🔊 Nghe câu hỏi','speak','data-part="follow" data-speed="1"')+'<p class="space" lang="en-AU">'+esc(st.model)+'</p>'+btn('🔊 Nghe câu mẫu','speak','data-part="model" data-speed="1"')+'</details><div class="actions">'+btn('Sao chép để luyện với Wiu','copy')+'</div><p role="status" id="copyStatus"></p><label for="note">Điều muốn sửa khi nói lại</label><textarea id="note" data-note="'+k+'">'+esc(state.notes[k])+'</textarea>' ;break;}
 }
 const feedback=result?'<div role="status" class="feedback capy-feedback '+(result.ok?'':'wrong')+'"><img src="capy.svg" alt="" width="43" height="40"><div><b>'+(result.ok?'Capy: Tốt lắm!':'Capy: Chưa đúng, xem cách sửa nhé.')+'</b><p>'+esc(result.text)+'</p>'+(!result.ok&&result.your?'<p><strong>Bạn trả lời:</strong> '+esc(result.your)+'</p>':'')+(result.meaning?'<p><strong>Nghĩa:</strong> '+esc(result.meaning)+'</p>':'')+(result.why?'<p><strong>Vì sao:</strong> '+esc(result.why)+'</p>':'')+'</div></div>':'';
 const gate=isScored(st.type), choice=Boolean(st.options);
 const next=btn(idx===s.steps.length-1?'Hoàn tất':'Tiếp tục','next',gate&&!answered?'disabled':'','primary');
 const check=answered||!gate||st.type==='match'?next:choice?btn('Kiểm tra','choiceCheck',optionPick===null?'disabled':'','primary')
  :btn('Kiểm tra','orderCheck',selected.length===(st.type==='dictation'?wordsOf(st):st.answer.split(' ')).length?'':'disabled','primary');
 root.innerHTML='<section class="session practice-screen"><div class="bar">'+btn('×','home','aria-label="Thoát bài học"','exit')+'<progress aria-label="Tiến độ phiên" max="'+s.steps.length+'" value="'+(idx+Number(answered))+'"></progress><span class="counter">'+(idx+1)+'/'+s.steps.length+'</span></div><article class="prompt-sheet"><div class="row"><span class="tag sun">'+(s.t==='review'?'Ôn đến hạn':s.t==='test'?'Kiểm tra':s.t==='repair'?'Sửa lỗi':s.t==='quick'?'Ôn nhanh':s.t==='mixed'?'Bài '+(s.k+1)+' · '+blocks[s.k].name:tracks[s.t][1])+'</span><span class="muted">'+(s.t==='review'?'Từ sai':s.t==='test'?'Tổng hợp 5 chặng công trường':esc(a.title))+'</span></div><p id="active-clock" class="notice"></p><h2 class="space">'+labels[st.type]+'</h2>'+html+'</article><footer class="exercise-dock '+(result?(result.ok?'dock-ok':'dock-wrong'):'')+'">'+feedback+'<div class="dock-actions">'+check+'</div></footer></section>';setClock();

}
function grade(st,value,isCorrect){
 if(answered)return;
 stopVoice();
 const term=st.type==='fill'&&allTerms(st.origin??session.i).find(x=>reviewId(x[0])===reviewId(st.answer));
 const revisit=st.type==='vocab'||Boolean(term);
 if(revisit){
   const k=reviewId(st.answer);
   if(isCorrect&&st.review) delete state.queue[k];
   else if(!isCorrect) state.queue[k]={answer:st.answer,prompt:term?term[1]:st.prompt,when:day(1)};
   store();
 }
 rememberMistake(st,isCorrect);
 answered=true;if(isCorrect)session.good++;chime(isCorrect);
 const savedNote=st.review?allTerms(0).concat(...LESSONS.slice(1).map((_,i)=>allTerms(i+1))).find(([w])=>norm(w)===norm(st.answer))?.[2]:null;
 result={ok:isCorrect,value,your:value||st.options?.[st.pick],text:isCorrect?'Đúng rồi!':'Đáp án đúng: '+(st.options?st.options[0]:st.answer)+(revisit?' · Đã thêm vào ôn ngày mai.':''),meaning:st.meaning||(st.type==='vocab'?st.prompt:''),why:st.why||savedNote||((st.review&&!isCorrect)?'Đọc lại cụm trong ngữ cảnh và thử điền lại vào lần ôn tới.':'')};
 draw();root.querySelector('[data-act=next]')?.focus({preventScroll:true});
}
function voiceBubble(part,label){
 return '<div class="voice-scene"><img src="capy.svg" alt="" width="108" height="98"><div class="voice-bubble">'+btn('▶ '+label,'speak','data-part="'+part+'" data-speed="1"','voice-main')+btn('Nghe chậm','speak','data-part="'+part+'" data-speed="0.78"','voice-slow')+'</div></div><p class="notice voice-label" id="voiceHint" role="status">Âm mẫu AI · Anh Úc</p>';
}
let player=null, rec=null, stream=null, capTimer=null, clipUrl=null, mediaSeq=0, playSeq=0, recordPending=false;
function stopVoice(){
 ++playSeq;
 if(player){player.onended=player.onerror=player.onplaying=null;player.pause();player=null;}
}
function closeRecording(){
 ++mediaSeq;recordPending=false;clearTimeout(capTimer);capTimer=null;
 if(rec?.state==='recording'){rec.onstop=null;rec.stop();}
 rec=null;stream?.getTracks().forEach(t=>t.stop());stream=null;
 const out=document.querySelector('#recordPlayback');
 if(out?.src){out.onpause=out.onended=null;out.pause();out.removeAttribute('src');}
 if(clipUrl){URL.revokeObjectURL(clipUrl);clipUrl=null;}
 audioMode();
}
function endMedia(){stopVoice();closeRecording();}
function speak(t,rate){
 if(!t)return;
 const el=document.querySelector('#voiceHint')||document.querySelector('#sound-test-status');
 const say=s=>{if(el)el.textContent=s;};
 const file=typeof AU_AUDIO!=='undefined'?AU_AUDIO[t]:null;
 if(!file){say('Chưa có clip cho câu này.');return;}
 if(rec?.state==='recording'||recordPending){say('Dừng thu âm trước khi nghe câu mẫu.');return;}
 const take=document.querySelector('#recordPlayback');
 take?.pause();stopVoice();fxPlayer?.pause();audioMode();
 if(!sampleElement){sampleElement=new Audio();sampleElement.preload='auto';sampleElement.playsInline=true;}
 const current=player=sampleElement, seq=playSeq;music();
 current.src=file;current.playbackRate=Number(rate)||1;
 say('Đang chuẩn bị giọng mẫu…');
 const fail=error=>{if(player===current&&seq===playSeq){player=null;say(playFailure(error));music();}};
 current.onended=()=>{if(seq===playSeq){player=null;say('Âm mẫu AI · Anh Úc');music();}};
 current.onerror=fail;
 current.onplaying=()=>{if(seq===playSeq)say('Đang phát · Anh Úc'+(current.playbackRate<1?' · tốc độ chậm':''));};
 current.play().then(()=>{if(seq===playSeq&&player===current&&!current.paused)current.onplaying?.();}).catch(fail);
}
function replayRecording(){
 const out=document.querySelector('#recordPlayback'),msg=document.querySelector('#recordStatus');
 if(!out?.src||!msg)return;
 if(!out.paused){out.pause();msg.textContent='Đã tạm dừng bản thu.';return;}
 stopVoice();fxPlayer?.pause();ambient?.pause();audioMode();
 if(out.ended)out.currentTime=0;
 out.play().then(()=>msg.textContent='Đang phát bản thu của bạn.').catch(error=>{msg.textContent=playFailure(error);});
}
async function toggleRecord(button){
 const msg=document.querySelector('#recordStatus'), out=document.querySelector('#recordPlayback'), replay=document.querySelector('.record-replay');
 if(!msg||!out)return;
 if(rec?.state==='recording'){clearTimeout(capTimer);rec.stop();return;}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
  msg.textContent='Máy không thu âm được ở chế độ này. Bạn vẫn có thể nghe câu mẫu và nói lại.';return;
 }
 stopVoice();closeRecording();fxPlayer?.pause();recordPending=true;music();audioMode('play-and-record');
 const seq=mediaSeq;out.hidden=true;if(replay)replay.hidden=true;button.disabled=true;msg.textContent='Đang xin quyền mic…';
 try{
  const input=await navigator.mediaDevices.getUserMedia({audio:true});
  if(seq!==mediaSeq||!button.isConnected){input.getTracks().forEach(t=>t.stop());return;}
  stream=input;
  const supported=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(m=>MediaRecorder.isTypeSupported?.(m));
  const r=rec=supported?new MediaRecorder(stream,{mimeType:supported}):new MediaRecorder(stream),chunks=[];
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  r.onerror=()=>{closeRecording();music();msg.textContent='Không thu được. Bạn có thể thử lại.';button.textContent='🎙 Nhấn để nói';button.disabled=false;};
  r.onstop=()=>{
   stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null;clearTimeout(capTimer);audioMode();music();
   if(seq!==mediaSeq||!out.isConnected)return;
   button.textContent='🎙 Thu lại';
   if(!chunks.length){msg.textContent='Chưa thu được âm thanh. Bạn thử lại nhé.';return;}
   clipUrl=URL.createObjectURL(new Blob(chunks,{type:chunks[0].type||r.mimeType}));
   out.onplay=()=>{stopVoice();ambient?.pause();};
   out.onpause=out.onended=music;
   out.onerror=()=>{msg.textContent='Bản thu này không phát được. Bấm Thu lại để thử một đoạn mới.';};
   out.src=clipUrl;out.hidden=false;if(replay)replay.hidden=false;
   msg.textContent='Đã thu xong. Bấm Nghe lại bản thu.';
  };
  r.start();recordPending=false;button.textContent='■ Dừng thu âm';msg.textContent='Đang thu… Bấm dừng khi đã nói xong.';
  capTimer=setTimeout(()=>{if(r.state==='recording')r.stop();},60000);
 }catch{
  if(seq===mediaSeq){closeRecording();music();msg.textContent='Không mở được mic. Kiểm tra quyền mic hoặc nói lại không cần thu.';}
 }finally{button.disabled=false;}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopVoice();fxPlayer?.pause();document.querySelector('#recordPlayback')?.pause();if(rec?.state==='recording')rec.stop();}
 music();
});
function remind(){
 if(clockRunning)stopClock();session=null;enter('reminder',true);const next=day(1);root.innerHTML=nav('reminder')+'<section class="panel app-pane"><h1>Nhắc học</h1><p>Chọn giờ Việt Nam cho 5 ngày. Tải tệp lịch và nhập vào Google Calendar hoặc Lịch trên điện thoại. Web không tự gửi thông báo khi đã đóng.</p><form id="reminderForm"><label for="startDate">Ngày bắt đầu</label><input type="date" id="startDate" value="'+esc(state.reminder.date||next)+'" required>'+Object.entries(reminderSlots).map(([t,[icon,nam,min,desc]])=>'<label for="'+t+'">'+icon+' '+nam+' · '+min+' · '+desc+'</label><input type="time" id="'+t+'" value="'+esc(state.reminder[t])+'" required>').join('')+'<div class="actions"><button class="btn primary">Tải lịch nhắc (.ics)</button></div></form><p id="reminderStatus" role="status" class="space"></p></section>';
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
 const {act,j,i,track,speed,part,mini}=b.dataset;
 audioReady=true;if(!recordPending&&rec?.state!=='recording'&&act!=='record')audioMode();
 const st=session?.steps[idx], a=session&&LESSONS[st?.origin??session.i];
 switch(act){
 case 'streak':fxSound('tap');streakScreen();break;
 case 'home': case 'guest': fxSound('tap');home(true);break;
 case 'loginOpen':fxSound('tap');account('welcome','login');break;
 case 'authBack':if(afterAuth==='welcome')welcome();else settings();break;
 case 'reviewHub':fxSound('tap');reviewHub();break;
 case 'repair':case 'quick':fxSound('start');startPractice(act);break;
 case 'settings':fxSound('tap');settings();break;
 case 'stage':activeStage=Number(i);fxSound('tile');home(false);break;
 case 'reminder':fxSound('tap');remind();break;
 case 'tests':fxSound('tap');tests();break;
 case 'practice':fxSound('start');startTest(null);break;
 case 'scheduled':fxSound('start');if(testPlan().runs.some(x=>x.key===track&&x.due))startTest(track);break;
 case 'sound':state.sound=!state.sound;store();b.textContent=state.sound?'🔊 Bật âm':'🔇 Tắt âm';if(state.sound)chime(true);break;
 case 'account':fxSound('tap');account();break;
 case 'mixed':fxSound('start');beginMixed(Number(i),Number(mini));break;
 case 'start':fxSound('start');start(Number(i),track);break;
 case 'review':fxSound('start');start(0,'review');break;
 case 'next':endMedia();if(idx+1<session.steps.length)fxSound('next');idx++;if(idx<session.steps.length)saveMixed();restart();draw();window.scrollTo(0,0);root.querySelector('h2')?.setAttribute('tabindex','-1');root.querySelector('h2')?.focus({preventScroll:true});break;
 case 'flip':{
  fxSound('tile');flashOpen=!flashOpen;const [word,meaning]=allTerms(session.i)[flashIndex];
  b.classList.toggle('flipped',flashOpen);b.setAttribute('aria-pressed',String(flashOpen));
  b.setAttribute('aria-label',(flashOpen?'Tiếng Anh: '+word:'Tiếng Việt: '+meaning)+'. Chạm để lật thẻ.');
  b.querySelector('.flash-front').setAttribute('aria-hidden',String(flashOpen));
  b.querySelector('.flash-back').setAttribute('aria-hidden',String(!flashOpen));
  root.querySelector('.flash-note').hidden=!flashOpen;break;
 }
 case 'flashPrev':case 'flashNext':flashIndex=Math.max(0,Math.min(allTerms(session.i).length-1,flashIndex+(act==='flashNext'?1:-1)));flashOpen=false;fxSound('tile');draw();root.querySelector('.flash-card')?.focus({preventScroll:true});break;
 case 'tile':{
   if(!player)fxSound('tile');else tactile('tile');const n=Number(j);
   selected=selected.includes(n)?selected.filter(x=>x!==n):[...selected,n];
   if(st.type==='dictation'){
    const fromKeyboard=e.detail===0;
    updateListenWordBank(st);
    if(fromKeyboard)root.querySelector('.listen-tiles button[data-j="'+n+'"]')?.focus({preventScroll:true});
   }else draw();
   break;
 }
 case 'orderCheck':{const words=st.type==='dictation'?wordsOf(st):st.answer.split(' ');const v=selected.map(n=>words[n]).join(' ');grade(st,v,norm(v)===norm(st.answer));break;}
 case 'lhs':fxSound('tile');pairLeft=Number(j);result=null;draw();break;
 case 'rhs':{
 const n=Number(j);if(pairLeft===null){result={ok:false,text:'Chọn cụm tiếng Anh trước.'};draw();break;}
 const ok=n===pairLeft;fxSound(ok?'match':'wrong');if(ok){matched.push(n);if(matched.length===st.pairs.length){answered=true;session.good++;}}
 else {const [answer,prompt]=st.pairs[pairLeft];state.queue[reviewId(answer)]={answer,prompt,when:day(1)};store();}
 const [word,meaning,why]=st.pairs[pairLeft];result={ok,text:ok?(answered?'Đã nối đúng toàn bộ!':'Đúng cặp rồi!'):'Đáp án đúng: '+word+' · Đã lưu để mai ôn.',meaning:ok?'':meaning,why:ok?'':why};pairLeft=null;draw();break;}
 case 'choose':{
   fxSound('tile');optionPick=Number(j);
   for(const c of root.querySelectorAll('[data-act=choose]')) {
    const on=Number(c.dataset.j)===optionPick;c.classList.toggle('chosen',on);c.setAttribute('aria-pressed',String(on));
   }
   const preview=document.getElementById('fillPreview');if(preview&&st.type==='fill')preview.innerHTML=gapMarkup(st,optionPick);
   const check=root.querySelector('[data-act=choiceCheck]');if(check)check.disabled=false;break;}
 case 'choiceCheck':if(optionPick!==null){st.pick=optionPick;grade(st,'',optionPick===0);}break;
 case 'speak':tactile('tap');if(st)speak(part&&part!=='listen'?st[part]:st.audio||st.answer,speed);break;
 case 'record':tactile('tap');await toggleRecord(b);break;
 case 'playRecording':tactile('tap');replayRecording();break;
 case 'musicTest':{
  musicOn=true;try{localStorage.setItem('eos-music-v1','on');}catch{}
  const v=document.getElementById('music-toggle');if(v)v.checked=true;
  stopVoice();soundStatus('Đang chuẩn bị nhạc nền…');music();if(ambient&&!ambient.paused&&!musicPending)soundStatus('Đang phát nhạc nền.');break;
 }
 case 'fxTest':fxSound('correct',true);break;
 case 'fxWrong':fxSound('wrong',true);break;
 case 'fxComplete':fxSound('complete',true);break;
 case 'sampleTest':speak('Could I get a small flat white to take away, please?',1);break;
 case 'copy':{
 const p='Luyện nói tiếng Anh công trường, ngày '+(session.i+1)+' – '+a.title+'. Nhập vai người bên site Úc, hỏi từng câu và chờ tôi trả lời bằng tiếng Anh. Tình huống: '+st.prompt+' Mở đầu: '+st.starter+' Sau 3 lượt, sửa 2 lỗi lớn bằng tiếng Việt, cho câu mẫu bằng tiếng Anh Úc, rồi yêu cầu tôi nói lại.';
 try{await navigator.clipboard.writeText(p);document.querySelector('#copyStatus').textContent='Đã sao chép. Quay lại cuộc trò chuyện với Wiu và dán vào.';}catch{const n=document.createElement('textarea');n.value=p;const el=document.querySelector('#copyStatus');el.replaceChildren(n);n.select();}
 break;}
 }
});
root.addEventListener('change',e=>{
 const mode=e.target.dataset.toggle;
 if(mode==='music'){audioReady=true;musicOn=e.target.checked;try{localStorage.setItem('eos-music-v1',musicOn?'on':'off');}catch{}music();}
 if(mode==='haptics'){state.haptics=e.target.checked;store();if(state.haptics)tactile('correct');}
 if(mode==='sfx'){audioReady=true;state.sound=e.target.checked;store();if(state.sound)fxSound('tap');else fxPlayer?.pause();}
});
root.addEventListener('input',e=>{if(e.target.dataset.note!==undefined){state.notes[e.target.dataset.note]=e.target.value;store();}});
root.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='testConfig'){const f=new FormData(e.target);state.cadence=f.get('cadence')==='7'?7:3;state.testTime=String(f.get('time'));state.testStart=String(f.get('date'));store();tests();}else if(e.target.id==='reminderForm'){
 const d=document.querySelector('#startDate').value;const r=Object.fromEntries(Object.keys(reminderSlots).map(t=>[t,document.getElementById(t).value]));state.reminder={...r,date:d};store();
 const url=URL.createObjectURL(new Blob([calendar(d,r)],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='English-on-Site-5-ngay.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 document.querySelector('#reminderStatus').textContent='Đã tải tệp. Trong Google Calendar trên máy tính: Cài đặt → Nhập và xuất → Nhập. Kiểm tra thông báo trên lịch sau khi nhập.';
}});
window.EOSBridge={
  scope(uid){endMedia();activeStage=null;if(clockRunning)stopClock();profileKey=uid?key+':'+uid:key;state=loadState(profileKey);session=null;},
  guest(){return loadState(key);},
  progress(){return state;},
  cloud(p){const currentStart=state.startDate;Object.assign(state,p);if(!state.startDate&&currentStart)state.startDate=currentStart;try{localStorage.setItem(profileKey,JSON.stringify(state));}catch{};},
  home,
  restoring(){if(surface==='welcome'){enter('welcome');root.innerHTML='<section class="launch"><div class="launch-brand"><img src="capy.svg" width="180" alt=""><h1>English on Site</h1><p role="status">Đang mở tài khoản…</p></div></section>';}},
  authReady(unverified){if(surface==='welcome'){if(unverified)account('welcome','login');else if(new URLSearchParams(location.search).get('account')==='1')account('welcome','login');else welcome();}},
  restored(){if(surface==='welcome'||surface==='auth')home(true);},
  authenticated(){fxSound('complete');home(true);},
  signedOut(){welcome();}
};
welcome();
