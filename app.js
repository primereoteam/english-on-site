'use strict';
const root=document.querySelector('#app');
const defaultState={done:{}, queue:{}, notes:{}, reminder:{am:'07:00',pm:'14:00',eve:'20:30'}};
const key='english-on-site-v1';
let state=structuredClone(defaultState);
try {const saved=JSON.parse(localStorage.getItem(key)||'null'); if(saved) state={...state,...saved};} catch {}
const store=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function day(delta=0){const d=new Date();d.setDate(d.getDate()+delta);return dateKey(d);}
const due=()=>Object.values(state.queue).filter(x=>x.when<=day());
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/\bi've\b/g,'i have').replace(/\bi’ll\b|\bi'll\b/g,'i will').replace(/\bwe're\b/g,'we are').replace(/\bwe've\b/g,'we have').replace(/\bdon't\b/g,'do not').replace(/\blet's\b/g,'let us').replace(/\b12\b/g,'twelve').replace(/\b11\b/g,'eleven').replace(/[^\p{L}\p{N}\s]/gu,'').replace(/\s+/g,' ').trim();
const mix=(arr,n)=>{if(!arr.length)return [];const k=n%arr.length;return [...arr.slice(k),...arr.slice(0,k)];};
let session=null, idx=0, answered=false, result=null, selected=[], matched=[], pairLeft=null;
const btn=(label,action,extra='',klass='')=>'<button type="button" class="btn '+klass+'" data-act="'+action+'" '+extra+'>'+esc(label)+'</button>';
const tracks={am:['☀️','Sáng','30 phút','Học từ, mẫu câu và ngữ pháp'], pm:['🎧','Chiều','30 phút','Ôn từ sai, trò chơi và nghe chép'],eve:['🎙️','Tối','15 phút','Chỉ luyện nói']};
function steps(i,t) {
 const a=LESSONS[i], mixed=mix(a.terms,i+1);
 const questions=mixed.map(([answer,prompt])=>({type:'vocab',answer,prompt}));
 if(t==='am') return [{type:'learn'},{type:'grammar'},...questions,{type:'order',answer:a.order},{type:'work',mode:'am'}];
 if(t==='pm') return [...due().map(x=>({type:'vocab',prompt:x.prompt,answer:x.answer,review:true})),{type:'match'},...questions,{type:'fill',prompt:a.fill[0],answer:a.fill[1]}, {type:'fix',prompt:a.fix[0],answer:a.fix[1],also:a.fix.slice(2)}, {type:'listen',audio:a.audio[0],options:a.gist},...a.audio.map(answer=>({type:'dictation',answer})),{type:'work',mode:'pm'}];
 return [{type:'warmup'},{type:'role'},{type:'retake'}];
}
function stats(){
 const learnt=Object.keys(state.done).filter(k=>state.done[k]).length;
 return '<span class="pill">'+learnt+'/15 phiên xong</span> <span class="pill">'+due().length+' từ đến hạn</span>';
}
function home(){
 session=null;
 root.innerHTML='<section class="hero"><span class="tag">ENGLISH • CONSTRUCTION</span><h1>Tiếng Anh công trường</h1><p>Luyện từ cuộc gọi ngắn đến báo QA với team Úc. Mỗi ngày một chủ đề, chia thành ba phiên: 30 + 30 + 15 phút.</p></section><div class="grid"><section class="panel"><h2>Lộ trình 5 ngày</h2><p class="muted">Sáng học mẫu. Chiều ôn và nghe chép. Tối chỉ luyện nói.</p>'+stats()+'</section><section class="panel review"><h2>Ôn từ sai</h2><p>'+ (due().length? 'Có '+due().length+' từ đến hạn ôn hôm nay.': 'Từ sai hôm nay sẽ quay lại vào ngày mai.')+'</p><div class="actions">'+btn('Ôn ngay','review',due().length?'':'disabled','primary')+btn('Nhắc học','reminder')+'</div></section></div><div class="stack space">'+LESSONS.map((a,i)=>{
 const n=Object.keys(tracks).filter(t=>state.done[i+'-'+t]).length;
 return '<article class="panel lesson"><div class="badge '+(n===3?'done':'')+'">'+(n===3?'✓':i+1)+'</div><div><div class="row"><h3>Ngày '+(i+1)+' · '+esc(a.title)+'</h3><span class="muted">'+n+'/3 phiên</span></div><p>'+esc(a.goal)+'</p><div class="actions">'+Object.entries(tracks).map(([t,[icon,nam,min]])=>btn((state.done[i+'-'+t]?'✓ ':icon+' ')+nam+' · '+min,'start','data-i="'+i+'" data-track="'+t+'"',t==='am'?'primary':'')).join('')+'</div></div></article>';
 }).join('')+'</div><p class="notice space">Tiến độ, từ sai và sổ sửa lỗi được lưu trong trình duyệt này, không tự đồng bộ sang thiết bị khác.</p>';
}
const restart=()=>{answered=false;result=null;selected=[];matched=[];pairLeft=null;};
function start(i,t){session={i,t,steps:t==='review'?due().map(x=>({type:'vocab',...x,review:true})):steps(i,t),good:0};idx=0;restart();draw();}
const labels={learn:'Thẻ từ',grammar:'Ngữ pháp',vocab:'Gõ từ tiếng Anh',order:'Xếp câu',match:'Nối cặp',fill:'Điền từ',fix:'Sửa lỗi',work:'Áp dụng vào việc',listen:'Nghe chọn ý',dictation:'Nghe và chép lại',role:'Nhập vai với Wiu',warmup:'Khởi động · 3 phút',retake:'Nói lại · 4 phút'};
function draw(){
 const s=session, st=s.steps[idx], a=LESSONS[s.i];
 if(!st){if(s.t!=='review'){state.done[s.i+'-'+s.t]=true;store();}root.innerHTML='<section class="panel session"><span class="tag">HOÀN TẤT</span><h1>Phiên học đã xong!</h1><p>Đúng '+s.good+' bài có chấm. '+(s.t==='review'?'Từ còn sai sẽ xuất hiện lại ngày mai.':'Mở phiên kế tiếp khi Nghĩa sẵn sàng.')+'</p><div class="actions">'+btn('Về lộ trình','home','','primary')+'</div></section>';return;}
 const input='<form id="answerForm"><label for="answer">Câu trả lời</label><input id="answer" type="text" autocomplete="off" spellcheck="false" '+(answered?'disabled':'required')+' value="'+esc(result?.value)+'"><div class="actions"><button class="btn primary" '+(answered?'disabled':'')+'>Kiểm tra</button></div></form>';
 const audioButtons='<div class="actions">'+btn('▶ Nghe','speak','data-speed="0.92"','primary')+btn('Nghe chậm','speak','data-speed="0.7"')+'</div><p class="notice" id="voiceHint">Giọng en-AU nếu thiết bị có sẵn. Không mở đáp án trước khi thử.</p>';
 let html='';
 switch(st.type){
 case 'learn': html='<p>Đọc 4 cụm từ (5 phút), che tiếng Anh rồi tự nhắc lại (5 phút).</p><div class="stack">'+a.terms.map(([w,d])=>'<details class="card"><summary>'+esc(d)+'</summary><p class="big" lang="en-AU">'+esc(w)+'</p></details>').join('')+'</div>';break;
 case 'grammar': html='<div class="tip">'+esc(a.rule)+'</div><p>Dành 5 phút tự đặt hai câu: một câu về việc đã xong và một câu về bước tiếp theo. Sau đó làm bài kiểm tra.</p>';break;
 case 'vocab': html='<p>Dịch cụm sau sang tiếng Anh.</p><div class="card big">'+esc(st.prompt)+'</div>'+input;break;
 case 'fill': html='<p>Điền cụm từ còn thiếu.</p><div class="card big" lang="en-AU">'+esc(st.prompt)+'</div>'+input;break;
 case 'fix': html='<p>Viết lại cả câu cho tự nhiên và đúng ngữ pháp.</p><div class="card big" lang="en-AU">'+esc(st.prompt)+'</div>'+input;break;
 case 'order': {
 const w=st.answer.split(' ');let order=w.map((_,j)=>j).sort((j,k)=>((j*17+9)%w.length)-((k*17+9)%w.length));if(order.every((j,k)=>j===k))order.reverse();
 html='<p>Bấm các từ theo đúng thứ tự. Bấm lại một từ đã chọn để bỏ.</p><div class="tiles actions" aria-label="Câu đã xếp">'+selected.map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':''),'chosen')).join('')+'</div><div class="actions">'+order.filter(j=>!selected.includes(j)).map(j=>btn(w[j],'tile','data-j="'+j+'" '+(answered?'disabled':'') )).join('')+'</div><div class="actions">'+btn('Kiểm tra','orderCheck',selected.length===w.length&&!answered?'':'disabled','primary')+'</div>';break;}
 case 'match': html='<p>Chọn một cụm tiếng Anh, rồi chọn nghĩa tiếng Việt tương ứng.</p><div class="grid"><div class="stack">'+a.terms.map(([w],j)=>btn(w,'lhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':pairLeft===j?'chosen':'')).join('')+'</div><div class="stack">'+mix(a.terms.map((_,j)=>j),1).map(j=>btn(a.terms[j][1],'rhs','data-j="'+j+'" '+(matched.includes(j)?'disabled':''),matched.includes(j)?'ok':'')).join('')+'</div></div>';break;
 case 'listen': html='<p>Nghe câu và chọn ý đúng.</p>'+audioButtons+'<div class="stack space">'+mix(st.options.map((_,j)=>j),s.i%3).map(j=>btn(st.options[j],'choose','data-j="'+j+'" '+(answered?'disabled':''),answered&&j===0?'ok':'')).join('')+'</div>';break;
 case 'dictation': html='<p>Nghe tối đa ba lượt. Gõ lại cả câu, không chỉ từ khoá.</p>'+audioButtons+input+'<details class="space"><summary>Không nghe được? Xem câu để luyện đọc</summary><p lang="en-AU">'+esc(st.answer)+'</p></details>';break;
 case 'work': html='<p><strong>Thử nói thầm hoặc viết:</strong> '+esc(a.drill)+'</p><p class="muted">'+(st.mode==='am'?'Viết 2 câu bằng mẫu sáng nay.':'Tự làm 3 lượt, mỗi lượt đổi một chi tiết: thời hạn, người phụ trách hoặc tình trạng. So sánh với câu mẫu và viết lại.')+'</p><details class="tip"><summary>Xem mẫu sau khi thử</summary><p lang="en-AU">'+esc(a.model)+'</p></details><label for="note">Sổ sửa lỗi hoặc câu muốn dùng lại</label><textarea id="note" data-note="'+s.i+'">'+esc(state.notes[s.i])+'</textarea>';break;
 case 'warmup': html='<p>Nhìn 3 ý: tình hình hiện tại, điều cần xác nhận, bước tiếp theo. Nói 30–60 giây theo tình huống sau mà không đọc mẫu.</p><div class="tip">'+esc(a.drill)+'</div><p lang="en-AU">'+esc(a.starter)+'</p>';break;
 case 'retake': html='<p>Nói lại câu trả lời không nhìn mẫu. Tự kiểm ba điểm: mình nói rõ vấn đề chưa, đã chốt ai làm gì chưa, có nhắc mốc giờ không?</p><label for="note">Hai lỗi cần nhớ</label><textarea id="note" data-note="'+s.i+'">'+esc(state.notes[s.i])+'</textarea>';break;
 case 'role': html='<p><strong>Nhiệm vụ:</strong> '+esc(a.drill)+'</p><ol class="checklist"><li>Đọc câu mở đầu, nói 30–60 giây không nhìn đáp án.</li><li>Bấm sao chép lời mở bài rồi gửi vào chat với Wiu để luyện 3 lượt hỏi đáp. Có thể dùng chế độ thoại.</li><li>Chép hai lỗi đáng sửa vào sổ rồi nói lại.</li></ol><blockquote class="tip" lang="en-AU">'+esc(a.starter)+'</blockquote><div class="actions">'+btn('Sao chép lời mở bài','copy','','primary')+'</div><p role="status" id="copyStatus"></p><details class="tip"><summary>Xem câu hỏi thêm và mẫu</summary><p lang="en-AU">'+esc(a.follow)+'</p><p lang="en-AU">'+esc(a.model)+'</p></details><label for="note">Hai lỗi cần nhớ</label><textarea id="note" data-note="'+s.i+'">'+esc(state.notes[s.i])+'</textarea>';break;
 }
 const feedback=result?'<div role="status" class="feedback '+(result.ok?'':'wrong')+'">'+esc(result.text)+'</div>':'';
 const gate=['vocab','order','match','fill','fix','listen','dictation'].includes(st.type);
 root.innerHTML='<section class="session"><div class="bar">'+btn('Thoát','home')+'<progress aria-label="Tiến độ phiên" max="'+s.steps.length+'" value="'+(idx+Number(answered))+'"></progress><span>'+(idx+1)+'/'+s.steps.length+'</span></div><article class="panel"><div class="row"><span class="tag sun">'+(s.t==='review'?'Ôn đến hạn':tracks[s.t][1]+' · '+tracks[s.t][2])+'</span><span class="muted">'+(s.t==='review'?'Từ sai':esc(a.title))+'</span></div><h2 class="space">'+labels[st.type]+'</h2>'+html+feedback+'<div class="actions">'+btn(idx===s.steps.length-1?'Hoàn tất':'Tiếp tục','next',gate&&!answered?'disabled':'','primary')+'</div></article></section>';
}
function grade(st,value,isCorrect){
 if(answered)return;
 if(st.type==='vocab'||(st.type==='fill'&&st.answer)){
   const k=norm(st.answer);
   if(isCorrect&&st.review) delete state.queue[k];
   else if(!isCorrect) state.queue[k]={answer:st.answer,prompt:st.type==='fill'?(LESSONS[session.i].terms.find(x=>x[0]===st.answer)?.[1]||st.prompt):st.prompt,when:day(1)};
   store();
 }
 answered=true;if(isCorrect)session.good++;
 result={ok:isCorrect,value,text:isCorrect?'Đúng rồi!':'Đáp án: '+(st.type==='listen'?st.options[0]:st.answer)+((st.type==='vocab'||st.type==='fill')?' · Đã đưa vào lịch ôn ngày mai.':'')};
 draw();root.querySelector('[data-act=next]')?.focus();
}
function speak(t,rate){
 const el=document.querySelector('#voiceHint');
 if(!('speechSynthesis'in window)){el.textContent='Trình duyệt không hỗ trợ đọc. Có thể đọc câu mẫu hoặc nhờ Wiu luyện bằng giọng Anh Úc.';return;}
 const u=new SpeechSynthesisUtterance(t),vs=speechSynthesis.getVoices(),v=vs.find(x=>x.lang.toLowerCase().replace('_','-')==='en-au');
 u.lang='en-AU';u.rate=Number(rate);if(v)u.voice=v;
 el.textContent=v?'Đang phát: '+v.name+' (en-AU).':'Thiết bị chưa báo có giọng en-AU; âm thanh có thể dùng giọng mặc định.';
 u.onerror=()=>{el.textContent='Không phát được. Thử trên Edge/Chrome có giọng English (Australia), hoặc luyện nghe với Wiu.';};
 speechSynthesis.cancel();speechSynthesis.speak(u);
}
function remind(){
 const next=day(1);root.innerHTML='<section class="panel session">'+btn('Về lộ trình','home')+'<h1 class="space">Nhắc học</h1><p>Chọn giờ Việt Nam cho 5 ngày. Tải tệp lịch và nhập vào Google Calendar hoặc Lịch trên điện thoại. Web không tự gửi thông báo khi đã đóng.</p><form id="reminderForm"><label for="startDate">Ngày bắt đầu</label><input type="date" id="startDate" value="'+esc(state.reminder.date||next)+'" required>'+Object.entries(tracks).map(([t,[icon,nam,min,desc]])=>'<label for="'+t+'">'+icon+' '+nam+' · '+min+' · '+desc+'</label><input type="time" id="'+t+'" value="'+esc(state.reminder[t])+'" required>').join('')+'<div class="actions"><button class="btn primary">Tải lịch nhắc (.ics)</button></div></form><p id="reminderStatus" role="status" class="space"></p></section>';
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
 const {act,j,i,track,speed}=b.dataset;
 const st=session?.steps[idx], a=session&&LESSONS[session.i];
 switch(act){
 case 'home': window.speechSynthesis?.cancel();home();break;
 case 'reminder':remind();break;
 case 'start':start(Number(i),track);break;
 case 'review':start(0,'review');break;
 case 'next':window.speechSynthesis?.cancel();idx++;restart();draw();root.querySelector('h2')?.setAttribute('tabindex','-1');root.querySelector('h2')?.focus();break;
 case 'tile':{const n=Number(j);selected=selected.includes(n)?selected.filter(x=>x!==n):[...selected,n];draw();break;}
 case 'orderCheck':{const v=selected.map(n=>st.answer.split(' ')[n]).join(' ');grade(st,v,norm(v)===norm(st.answer));break;}
 case 'lhs':pairLeft=Number(j);result=null;draw();break;
 case 'rhs':{
 const n=Number(j);if(pairLeft===null){result={ok:false,text:'Chọn cụm tiếng Anh trước.'};draw();break;}
 const ok=n===pairLeft;if(ok){matched.push(n);if(matched.length===a.terms.length){answered=true;session.good++;}}
 else {const [answer,prompt]=a.terms[pairLeft];state.queue[norm(answer)]={answer,prompt,when:day(1)};store();}
 result={ok,text:ok?(answered?'Đã nối đúng cả 4 cặp!':'Đúng cặp rồi!'):'Chưa đúng cặp. Từ này đã được lưu để mai ôn.'};pairLeft=null;draw();break;}
 case 'choose':grade(st,'',Number(j)===0);break;
 case 'speak':speak(st.audio||st.answer,speed);break;
 case 'copy':{
 const p='Luyện nói tiếng Anh công trường, ngày '+(session.i+1)+' – '+a.title+'. Nhập vai người bên site Úc, hỏi từng câu và chờ tôi trả lời bằng tiếng Anh. Tình huống: '+a.drill+' Mở đầu: '+a.starter+' Sau 3 lượt, sửa 2 lỗi lớn bằng tiếng Việt, cho câu mẫu bằng tiếng Anh Úc, rồi yêu cầu tôi nói lại.';
 try{await navigator.clipboard.writeText(p);document.querySelector('#copyStatus').textContent='Đã sao chép. Quay lại cuộc trò chuyện với Wiu và dán vào.';}catch{const n=document.createElement('textarea');n.value=p;const el=document.querySelector('#copyStatus');el.replaceChildren(n);n.select();}
 break;}
 }
});
root.addEventListener('input',e=>{if(e.target.dataset.note!==undefined){state.notes[e.target.dataset.note]=e.target.value;store();}});
root.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='answerForm'){const st=session.steps[idx];const v=document.querySelector('#answer').value;grade(st,v,[st.answer,...(st.also||[])].some(x=>norm(x)===norm(v)));}else if(e.target.id==='reminderForm'){
 const d=document.querySelector('#startDate').value;const r=Object.fromEntries(Object.keys(tracks).map(t=>[t,document.getElementById(t).value]));state.reminder={...r,date:d};store();
 const url=URL.createObjectURL(new Blob([calendar(d,r)],{type:'text/calendar;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='English-on-Site-5-ngay.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 document.querySelector('#reminderStatus').textContent='Đã tải tệp. Trong Google Calendar trên máy tính: Cài đặt → Nhập và xuất → Nhập. Kiểm tra thông báo trên lịch sau khi nhập.';
}});
home();
