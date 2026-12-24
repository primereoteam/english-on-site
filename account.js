const cfg={
  apiKey:"AIzaSyBbtoC1h-ax4I0IVpHZV8eOxSmQ39UiVlI",
  authDomain:"english-on-site-30851.firebaseapp.com",
  projectId:"english-on-site-30851",
  appId:"1:309056235920:web:9549c86431bffbe2cdeb15"
};
const sdkBase='https://www.gstatic.com/firebasejs/13.5.1/';
const RETURN={url:'https://primereoteam.github.io/english-on-site/?account=1'};
const sc='english-on-site-sync-v1:';
const rj=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}};
const wj=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true;}catch{return false;}};
const clean=()=>({schema:1,daily:{},done:{},review:{},tests:{}});
const date=/^20\d\d-\d\d-\d\d$/;
const skill=/^[0-4]-(am|pm|eve|vocabulary|listening|reading|writing|grammar|speaking)$/;
const splitTest=/^20\d\d-\d\d-\d\d@\d\d:\d\d(?:#practice)?$/;
const vocabId=s=>String(s).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,'').trim();
const onlyTerms=()=>new Map(LESSONS.flatMap((l,i)=>[...l.terms,...(typeof BANK==='undefined'?[]:BANK[i].terms)]).map(([word,prompt])=>[vocabId(word),{answer:word,prompt}]));
const prune=(m,n)=>Object.fromEntries(Object.entries(m).sort(([k],[q])=>q.localeCompare(k)).slice(0,n));
function normal(p){
  const d=clean();
  if(!p||p.schema!==1)return d;
  for(const [k,v] of Object.entries(p.daily||{}))if(date.test(k)&&Number.isInteger(v)&&v>=0&&v<=86400)d.daily[k]=v;
  for(const [k,v] of Object.entries(p.done||{}))if(skill.test(k)&&v===true)d.done[k]=true;
  const allowed=onlyTerms();
  for(const [k,v] of Object.entries(p.review||{}))if(allowed.has(k)&&Number.isSafeInteger(v?.at)&&(v.when===null||date.test(v.when)))d.review[k]={when:v.when,at:v.at};
  for(const [k,v] of Object.entries(p.tests||{}))if(splitTest.test(k)&&Number.isInteger(v?.good)&&v.good>=0&&[5,15].includes(v.count)&&v.good<=v.count&&Number.isSafeInteger(v.at))d.tests[k]={good:v.good,count:v.count,at:v.at};
  d.daily=prune(d.daily,730);d.tests=prune(d.tests,150);return d;
}
export function combine(list){
  const d=clean();
  for(const obj of list){
    const p=normal(obj);
    for(const [k,n] of Object.entries(p.daily))d.daily[k]=Math.min(86400,(d.daily[k]||0)+n);
    Object.assign(d.done,p.done);
    for(const field of ['review','tests'])for(const [k,event] of Object.entries(p[field]))if(!d[field][k]||event.at>=d[field][k].at)d[field][k]=event;
  }
  d.daily=prune(d.daily,730);d.tests=prune(d.tests,150);return d;
}
function imported(g){
  const p=clean();
  p.daily={...g.study};p.done={...g.done};
  for(const [k,it] of Object.entries(g.queue||{}))p.review[k]={at:1,when:it.when};
  for(const [k,it] of Object.entries(g.testResults||{}))p.tests[k]={good:it.good,count:it.count,at:1};
  return normal(p);
}
let bundle, auth, db, A, F, user=null, ready=false, stopListen, data={}, pending={}, observed=null;
const id='dev-'+crypto.randomUUID();
let flushTimer, publishing=false, accountStatus='', accountBox, restored=false;
const badge=(msg)=>{accountStatus=msg;const e=accountBox?.querySelector('[data-account-status]');if(e)e.textContent=msg;};
const pendingKey=()=>sc+'pending:'+user.uid;
const cacheKey=()=>sc+'cache:'+user.uid;
const allRefs=()=>F.collection(db,'learners',user.uid,'devices');
let activeDoc=null;
function currentAggregate(){return combine([...Object.values({...data,...pending})]);}
function reflect(){
  const merged=currentAggregate(), terms=onlyTerms(), queue=Object.create(null);
  for(const [key,v] of Object.entries(merged.review))if(v.when)queue[key]={...terms.get(key),when:v.when};
  window.EOSBridge.cloud({study:merged.daily,done:merged.done,queue,testResults:merged.tests,startDate:Object.keys(merged.daily).sort()[0]});
  observed=structuredClone(window.EOSBridge.progress());
}
const serialized=x=>JSON.stringify(x??null);
function changed(x,now=false){
 if(!ready||!user?.emailVerified||!observed)return;
 const p=pending[id]||activeDoc||clean();let diff=false;
 for(const [d,n] of Object.entries(x.study))if(Number.isInteger(n)&&n>(observed.study[d]||0)){p.daily[d]=(p.daily[d]||0)+n-(observed.study[d]||0);diff=true;}
 for(const [k,v] of Object.entries(x.done))if(v&&!observed.done[k]){p.done[k]=true;diff=true;}
 for(const k of new Set([...Object.keys(x.queue),...Object.keys(observed.queue)])){
   const when=x.queue[k]?.when||null;
   if(when!==(observed.queue[k]?.when||null)){p.review[k]={when,at:Date.now()};diff=true;}
 }
 for(const [k,v] of Object.entries(x.testResults))if(serialized(v)!==serialized(observed.testResults[k])){p.tests[k]={good:v.good,count:v.count,at:Date.now()};diff=true;}
 observed=structuredClone(x);
 if(diff){activeDoc=normal(p);pending[id]=activeDoc;wj(pendingKey(),pending);queueFlush();}
 if(now)void flush();
}
function queueFlush(){if(flushTimer)return;flushTimer=setTimeout(()=>{flushTimer=null;void flush();},12000);}
async function flush(){
 if(publishing||!user?.emailVerified||!ready||!Object.keys(pending).length)return;
 const uid=user.uid, contents=structuredClone(pending);
 publishing=true;badge('Đang lưu tiến độ…');
 try{
   for(const [docId,p] of Object.entries(contents)){
     if(!/^(?:dev|guest)-[a-f0-9-]{36}$/.test(docId)||user?.uid!==uid)break;
     await F.setDoc(F.doc(db,'learners',uid,'devices',docId),normal(p));
     if(user?.uid!==uid)break;
     data[docId]=normal(p);wj(cacheKey(),data);
     if(docId===id)activeDoc=data[docId];
     if(serialized(pending[docId])===serialized(p))delete pending[docId];
     wj(pendingKey(),pending);
   }
   if(user?.uid===uid)badge(Object.keys(pending).length?'Còn tiến độ đang chờ lưu.':'Đã đồng bộ tiến độ.');
 }catch{if(user?.uid===uid)badge('Chưa đồng bộ được. Tiến độ chờ gửi lại trên máy này.');}
 finally{publishing=false;if(Object.keys(pending).length)queueFlush();}
}
function stop(){
  stopListen?.();stopListen=null;
  if(flushTimer){clearTimeout(flushTimer);flushTimer=null;}
  ready=false;observed=null;data={};pending={};activeDoc=null;
}
function activate(){
 if(!user?.emailVerified||ready)return;
 const uid=user.uid;pending=rj(pendingKey(),{});data=rj(cacheKey(),{});ready=true;
 window.EOSBridge.scope(uid);
 badge('Đang tải tiến độ…');
 stopListen=F.onSnapshot(allRefs(),{includeMetadataChanges:true},snap=>{
  if(user?.uid!==uid)return;
  if(!snap.metadata.fromCache||snap.docs.length){data=Object.fromEntries(snap.docs.map(d=>[d.id,normal(d.data())]));wj(cacheKey(),data);}
  reflect();
  if(!snap.metadata.fromCache&&document.querySelector('.roadmap'))window.EOSBridge.home();
  badge(Object.keys(pending).length?'Đang chờ đồng bộ.':snap.metadata.fromCache?'Đang dùng dữ liệu đã lưu.':'Đã đồng bộ tiến độ.');
  show();
 },()=>{badge('Chưa tải được tiến độ từ máy chủ.');});
 // Register local progress state as baseline until the server snapshot arrives.
 reflect();
 if(Object.keys(pending).length)queueFlush();
}
async function init(){
 if(bundle)return bundle;
 bundle=(async()=>{
  const [app,ath,fire]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(x=>import(sdkBase+x)));
  A=ath;F=fire;
  const instance=app.initializeApp(cfg,'EnglishOnSite');
  auth=A.initializeAuth(instance,{persistence:[A.indexedDBLocalPersistence,A.browserLocalPersistence]});
  auth.languageCode='vi';
  db=F.getFirestore(instance);
  A.onAuthStateChanged(auth,u=>{
    const switched=u?.uid!==user?.uid;
    if(switched){stop();if(!u||!u.emailVerified)window.EOSBridge.scope(null);}
    const first=!restored;restored=true;
    user=u;
    if(user?.emailVerified){activate();if(first||switched)window.EOSBridge.restored();}
    else if(first)window.EOSBridge.authReady(Boolean(user));
    else if(!user)window.EOSBridge.signedOut();
    show();
  },()=>{restored=true;window.EOSBridge.authReady(false);badge('Chưa thể khôi phục tài khoản. Hãy kiểm tra kết nối.');});
  await auth.authStateReady();
 })().catch(e=>{bundle=null;throw e;});
 return bundle;
}
function show(target=accountBox){
 if(!target?.isConnected)return;accountBox=target;
 if(ready&&user?.emailVerified){
  target.innerHTML='<h1>Tài khoản học</h1><p data-learner-email></p><p>Đồng bộ phút học, kỹ năng, từ ôn và điểm test. Ghi chú không tải lên máy chủ.</p><div class="actions"><button class="btn primary" type="button" data-ac="sync">Đồng bộ ngay</button><button class="btn" type="button" data-ac="import">Nhập tiến độ học khách</button><button class="btn" type="button" data-ac="logout">Đăng xuất</button></div><p class="notice space" data-account-status role="status"></p>';
  target.querySelector('[data-learner-email]').textContent=user.email||'Đã đăng nhập';
 }else if(user){
  target.innerHTML='<h1>Xác nhận email</h1><p>Mở thư xác nhận của Firebase, rồi quay lại bấm <strong>Đã xác nhận</strong>. Tiến độ chưa tải lên khi email chưa được xác nhận.</p><div class="actions"><button class="btn primary" type="button" data-ac="verify">Đã xác nhận</button><button class="btn" type="button" data-ac="resend">Gửi lại thư</button><button class="btn" type="button" data-ac="logout">Đăng xuất</button></div><p class="notice space" data-account-status role="status"></p>';
 }else{
  const mode=['signup','reset'].includes(target.dataset.mode)?target.dataset.mode:'login';
  const title={login:'Đăng nhập',signup:'Tạo tài khoản',reset:'Đặt lại mật khẩu'}[mode];
  const action=mode==='reset'?'Gửi liên kết':title;
  const prior=target.querySelector('#eos-email')?.value||'';
  target.innerHTML='<h1>'+title+'</h1><form class="accountform auth-form" autocomplete="on"><div class="auth-inputs"><label class="sr-only" for="eos-email">Email</label><input id="eos-email" type="email" name="email" maxlength="254" required autocomplete="email" placeholder="Email">'+(mode==='reset'?'':'<div class="auth-pass"><label class="sr-only" for="eos-password">Mật khẩu</label><input id="eos-password" type="password" name="password" maxlength="128" required '+(mode==='signup'?'minlength="10" autocomplete="new-password" placeholder="Mật khẩu (ít nhất 10 ký tự)"':'autocomplete="current-password" placeholder="Mật khẩu"')+'><button class="show-pass" type="button" data-ac="togglePass" aria-label="Hiện mật khẩu" aria-pressed="false"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></button></div>')+'</div><button class="btn primary auth-submit" type="submit" value="'+mode+'">'+action+'</button></form><div class="auth-links">'+(mode==='login'?'<button class="link-btn" type="button" data-ac="reset">Quên mật khẩu</button><button class="btn outline-green" type="button" data-ac="signup">Tạo tài khoản</button>':'<button class="link-btn" type="button" data-ac="login">Về đăng nhập</button>')+'<button class="btn" type="button" data-act="guest">Học không cần tài khoản</button></div><p class="notice" data-account-status role="status"></p><p class="notice auth-note">Tiến độ đồng bộ qua Firebase sau khi xác nhận email. Ghi chú và bản thu chỉ ở trên thiết bị.</p>';
  target.querySelector('#eos-email').value=prior;

 }
 badge(accountStatus);target.onclick=handle;target.onsubmit=submit;
}
async function submit(e){
 e.preventDefault();e.stopPropagation();
 const f=e.target, email=f.elements.email.value.trim(), password=f.elements.password?.value||'', action=e.submitter?.value||'login';
 if(action==='signup'&&password.length<10){badge('Chọn mật khẩu ít nhất 10 ký tự.');return;}
 if(action==='login'&&!password){badge('Nhập mật khẩu.');return;}
 if(!f.reportValidity())return;
 const buttons=f.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 badge('Đang kết nối…');
 try{
  await init();
  if(action==='reset'){try{await A.sendPasswordResetEmail(auth,email,RETURN);}catch(er){if(er.code!=='auth/user-not-found')throw er;}badge('Nếu email có tài khoản, bạn sẽ nhận được thư đặt lại mật khẩu.');}
  if(action==='login'){const {user:existing}=await A.signInWithEmailAndPassword(auth,email,password);if(existing.emailVerified){user=existing;activate();window.EOSBridge.authenticated();}}
  if(action==='signup'){
    const {user:created}=await A.createUserWithEmailAndPassword(auth,email,password);
    try{await A.sendEmailVerification(created,RETURN);badge('Đã gửi thư xác nhận. Kiểm tra cả thư rác.');}
    catch{badge('Đã tạo tài khoản. Bấm Gửi lại thư để nhận mã xác nhận.');}
  }
 }catch(er){
  const messages={'auth/email-already-in-use':'Email này đã có tài khoản. Hãy đăng nhập hoặc đặt lại mật khẩu.','auth/invalid-credential':'Email hoặc mật khẩu không đúng.','auth/too-many-requests':'Có quá nhiều yêu cầu. Hãy thử lại sau.','auth/network-request-failed':'Chưa kết nối được. Kiểm tra mạng rồi thử lại.'};
  badge(messages[er.code]||'Không thực hiện được. Hãy thử lại sau.');
 }finally{buttons.forEach(b=>b.disabled=false);if(f.elements.password)f.elements.password.value='';}
}
async function handle(e){
 const act=e.target.closest('button[data-ac]')?.dataset.ac;if(!act)return;
 e.preventDefault();e.stopPropagation();
 if(['login','signup','reset'].includes(act)){accountBox.dataset.mode=act;accountStatus='';show();return;}
 if(act==='togglePass'){const input=accountBox.querySelector('#eos-password'),b=e.target.closest('button'),showIt=input.type==='password';input.type=showIt?'text':'password';b.setAttribute('aria-pressed',String(showIt));b.setAttribute('aria-label',showIt?'Ẩn mật khẩu':'Hiện mật khẩu');return;}
 try{
  if(act==='resend'){await A.sendEmailVerification(user,RETURN);badge('Đã gửi lại thư xác nhận.');}
  if(act==='verify'){await A.reload(user);if(!user.emailVerified){badge('Email chưa được xác nhận.');return;}await A.getIdToken(user,true);activate();window.EOSBridge.authenticated();}
  if(act==='logout'){if(ready){changed(window.EOSBridge.progress(),false);await Promise.race([flush(),new Promise(r=>setTimeout(r,2500))]);}await A.signOut(auth);badge('Đã đăng xuất.');window.EOSBridge.signedOut();}
  if(act==='sync'){changed(window.EOSBridge.progress(),true);}
  if(act==='import'){
    const p=imported(window.EOSBridge.guest());
    if(!p||['daily','done','review','tests'].every(k=>!Object.keys(p[k]).length)){badge('Máy này chưa có tiến độ học khách để nhập.');return;}
    let stable=rj(sc+'guestId',null);if(!stable){stable=crypto.randomUUID();if(!wj(sc+'guestId',stable)){badge('Trình duyệt không cho lưu mã nhập tiến độ.');return;}}
    const g='guest-'+stable;
    pending[g]=p;wj(pendingKey(),pending);reflect();void flush();
  }
 }catch{badge('Chưa thực hiện được. Hãy thử lại sau.');}
}
window.EOSAccount={draw:show,changed};
window.EOSBridge.restoring();
window.addEventListener('online',()=>{if(ready)void flush();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready){changed(window.EOSBridge.progress(),true);}});
void init().catch(()=>{window.EOSBridge.authReady(false);badge('Chưa kết nối được tài khoản. Vui lòng thử lại khi có mạng.');});
if(document.querySelector('#account-box'))show(document.querySelector('#account-box'));
