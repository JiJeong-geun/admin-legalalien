(function(){
"use strict";
var CFG=window.LA_CONFIG||{},sb=null;
try{if(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&window.supabase)sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY)}catch(e){sb=null}
// Everything the page shows is put in with textContent (never innerHTML), so user text cannot run as code.
function h(tag,p){var e=document.createElement(tag);if(p){for(var a in p){var v=p[a];if(v==null||v===false)continue;if(a==="class")e.className=v;else if(a==="text")e.textContent=v;else if(a.slice(0,2)==="on")e.addEventListener(a.slice(2),v);else e.setAttribute(a,v===true?"":v)}}
for(var i=2;i<arguments.length;i++){var k=arguments[i];(Array.isArray(k)?k:[k]).forEach(function(c){if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))})}return e}

var CAT={talk:"💬 자유수다",exchange:"🌏 언어교환",beauty:"👕💄 패션·뷰티",run:"🏃🏋️ 러닝·운동",visa:"🛂 비자·행정",work:"💼 취업·채용",market:"🛒 중고·나눔",ask:"💬 자유수다",meet:"💬 자유수다",other:"💬 자유수다",housing:"💬 자유수다",life:"💬 자유수다",study:"🛂 비자·행정"};
var UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
var SITE_URL="https://legalalien.kr/",ID_DOMAIN="admin.legalalien.kr",IDLE_MIN=30;
var root=document.getElementById("root"),user=null,openReports=0,openFlags=0,navEl=null,mainEl=null,rt=0,PAGE=25;
var COLORS=["#6c4cf0","#e8590c","#2b8a3e","#1c7ed6","#c2255c","#f08c00","#0c8599","#7048e8"];

/* ---------- helpers ---------- */
function rpc(name,args){return sb.rpc(name,args||{}).then(function(r){if(r.error)throw r.error;return r.data})}
function two(n){return n<10?"0"+n:""+n}
var KST=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Seoul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false});
function fmt(d,short){if(!d)return "—";var o={};KST.formatToParts(new Date(d)).forEach(function(p){o[p.type]=p.value});return short?o.month+"."+o.day:o.year+"-"+o.month+"-"+o.day+" "+o.hour+":"+o.minute}
function ago(d){if(!d)return "";var s=(Date.now()-new Date(d).getTime())/1000;if(s<60)return "방금 전";if(s<3600)return Math.floor(s/60)+"분 전";if(s<86400)return Math.floor(s/3600)+"시간 전";if(s<86400*30)return Math.floor(s/86400)+"일 전";return fmt(d,true)}
function toast(m){var old=document.querySelector(".toast");if(old)old.remove();var t=h("div",{class:"toast",role:"status",text:m});document.body.append(t);setTimeout(function(){t.remove()},2600)}
function errText(e){if(e&&(e.code==="PGRST202"||/Could not find the function/i.test(e.message||"")))return "먼저 content-review-setup.sql을 실행해 주세요. (README 참고)";return e&&(e.code==="42501"||/not admin/.test(e.message||""))?"관리자 권한이 없어요.":"처리하지 못했어요. 잠시 뒤 다시 시도해 주세요."}
function color(s){var n=0;String(s||"").split("").forEach(function(c){n=(n*31+c.charCodeAt(0))>>>0});return COLORS[n%COLORS.length]}
function ava(nick,size,u){
  var a=h("span",{class:"av"+(size==="lg"?" lg":"")});
  if(u&&u.avatar_path&&/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(u.avatar_path)){a.append(h("img",{src:sb.storage.from("avatars").getPublicUrl(u.avatar_path).data.publicUrl,alt:""}));return a}
  if(u&&u.avatar_emoji){a.textContent=u.avatar_emoji;a.style.background=/^#[0-9a-fA-F]{6}$/.test(u.avatar_color||"")?u.avatar_color:"var(--soft)";return a}
  a.textContent=(nick||"?").trim().charAt(0).toUpperCase()||"?";a.style.background=color(nick);a.style.color="#fff";a.style.fontWeight="700";a.style.fontSize=size==="lg"?"26px":"15px";return a}
function ask(o){
  return new Promise(function(res){
    var prev=document.activeElement,rs=o.reason?h("input",{class:"in",maxlength:"200",placeholder:"사유 (선택, 최대 200자)","aria-label":"사유"}):null;
    function done(v){mask.remove();document.removeEventListener("keydown",esc);prev&&prev.focus&&prev.focus();res(v?{ok:true,reason:rs?rs.value.trim():""}:{ok:false})}
    function esc(e){if(e.key==="Escape")done(false)}
    var okb=h("button",{class:"btn "+(o.danger?"danger":"pri"),type:"button",onclick:function(){done(true)},text:o.ok||"확인"});
    var mask=h("div",{class:"mask",onclick:function(e){if(e.target===mask)done(false)}},h("div",{class:"dlg",role:"dialog","aria-modal":"true","aria-label":o.title},h("h2",{text:o.title}),o.msg?h("p",{text:o.msg}):null,rs,h("div",{class:"acts"},h("button",{class:"btn",type:"button",onclick:function(){done(false)},text:"취소"}),okb)));
    document.addEventListener("keydown",esc);document.body.append(mask);(rs||okb).focus()})}
function copy(text){
  function ok(){toast("복사했어요")}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,function(){toast("복사하지 못했어요")})}
  else{var t=h("textarea",{style:"position:fixed;opacity:0"});t.value=text;document.body.append(t);t.select();try{document.execCommand("copy");ok()}catch(e){toast("복사하지 못했어요")}t.remove()}}
function skel(n){var a=[];for(var i=0;i<(n||3);i++)a.push(h("div",{class:"skel"}));return h("div",{class:"stack"},a)}
function fail(e){return h("div",{class:"card empty",text:errText(e)})}
var NICK={};
function curNicks(rows){var ids=[];rows.forEach(function(p){if(p.user_id&&!NICK[p.user_id]&&ids.indexOf(p.user_id)<0)ids.push(p.user_id)});
  if(!ids.length)return Promise.resolve();var cs=[];for(var i=0;i<ids.length;i+=100)cs.push(ids.slice(i,i+100));
  return Promise.all(cs.map(function(c){return sb.from("profiles").select("user_id,nick").in("user_id",c)})).then(function(rs){rs.forEach(function(r){(r.data||[]).forEach(function(x){NICK[x.user_id]=x.nick})})}).catch(function(){})}
function userLink(uid,label){return uid?h("button",{class:"lnk",type:"button",onclick:function(){go("user/"+uid)},text:label}):h("span",{class:"muted",text:label})}

/* ---------- routing ---------- */
function go(r){location.hash="#"+r}
function parse(){var raw=location.hash.replace(/^#/,""),q="",i=raw.indexOf("?");if(i>-1){q=raw.slice(i+1);raw=raw.slice(0,i)}var p=raw.split("/");return{name:p[0]||"dash",id:p[1]||"",q:q}}
var TABS=[["dash","대시보드"],["users","사용자"],["reports","신고·건의"],["flags","콘텐츠 검토"],["posts","글 관리"],["notices","공지사항"],["popups","팝업"],["marketing","마케팅 수신"]];
function route(){
  if(!mainEl)return;rt++;var my=rt,r=parse(),alive=function(){return my===rt};
  var cur=r.name==="user"?"users":r.name;
  Array.prototype.forEach.call(navEl.children,function(b){if(b.dataset.r===cur)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  mainEl.textContent="";scrollTo(0,0);
  if(r.name==="users")vUsers(alive);
  else if(r.name==="reports")vReports(alive);
  else if(r.name==="flags")vFlags(alive);
  else if(r.name==="posts")vPosts(alive,r.q);
  else if(r.name==="notices")vNotices(alive);
  else if(r.name==="popups")vPopups(alive);
  else if(r.name==="marketing")vMarketing(alive);
  else if(r.name==="user"&&UUID.test(r.id))vUser(alive,r.id);
  else vDash(alive)}
function badge(){if(!navEl)return;[["reports",openReports],["flags",openFlags]].forEach(function(x){var btn=navEl.querySelector('[data-r="'+x[0]+'"]');if(!btn)return;var b=btn.querySelector(".n");if(b)b.remove();if(x[1]>0)btn.append(h("span",{class:"n",text:x[1]>99?"99+":String(x[1])}))})}
function loadFlagCount(){rpc("admin_flag_open_count").then(function(n){openFlags=Number(n)||0;badge()}).catch(function(){})}

/* ---------- screens before login ---------- */
function screen(card){root.textContent="";root.append(h("div",{class:"center"},card))}
function brandEl(){var b=h("div",{class:"brand"});b.innerHTML='<svg viewBox="0 0 32 32" fill="none"><g transform="translate(0 1.8)"><path d="M10 8L7 3M22 8l3-5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="7" cy="3" r="1.6" fill="currentColor"/><circle cx="25" cy="3" r="1.6" fill="currentColor"/><path d="M16 7c7 0 11 4 11 10 0 6-4.5 10-11 10S5 23 5 17C5 11 9 7 16 7z" fill="currentColor"/><ellipse cx="11.5" cy="16.5" rx="2.6" ry="3.4" fill="#fff" transform="rotate(-18 11.5 16.5)"/><ellipse cx="20.5" cy="16.5" rx="2.6" ry="3.4" fill="#fff" transform="rotate(18 20.5 16.5)"/><path d="M13 22c2 1.4 4 1.4 6 0" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g></svg>';b.append(h("span",{text:"Legal Alien"}),h("small",{text:"관리자"}));return b}
function loginEmail(v){v=v.trim();return v.indexOf("@")>-1?v:v.toLowerCase()+"@"+ID_DOMAIN}
function showId(e){var x="@"+ID_DOMAIN;return e&&e.slice(-x.length)===x?e.slice(0,-x.length):(e||"")}
var fails=0,lockUntil=0,loginNote="";
function vLogin(note){
  var id=h("input",{class:"in",type:"text",autocomplete:"username",autocapitalize:"none",spellcheck:"false",placeholder:"아이디","aria-label":"아이디",maxlength:"254"}),
      pw=h("input",{class:"in",type:"password",autocomplete:"current-password",placeholder:"비밀번호","aria-label":"비밀번호",maxlength:"200"}),
      msg=h("div",{class:"msg",role:"alert",text:note||loginNote}),btn=h("button",{class:"btn pri",type:"submit",text:"로그인"});
  loginNote="";
  var f=h("form",{class:"stack",onsubmit:function(e){e.preventDefault();
    if(Date.now()<lockUntil){msg.textContent="잠시 뒤에 다시 시도해 주세요.";return}
    if(!id.value.trim()||!pw.value){msg.textContent="아이디와 비밀번호를 입력해 주세요.";return}
    btn.disabled=true;msg.textContent="확인 중…";
    freshLogin=true;
    sb.auth.signInWithPassword({email:loginEmail(id.value),password:pw.value}).then(function(r){
      if(r.error){freshLogin=false;fails++;if(fails>=5){lockUntil=Date.now()+60000;fails=0}pw.value="";msg.textContent="아이디 또는 비밀번호가 맞지 않아요.";btn.disabled=false;pw.focus()}
      else fails=0}).catch(function(){freshLogin=false;msg.textContent="연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.";btn.disabled=false})}},id,pw,btn,msg);
  screen(h("div",{class:"card"},brandEl(),h("h1",{text:"관리자 로그인"}),f));id.focus()}
function vDenied(){
  screen(h("div",{class:"card"},brandEl(),h("h1",{text:"관리자 권한이 없어요"}),h("p",{class:"muted",style:"margin:0",text:(user&&user.email?showId(user.email)+" 계정은 ":"이 계정은 ")+"관리자로 등록되어 있지 않아요."}),
    h("div",{class:"emailrow"},h("button",{class:"btn",type:"button",onclick:function(){sb.auth.signOut()},text:"로그아웃"}),h("a",{class:"btn",href:SITE_URL,text:"사이트로 이동"}))))}
function vGateErr(key){
  screen(h("div",{class:"card"},brandEl(),h("h1",{text:"연결하지 못했어요"}),h("p",{class:"muted",style:"margin:0",text:"네트워크가 불안정하거나 서버에 닿지 못했어요. 잠시 뒤 다시 시도해 주세요."}),
    h("div",{class:"emailrow"},h("button",{class:"btn pri",type:"button",onclick:function(){root.textContent="";root.append(h("div",{class:"center"},skel(1)));gate(key)},text:"다시 시도"}),h("button",{class:"btn",type:"button",onclick:function(){sb.auth.signOut()},text:"로그아웃"}))))}
function vNoEmail(){screen(h("div",{class:"card"},brandEl(),h("h1",{text:"인증 이메일이 없어요"}),h("p",{class:"muted",style:"margin:0",text:"이 관리자 계정에 2단계 인증 코드를 받을 이메일이 지정되어 있지 않아요. README의 \"관리자 등록\" 단계에서 mfa_email을 넣어 주세요."}),h("button",{class:"btn",type:"button",onclick:function(){sb.auth.signOut()},text:"로그아웃"})))}
var freshLogin=false,cdTimer=null;
function v2FA(key){
  var code=h("input",{class:"in",type:"text",inputmode:"numeric",autocomplete:"one-time-code",maxlength:"8",placeholder:"000000","aria-label":"인증 코드 6자리",style:"letter-spacing:.35em;text-align:center;font-size:22px"}),
      info=h("p",{class:"muted",style:"margin:0",text:"인증 코드를 보내는 중…"}),msg=h("div",{class:"msg",role:"alert"}),
      ok=h("button",{class:"btn pri",type:"submit",text:"확인"}),re=h("button",{class:"btn",type:"button",disabled:true,text:"코드 다시 받기"}),left=0;
  function cd(n){clearInterval(cdTimer);left=n;function tick(){if(left>0){re.disabled=true;re.textContent="코드 다시 받기 ("+left+"초)";left--}else{clearInterval(cdTimer);re.disabled=false;re.textContent="코드 다시 받기"}}tick();if(n>0)cdTimer=setInterval(tick,1000)}
  function send(){
    re.disabled=true;msg.textContent="";
    rpc("admin_2fa_request").then(function(r){
      if(r.ok||r.reason==="wait"){info.textContent=(r.ok?"인증 코드를 ":"이미 인증 코드를 ")+r.masked+" 로 보냈어요. 10분 안에 입력해 주세요. 메일이 안 보이면 스팸함도 확인해 주세요.";cd(r.ok?60:(r.wait||60))}
      else if(r.reason==="limit"){info.textContent="";msg.textContent="코드 요청이 너무 많아요. 1시간 뒤에 다시 시도해 주세요.";cd(0);re.disabled=true}
      else if(r.reason==="no_key"){info.textContent="";msg.textContent="메일 발송 설정(Resend 키)이 안 되어 있어요. README를 확인해 주세요.";re.disabled=false;re.textContent="다시 시도"}
      else{info.textContent="";msg.textContent="코드를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.";re.disabled=false;re.textContent="다시 시도"}
    }).catch(function(){info.textContent="";msg.textContent="코드를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.";re.disabled=false;re.textContent="다시 시도"})}
  re.addEventListener("click",send);
  var f=h("form",{class:"stack",onsubmit:function(e){e.preventDefault();var v=code.value.replace(/\D/g,"");if(v.length!==6){msg.textContent="6자리 숫자를 입력해 주세요.";return}
    ok.disabled=true;msg.textContent="확인 중…";
    rpc("admin_2fa_verify",{code:v}).then(function(r){
      if(r.ok){clearInterval(cdTimer);gate(key);return}
      ok.disabled=false;code.value="";code.focus();
      msg.textContent=r.reason==="wrong"?"코드가 맞지 않아요. (남은 시도 "+r.left+"번)":r.reason==="locked"?"시도 횟수를 넘었어요. 코드를 다시 받아 주세요.":r.reason==="expired"?"코드가 만료되었어요. 코드를 다시 받아 주세요.":"확인하지 못했어요."
    }).catch(function(){ok.disabled=false;msg.textContent="확인하지 못했어요. 잠시 뒤 다시 시도해 주세요."})}},info,code,ok,re,msg);
  screen(h("div",{class:"card"},brandEl(),h("h1",{text:"2단계 인증"}),f,h("button",{class:"lnk muted",type:"button",onclick:function(){sb.auth.signOut()},text:"다른 계정으로 로그인"})));
  code.focus();
  if(freshLogin){freshLogin=false;send()}
  else{info.textContent="메일로 받은 인증 코드를 입력하거나, 새 코드를 받아 주세요.";re.disabled=false;re.textContent="코드 받기"}}
function vSetup(){screen(h("div",{class:"card"},brandEl(),h("h1",{text:"설정이 필요해요"}),h("p",{class:"muted",style:"margin:0",text:"config.js에 Supabase 주소와 anon key를 넣어 주세요. (README 4단계)"})))}

/* ---------- app shell ---------- */
function vApp(){
  root.textContent="";
  navEl=h("nav",{class:"nav","aria-label":"관리자 메뉴"},TABS.map(function(t){return h("button",{type:"button","data-r":t[0],onclick:function(){go(t[0])}},t[1])}));
  mainEl=h("main",{class:"main"});
  root.append(h("header",{class:"top"},h("div",{class:"top-in"},brandEl(),h("div",{class:"sp"}),h("div",{class:"me"},h("span",{text:showId(user.email)}),h("a",{class:"btn sm",href:SITE_URL,rel:"noopener noreferrer",text:"사이트"}),h("button",{class:"btn sm",type:"button",onclick:function(){sb.auth.signOut()},text:"로그아웃"})))),h("div",{class:"shell"},navEl,mainEl));
  badge();loadFlagCount();route()}

/* ---------- dashboard ---------- */
function stat(label,val,o){o=o||{};var inner=[h("b",{text:String(val)}),h("span",{text:label})],c="stat"+(o.alert&&val>0?" alert":"");return o.to?h("button",{class:c,type:"button",onclick:function(){go(o.to)}},inner):h("div",{class:c},inner)}
function vDash(alive){
  mainEl.append(h("h1",{text:"대시보드"}),skel(4));
  Promise.all([rpc("admin_stats"),rpc("admin_signups",{days:14}),rpc("admin_users",{q:"",lim:5,off:0}),rpc("admin_reports",{status:"open"}),rpc("admin_flag_open_count").catch(function(){return null})]).then(function(a){
    if(!alive())return;var s=a[0],days=a[1]||[],recent=a[2]||[],reps=a[3]||[];openReports=s.reports_open;if(a[4]!=null)openFlags=Number(a[4])||0;badge();
    var max=Math.max.apply(null,days.map(function(d){return Number(d.n)}).concat([1]));
    var chart=h("div",{class:"chart",role:"img","aria-label":"최근 14일 가입자 수"},days.map(function(d,i){var n=Number(d.n);return h("div",{title:d.day+" · "+n+"명"},h("em",{text:n?String(n):""}),h("i",{style:"height:"+Math.round(n/max*84)+"px"}),h("small",{text:i%2===(days.length-1)%2?d.day.slice(5).replace("-","."):""}))}));
    mainEl.textContent="";
    mainEl.append(h("h1",{text:"대시보드"}),h("div",{class:"stack"},
      h("div",{class:"cards"},stat("전체 사용자",s.users,{to:"users"}),stat("오늘 가입",s.users_today),stat("최근 7일 가입",s.users_7d),stat("미처리 신고·건의",s.reports_open,{to:"reports",alert:true}),a[4]!=null?stat("검토 중인 글·댓글",openFlags,{to:"flags",alert:true}):null,stat("전체 글",s.posts,{to:"posts"}),stat("전체 댓글",s.comments),stat("정지된 사용자",s.suspended)),
      h("div",{class:"card"},h("h2",{text:"최근 14일 가입자"}),chart),
      h("div",{class:"two"},
        h("div",{class:"card"},h("h2",{text:"최근 가입한 사용자"}),recent.length?h("div",{class:"stack"},recent.map(function(u){return h("div",{class:"who"},ava(u.nick||u.email,"sm"),h("div",{style:"min-width:0;flex:1"},userLink(u.user_id,u.nick||"(닉네임 없음)"),h("div",{class:"cell muted",text:u.email})),h("small",{class:"muted",text:ago(u.created_at)}))})):h("p",{class:"muted",text:"아직 없어요."})),
        h("div",{class:"card"},h("div",{class:"toolbar",style:"margin:0 0 10px"},h("h2",{style:"margin:0",text:"미처리 신고·건의"}),h("div",{class:"sp"}),h("button",{class:"btn sm",type:"button",onclick:function(){go("reports")},text:"모두 보기"})),reps.length?h("div",{class:"stack"},reps.slice(0,4).map(function(r){return h("div",{class:"item"},h("div",{class:"hd"},h("span",{class:"badge"+(/^\[건의\]/.test(r.type||"")?"":" red"),text:r.type||"기타"}),h("small",{class:"muted",text:ago(r.created_at)})),h("p",{class:"body clip",text:r.details}))})):h("p",{class:"muted",text:"처리할 신고가 없어요. 👍"})))))
  }).catch(function(e){if(alive()){mainEl.textContent="";mainEl.append(h("h1",{text:"대시보드"}),fail(e))}})}

/* ---------- users ---------- */
var uState={q:"",page:0};
function vUsers(alive){
  var list=h("div"),pager=h("div",{class:"pager"}),cnt=h("span",{class:"cnt",text:""}),timer=null;
  var inp=h("input",{class:"in",type:"search",placeholder:"이메일 또는 닉네임 검색",maxlength:"60","aria-label":"사용자 검색",value:uState.q,oninput:function(){clearTimeout(timer);timer=setTimeout(function(){uState.q=inp.value.trim();uState.page=0;load()},300)}});
  mainEl.append(h("h1",{text:"사용자"}),h("div",{class:"toolbar"},inp,cnt),list,pager);
  function load(){
    list.textContent="";list.append(skel(4));
    rpc("admin_users",{q:uState.q,lim:PAGE,off:uState.page*PAGE}).then(function(rows){
      if(!alive())return;rows=rows||[];var total=rows.length?Number(rows[0].total):0;
      cnt.textContent=(uState.q?"검색 결과 ":"전체 ")+total+"명";
      list.textContent="";
      if(!rows.length){list.append(h("div",{class:"card empty",text:uState.q?"검색 결과가 없어요.":"아직 가입한 사용자가 없어요."}));pager.textContent="";return}
      list.append(h("div",{class:"list"},h("div",{class:"row head"},h("span",{text:"닉네임"}),h("span",{text:"이메일"}),h("span",{text:"가입일"}),h("span",{text:"최근 접속"}),h("span",{text:"활동"}),h("span",{text:"상태"})),
        rows.map(function(u){
          var st=u.suspended?h("span",{class:"badge red",text:"정지"}):h("span",{class:"badge green",text:"정상"});
          function open(){go("user/"+u.user_id)}
          return h("div",{class:"row",role:"button",tabindex:"0",onclick:open,onkeydown:function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}}},
            h("div",{class:"who c-who"},ava(u.nick||u.email,"sm"),h("b",{text:u.nick||"(닉네임 없음)"})),
            h("div",{class:"cell c-em",text:u.email||"(이메일 없음)"}),
            h("div",{class:"c-meta"},h("span",{class:"dsk cell",text:fmt(u.created_at)}),h("span",{class:"dsk cell",text:u.last_sign_in_at?ago(u.last_sign_in_at):"—"}),h("span",{class:"cell",text:"글 "+u.posts+" · 댓글 "+u.comments}),h("span",{class:"mob",text:"가입 "+fmt(u.created_at,true)})),
            h("div",{class:"c-st"},st))})));
      var pages=Math.max(1,Math.ceil(total/PAGE));pager.textContent="";
      pager.append(h("button",{class:"btn sm",type:"button",disabled:uState.page<=0,onclick:function(){uState.page--;load()},text:"← 이전"}),h("span",{class:"cnt",text:(uState.page+1)+" / "+pages}),h("button",{class:"btn sm",type:"button",disabled:uState.page>=pages-1,onclick:function(){uState.page++;load()},text:"다음 →"}));
    }).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}
  load()}

/* ---------- marketing consent ---------- */
function csvCell(v){v=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function vMarketing(alive){
  var list=h("div"),pager=h("div",{class:"pager"}),cnt=h("span",{class:"cnt",text:""}),page=0,PG=25,exp=h("button",{class:"btn",type:"button",text:"CSV로 내보내기"});
  mainEl.append(h("h1",{text:"마케팅 수신 동의"}),h("p",{class:"muted",text:"가입할 때나 마이페이지에서 마케팅 정보 수신에 동의한 회원만 보여요. 철회한 회원은 목록에서 바로 빠져요."}),
    h("div",{class:"card",style:"margin-bottom:12px"},h("b",{text:"사용할 때 지켜주세요"}),h("p",{class:"muted",style:"margin:4px 0 0",text:"내보낸 파일은 뉴스레터·소식 발송 용도로만 쓰고, 발송이 끝나면 삭제하세요. 광고성 메일에는 제목에 (광고) 표시, 발신자 정보, 수신 거부 방법을 꼭 넣어 주세요."})),
    h("div",{class:"toolbar"},exp,cnt),list,pager);
  function load(){
    list.textContent="";list.append(skel(4));
    rpc("admin_marketing_list",{lim:PG,off:page*PG}).then(function(rows){
      if(!alive())return;rows=rows||[];var total=rows.length?Number(rows[0].total):0;
      cnt.textContent="수신 동의 "+total+"명";exp.disabled=!total;
      list.textContent="";
      if(!rows.length){list.append(h("div",{class:"card empty",text:"아직 수신 동의한 회원이 없어요."}));pager.textContent="";return}
      list.append(h("div",{class:"list"},rows.map(function(u){
        return h("div",{class:"row",style:"display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--line)"},
          h("div",{style:"min-width:0"},h("b",{text:u.nick||"(닉네임 없음)"}),h("div",{class:"muted",style:"overflow-wrap:anywhere",text:u.email})),
          h("div",{class:"muted",style:"font-size:13px;text-align:right"},h("div",{text:"동의 "+(u.opted_at?fmt(u.opted_at):"—")}),h("div",{text:"가입 "+fmt(u.created_at)})))})));
      var pages=Math.max(1,Math.ceil(total/PG));pager.textContent="";
      pager.append(h("button",{class:"btn sm",type:"button",disabled:page<=0,onclick:function(){page--;load()},text:"← 이전"}),h("span",{class:"cnt",text:(page+1)+" / "+pages}),h("button",{class:"btn sm",type:"button",disabled:page>=pages-1,onclick:function(){page++;load()},text:"다음 →"}))
    }).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}
  exp.onclick=function(){
    exp.disabled=true;var all=[];
    (function next(){rpc("admin_marketing_list",{lim:500,off:all.length}).then(function(rows){rows=rows||[];all=all.concat(rows);
      if(rows.length&&all.length<Number(rows[0].total))return next();
      var lines=[["이메일","닉네임","동의·변경일","가입일"].map(csvCell).join(",")].concat(all.map(function(u){return [u.email,u.nick,u.opted_at?fmt(u.opted_at):"",fmt(u.created_at)].map(csvCell).join(",")}));
      var blob=new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}),a=document.createElement("a"),d=new Date();
      a.href=URL.createObjectURL(blob);a.download="legalalien-marketing-"+d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)+".csv";
      document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1500);
      toast(all.length+"명을 내보냈어요");exp.disabled=false}).catch(function(e){toast(errText(e));exp.disabled=false})})()};
  load()}

/* ---------- one user ---------- */
function fact(k,v){return h("div",null,h("small",{text:k}),h("b",{text:v==null||v===""?"—":String(v)}))}
function vUser(alive,uid){
  var top=h("div"),body=h("div");
  mainEl.append(h("button",{class:"back",type:"button",onclick:function(){go("users")},text:"← 사용자 목록"}),top,body);top.append(skel(2));
  var tab="posts";
  function load(){
    rpc("admin_user_detail",{uid:uid}).then(function(u){
      if(!alive())return;top.textContent="";
      if(!u){top.append(h("div",{class:"card empty",text:"사용자를 찾을 수 없어요."}));return}
      var st=[];if(u.is_admin)st.push(h("span",{class:"badge",text:"관리자"}));st.push(u.suspended?h("span",{class:"badge red",text:"정지됨"}):h("span",{class:"badge green",text:"정상"}));
      var acts=[];
      if(!u.is_admin){
        acts.push(u.suspended?h("button",{class:"btn",type:"button",onclick:function(){setSusp(false)},text:"정지 해제"}):h("button",{class:"btn danger",type:"button",onclick:function(){setSusp(true)},text:"사용자 정지"}));
      }
      function setSusp(on){
        ask({title:on?"이 사용자를 정지할까요?":"정지를 해제할까요?",msg:on?"정지하면 글·댓글·좋아요·신고를 할 수 없고 다시 로그인할 수 없어요. 이미 쓴 글은 그대로 남아요. 언제든 해제할 수 있어요.":"다시 글을 쓰고 로그인할 수 있게 돼요.",reason:on,ok:on?"정지":"해제",danger:on}).then(function(a){
          if(!a.ok)return;rpc("admin_set_suspended",{uid:uid,on_:on,why:a.reason||""}).then(function(){toast(on?"정지했어요":"해제했어요");load()}).catch(function(e){toast(errText(e))})})}
      top.append(h("div",{class:"card"},
        h("div",{class:"uhead"},ava(u.nick||u.email,"lg",u),h("div",{class:"t"},h("h1",{text:u.nick||"(닉네임 없음)"}),h("div",{class:"emailrow"},h("span",{text:u.email||"(이메일 없음)"}),u.email?h("button",{class:"btn sm",type:"button",onclick:function(){copy(u.email)},text:"복사"}):null),h("div",{class:"emailrow",style:"margin-top:6px"},st)),h("div",{class:"emailrow"},acts)),
        u.suspended&&u.suspended_reason?h("p",{class:"muted",style:"margin:10px 0 0",text:"정지 사유: "+u.suspended_reason}):null,
        h("div",{class:"facts"},fact("가입일",fmt(u.created_at)),fact("최근 로그인",u.last_sign_in_at?fmt(u.last_sign_in_at):"—"),fact("이메일 인증",u.email_confirmed_at?"완료":"미완료"),fact("작성한 글",u.posts+"개"),fact("작성한 댓글",u.comments+"개"),fact("누른 좋아요",u.likes_given+"개"),fact("보낸 신고",u.reports_sent+"건"),fact("사용자 ID",u.user_id))));
      drawTabs(u)
    }).catch(function(e){if(alive()){top.textContent="";top.append(fail(e))}})}
  function drawTabs(u){
    body.textContent="";var pane=h("div",{class:"stack"});
    var defs=[["posts","작성한 글 ("+u.posts+")"],["comments","작성한 댓글 ("+u.comments+")"],["reports","보낸 신고·건의 ("+u.reports_sent+")"],["nicks","닉네임 이력"]];
    var bar=h("div",{class:"tabs",role:"tablist"});
    function paint(){bar.textContent="";defs.forEach(function(d){bar.append(h("button",{type:"button",role:"tab","aria-selected":String(tab===d[0]),onclick:function(){tab=d[0];paint();fill()},text:d[1]}))})}
    function fill(){pane.textContent="";pane.append(skel(3));
      if(tab==="posts")sb.from("posts").select("*").eq("user_id",uid).order("created_at",{ascending:false}).limit(100).then(function(r){if(!alive())return;pane.textContent="";if(r.error){pane.append(fail(r.error));return}
        if(!r.data.length){pane.append(h("div",{class:"card empty",text:"작성한 글이 없어요."}));return}r.data.forEach(function(p){pane.append(postItem(p,{hideAuthor:true}))})});
      else if(tab==="comments")sb.from("comments").select("*").eq("user_id",uid).order("created_at",{ascending:false}).limit(100).then(function(r){
        if(!alive())return;if(r.error){pane.textContent="";pane.append(fail(r.error));return}
        var ids=[];r.data.forEach(function(c){if(ids.indexOf(c.post_id)<0)ids.push(c.post_id)});
        (ids.length?sb.from("posts").select("id,title").in("id",ids):Promise.resolve({data:[]})).then(function(pr){
          if(!alive())return;pane.textContent="";var T={};(pr.data||[]).forEach(function(p){T[p.id]=p.title});
          if(!r.data.length){pane.append(h("div",{class:"card empty",text:"작성한 댓글이 없어요."}));return}
          r.data.forEach(function(c){pane.append(commentItem(c,T[c.post_id]))})})});
      else if(tab==="nicks")rpc("admin_nick_history",{uid:uid,lim:100}).then(function(rows){if(!alive())return;pane.textContent="";rows=rows||[];
        var first=rows.length?rows[rows.length-1].old_nick:(u.nick||"");
        pane.append(h("p",{class:"muted",style:"margin:0 0 8px",text:rows.length?"닉네임을 바꾼 기록이에요. 최신순으로 보여요.":"가입한 뒤 닉네임을 바꾼 적이 없어요."}));
        var box=h("div",{class:"stack"});
        rows.forEach(function(r){box.append(h("div",{class:"card",style:"padding:12px 14px"},h("div",{style:"font-weight:700;overflow-wrap:anywhere"},h("span",{class:"muted",text:r.old_nick}),h("span",{text:"  →  "}),h("span",{text:r.new_nick})),h("div",{class:"muted",style:"margin-top:4px",text:fmt(r.changed_at)+" · "+ago(r.changed_at)})))});
        box.append(h("div",{class:"card",style:"padding:12px 14px"},h("div",{style:"font-weight:700;overflow-wrap:anywhere",text:first}),h("div",{class:"muted",style:"margin-top:4px",text:fmt(u.created_at)+" · 가입 당시 닉네임"})));
        pane.append(box)}).catch(function(e){if(alive()){pane.textContent="";pane.append(fail(e))}});
      else rpc("admin_reports",{status:"all",target_uid:uid}).catch(function(){return rpc("admin_reports",{status:"all"})}).then(function(rows){if(!alive())return;pane.textContent="";rows=(rows||[]).filter(function(r){return r.user_id===uid});
        if(!rows.length){pane.append(h("div",{class:"card empty",text:"보낸 신고·건의가 없어요."}));return}rows.forEach(function(r){pane.append(reportItem(r,{hideUser:true}))})}).catch(function(e){if(alive()){pane.textContent="";pane.append(fail(e))}})}
    paint();body.append(bar,pane);fill()}
  load()}

function flagBtn(kind,id){
  var b=h("button",{class:"btn sm",type:"button",text:"검토 목록에 추가",onclick:function(){b.disabled=true;
    rpc("admin_flag_manual",{k:kind,tid:id,memo:""}).then(function(){b.textContent="검토 목록에 추가됨";toast("콘텐츠 검토 탭에 추가했어요");loadFlagCount()}).catch(function(e){b.disabled=false;toast(errText(e))})}});
  return b}
function delPost(p,card){
  ask({title:"이 글을 삭제할까요?",msg:"「"+(p.title||p.body.slice(0,30))+"」 글과 사진이 지워지고 되돌릴 수 없어요.",ok:"삭제",danger:true}).then(function(a){
    if(!a.ok)return;
    sb.from("posts").delete().eq("id",p.id).select("id").then(function(r){
      if(r.error||!r.data||!r.data.length){toast("삭제하지 못했어요. 권한 설정(admin-setup.sql)을 확인해 주세요.");return}
      if(p.photos&&p.photos.length)sb.storage.from("post-photos").remove(p.photos);
      card.remove();toast("글을 삭제했어요")})})}
function postItem(p,o){
  o=o||{};var body=h("p",{class:"body clip",text:p.body}),more=null,card;
  if(p.body.length>140||p.body.indexOf("\n")>-1){more=h("button",{class:"lnk",type:"button","aria-expanded":"false",onclick:function(){var c=body.classList.toggle("clip");more.textContent=c?"펼치기":"접기";more.setAttribute("aria-expanded",String(!c))},text:"펼치기"})}
  card=h("article",{class:"item"},
    h("div",{class:"hd"},h("b",{text:p.title||"(제목 없음)"}),h("span",{class:"badge",text:CAT[p.cat]||CAT.talk})),
    h("div",{class:"meta"},o.hideAuthor?null:userLink(p.user_id,NICK[p.user_id]||p.nick||"(알 수 없음)"),h("span",{text:fmt(p.created_at)}),h("span",{text:ago(p.created_at)}),p.edited_at?h("span",{text:"수정됨 "+fmt(p.edited_at,true)}):null),
    body,more,
    p.photos&&p.photos.length?h("div",{class:"photos"},p.photos.filter(function(x){return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(x)}).map(function(x){var u=sb.storage.from("post-photos").getPublicUrl(x).data.publicUrl;return h("a",{href:u,target:"_blank",rel:"noopener noreferrer"},h("img",{src:u,alt:"첨부 사진",loading:"lazy"}))})):null,
    h("div",{class:"act"},flagBtn("post",p.id),h("button",{class:"btn sm danger",type:"button",onclick:function(){delPost(p,card)},text:"글 삭제"})));
  return card}
function commentItem(c,title){
  var card,body=h("p",{class:"body",text:c.deleted?"(삭제된 댓글)":c.body});
  card=h("article",{class:"item"},h("div",{class:"hd"},h("b",{text:title?"「"+title+"」에 단 "+(c.parent_id?"답글":"댓글"):"댓글"}),c.deleted?h("span",{class:"badge gray",text:"숨김"}):null),h("div",{class:"meta"},h("span",{text:fmt(c.created_at)}),h("span",{text:ago(c.created_at)})),body,
    c.deleted?null:h("div",{class:"act"},flagBtn("comment",c.id),h("button",{class:"btn sm danger",type:"button",text:"댓글 삭제",onclick:function(){
      ask({title:"이 댓글을 삭제할까요?",msg:"댓글은 \"삭제된 댓글\"로 바뀌고 되돌릴 수 없어요.",ok:"삭제",danger:true}).then(function(a){if(!a.ok)return;
        sb.from("comments").update({deleted:true,body:""}).eq("id",c.id).select("id").then(function(r){if(r.error||!r.data||!r.data.length){toast("삭제하지 못했어요. 권한 설정(admin-setup.sql)을 확인해 주세요.");return}
          body.textContent="(삭제된 댓글)";card.querySelector(".act").remove();toast("댓글을 삭제했어요")})})}})));
  return card}

/* ---------- reports ---------- */
function reportItem(r,o){
  o=o||{};var card,st=r.resolved_at?h("span",{class:"badge green",text:"처리됨 "+fmt(r.resolved_at,true)}):h("span",{class:"badge red",text:"미처리"});
  function toggle(btn){btn.disabled=true;rpc("admin_resolve_report",{rid:r.id,done:!r.resolved_at}).then(function(){r.resolved_at=r.resolved_at?null:new Date().toISOString();openReports+=r.resolved_at?-1:1;if(openReports<0)openReports=0;badge();if(o.onchange)o.onchange(r);else{var n=reportItem(r,o);card.replaceWith(n)}}).catch(function(e){btn.disabled=false;toast(errText(e))})}
  var tb=h("button",{class:"btn sm "+(r.resolved_at?"":"pri"),type:"button",onclick:function(){toggle(tb)},text:r.resolved_at?"다시 열기":"처리 완료"});
  card=h("article",{class:"item"},
    h("div",{class:"hd"},h("span",{class:"badge"+(/^\[건의\]/.test(r.type||"")?"":" red"),text:r.type||"기타"}),st,r.lang?h("span",{class:"badge gray",text:r.lang==="ko"?"한국어":r.lang==="en"?"English":r.lang}):null,h("span",{class:"sp"}),h("small",{class:"muted",text:fmt(r.created_at)+" · "+ago(r.created_at)})),
    r.place?h("div",{class:"meta",style:"margin-top:8px"},h("span",{text:"관련 글/장소: "+r.place})):null,
    h("p",{class:"body",text:r.details}),
    h("div",{class:"meta",style:"margin-top:8px"},o.hideUser?null:h("span",null,(/^\[건의\]/.test(r.type||"")?"보낸 사람: ":"신고자: "),r.user_id?userLink(r.user_id,(r.nick||"(닉네임 없음)")+(r.email?" · "+r.email:"")):h("span",{text:"알 수 없음"}))),
    h("div",{class:"act"},tb,r.place&&!o.hideUser?h("button",{class:"btn sm",type:"button",onclick:function(){go("posts?q="+encodeURIComponent(r.place.slice(0,40)))},text:"글 관리에서 찾기"}):null));
  return card}
var rFilter="open",rKind="all";
function vReports(alive){
  var all=[],list=h("div",{class:"stack"}),bar=h("div",{class:"pills",role:"group","aria-label":"처리 상태 필터"}),kbar=h("div",{class:"pills",role:"group","aria-label":"종류 필터"});
  mainEl.append(h("h1",{text:"신고·건의"}),h("div",{class:"toolbar"},bar),h("div",{class:"toolbar",style:"margin-top:-4px"},kbar),list);list.append(skel(3));
  function paint(){
    var open=all.filter(function(r){return !r.resolved_at}).length,done=all.length-open;
    bar.textContent="";[["open","미처리 ("+open+")"],["done","처리됨 ("+done+")"],["all","전체 ("+all.length+")"]].forEach(function(f){bar.append(h("button",{class:"pill",type:"button","aria-pressed":String(rFilter===f[0]),onclick:function(){rFilter=f[0];paint()},text:f[1]}))});
    kbar.textContent="";[["all","전체 종류"],["report","신고"],["suggest","건의"]].forEach(function(f){kbar.append(h("button",{class:"pill",type:"button","aria-pressed":String(rKind===f[0]),onclick:function(){rKind=f[0];paint()},text:f[1]}))});
    var rows=all.filter(function(r){var sg=/^\[건의\]/.test(r.type||"");return (rKind==="all"||(rKind==="suggest")===sg)&&(rFilter==="all"||(rFilter==="open"?!r.resolved_at:!!r.resolved_at))});
    list.textContent="";if(!rows.length){list.append(h("div",{class:"card empty",text:rFilter==="open"?"처리할 신고·건의가 없어요. 👍":"신고·건의가 없어요."}));return}
    rows.forEach(function(r){list.append(reportItem(r,{onchange:paint}))})}
  rpc("admin_reports",{status:"all"}).then(function(rows){if(!alive())return;all=rows||[];openReports=all.filter(function(r){return !r.resolved_at}).length;badge();paint()}).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}

/* ---------- content review ---------- */
var FREASON={sexual:"성적·음란",gambling:"도박",drugs:"마약",spam:"스팸·사기 의심",manual:"관리자 추가"},FMODE={loose:"넓게 찾기",plain:"그대로 포함",whole:"영어 단어"};
var fFilter="review",fReason="all";
function delFlagged(f,rerender){
  var isPost=f.kind==="post";
  ask({title:isPost?"이 글을 삭제할까요?":"이 댓글을 삭제할까요?",msg:"삭제해도 검토 기록과 내용 사본은 남아요. 되돌릴 수는 없어요.",ok:"삭제",danger:true}).then(function(a){
    if(!a.ok)return;
    var q=isPost?sb.from("posts").delete().eq("id",f.target_id).select("id"):sb.from("comments").update({deleted:true,body:""}).eq("id",f.target_id).select("id");
    q.then(function(r){
      if(r.error||!r.data||!r.data.length){toast("삭제하지 못했어요. 권한 설정(admin-setup.sql)을 확인해 주세요.");return}
      if(isPost&&f.photos&&f.photos.length)sb.storage.from("post-photos").remove(f.photos);
      f.target_exists=false;f.target_deleted_at=new Date().toISOString();rerender();toast("삭제했어요. 이제 '처리 완료'를 눌러 주세요")})})}
function flagItem(f,o){
  var done=!!f.resolved_at,card,body=h("p",{class:"body clip",text:f.body||"(내용 없음)"}),more=null,memo=null;
  if((f.body||"").length>140||(f.body||"").indexOf("\n")>-1){more=h("button",{class:"lnk",type:"button","aria-expanded":"false",onclick:function(){var c=body.classList.toggle("clip");more.textContent=c?"펼치기":"접기";more.setAttribute("aria-expanded",String(!c))},text:"펼치기"})}
  var who=f.user_id?userLink(f.user_id,(f.cur_nick||f.nick||"(닉네임 없음)")+(f.email?" · "+f.email:"")):h("span",{class:"muted",text:(f.nick||"탈퇴한 사용자")+" (탈퇴)"});
  var photos=f.target_exists&&f.kind==="post"&&f.photos&&f.photos.length?h("div",{class:"photos"},f.photos.filter(function(x){return /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/.test(x)}).map(function(x){var u=sb.storage.from("post-photos").getPublicUrl(x).data.publicUrl;return h("a",{href:u,target:"_blank",rel:"noopener noreferrer"},h("img",{src:u,alt:"첨부 사진",loading:"lazy"}))})):null;
  var acts=[];
  if(!done){
    memo=h("input",{class:"in",maxlength:"200",placeholder:"메모 (선택) 예: 광고라서 삭제함 / 문제 없어 유지","aria-label":"처리 메모",style:"flex:1 1 220px"});
    if(f.target_exists)acts.push(h("button",{class:"btn sm danger",type:"button",onclick:function(){delFlagged(f,function(){o.onchange()})},text:f.kind==="post"?"글 삭제":"댓글 삭제"}));
    var ok=h("button",{class:"btn sm pri",type:"button",text:"처리 완료",onclick:function(){ok.disabled=true;
      var m=memo.value.trim();
      rpc("admin_resolve_flag",{fid:f.id,memo:m}).then(function(){f.resolved_at=new Date().toISOString();f.outcome=f.target_exists?"kept":"deleted";f.note=m;f.resolved_by_email=user.email;openFlags=Math.max(0,openFlags-1);badge();o.onchange()}).catch(function(e){ok.disabled=false;toast(errText(e))})}});
    acts.push(ok)}
  else{
    var re=h("button",{class:"btn sm",type:"button",text:"다시 열기",onclick:function(){re.disabled=true;
      rpc("admin_reopen_flag",{fid:f.id}).then(function(){f.resolved_at=null;f.outcome=null;f.resolved_by_email=null;openFlags+=1;badge();o.onchange()}).catch(function(e){re.disabled=false;toast(errText(e))})}});
    acts.push(re)}
  if(f.user_id)acts.push(h("button",{class:"btn sm",type:"button",onclick:function(){go("user/"+f.user_id)},text:"작성자 보기"}));
  card=h("article",{class:"item"},
    h("div",{class:"hd"},h("span",{class:"badge gray",text:f.kind==="post"?"글":"댓글"}),(f.reasons||[]).map(function(r){return h("span",{class:"badge red",text:FREASON[r]||r})}),
      done?h("span",{class:"badge green",text:"처리 완료 "+fmt(f.resolved_at,true)}):h("span",{class:"badge red",text:"검토 중"}),
      f.edited_at?h("span",{class:"badge gray",text:"작성자 수정 "+fmt(f.edited_at,true)}):null,
      done?h("span",{class:"badge gray",text:f.outcome==="deleted"?"삭제됨":"유지"}):(!f.target_exists?h("span",{class:"badge gray",text:"이미 삭제됨"}):null),
      h("span",{class:"sp"}),h("small",{class:"muted",text:"감지 "+fmt(f.created_at)+" · "+ago(f.created_at)})),
    f.kind==="post"?h("div",{class:"hd",style:"margin-top:6px"},h("b",{text:f.title||"(제목 없음)"})):null,
    body,more,photos,
    (f.matched&&f.matched.length)?h("div",{class:"meta",style:"margin-top:8px"},h("span",{text:"감지된 단어: "+f.matched.join(", ")})):null,
    h("div",{class:"meta",style:"margin-top:6px"},h("span",null,"작성자: ",who),f.posted_at?h("span",{text:"작성 "+fmt(f.posted_at)}):null,f.author_flags>1?h("span",{class:"badge red",text:"이 사용자 검토 "+f.author_flags+"건"}):null,
      (!f.target_exists&&f.target_deleted_at)?h("span",{text:"원문 삭제 "+fmt(f.target_deleted_at)}):null),
    done&&(f.note||f.resolved_by_email)?h("div",{class:"meta",style:"margin-top:6px"},f.note?h("span",{text:"메모: "+f.note}):null,f.resolved_by_email?h("span",{text:"처리자: "+showId(f.resolved_by_email)}):null):null,
    h("div",{class:"act"},memo,acts));
  return card}
function vFlags(alive){
  var all=[],list=h("div",{class:"stack"}),bar=h("div",{class:"pills",role:"group","aria-label":"처리 상태 필터"}),rbar=h("div",{class:"pills",role:"group","aria-label":"사유 필터"});
  var wbox=h("div");
  mainEl.append(h("h1",{text:"콘텐츠 검토"}),
    h("p",{class:"muted",style:"margin:-6px 0 12px;font-size:13px",text:"성적·도박·마약·스팸이 의심되는 단어가 들어간 글·댓글이 자동으로 여기에 모여요. 글은 자동으로 지워지지 않아요. 보고 삭제가 필요하면 삭제한 뒤, 필요 없으면 바로 '처리 완료'를 눌러 주세요. 지워도 기록은 남아요."}),
    h("div",{class:"toolbar"},bar),h("div",{class:"toolbar",style:"margin-top:-4px"},rbar),list,wbox);list.append(skel(3));
  function paint(){
    var open=all.filter(function(r){return !r.resolved_at}).length,dn=all.length-open;openFlags=open;badge();
    bar.textContent="";[["review","검토 중 ("+open+")"],["done","처리 완료 ("+dn+")"],["all","전체 ("+all.length+")"]].forEach(function(x){bar.append(h("button",{class:"pill",type:"button","aria-pressed":String(fFilter===x[0]),onclick:function(){fFilter=x[0];paint()},text:x[1]}))});
    rbar.textContent="";[["all","모든 사유"],["sexual","성적·음란"],["gambling","도박"],["drugs","마약"],["spam","스팸·사기 의심"],["manual","관리자 추가"]].forEach(function(x){rbar.append(h("button",{class:"pill",type:"button","aria-pressed":String(fReason===x[0]),onclick:function(){fReason=x[0];paint()},text:x[1]}))});
    var rows=all.filter(function(r){return (fFilter==="all"||(fFilter==="review"?!r.resolved_at:!!r.resolved_at))&&(fReason==="all"||(r.reasons||[]).indexOf(fReason)>-1)});
    if(fFilter==="done")rows.sort(function(a,b){return new Date(b.resolved_at)-new Date(a.resolved_at)});
    list.textContent="";if(!rows.length){list.append(h("div",{class:"card empty",text:fFilter==="review"?"검토할 글이 없어요. 👍":"기록이 없어요."}));return}
    rows.forEach(function(r){list.append(flagItem(r,{onchange:paint}))})}
  function load(){return rpc("admin_flags",{status:"all"}).then(function(rows){if(!alive())return;all=rows||[];paint()}).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}
  load();wbox.append(wordsPanel(alive,load))}
function wordsPanel(alive,reload){
  var words=null,opened=false,card=h("div",{class:"card"}),inner=h("div",{style:"display:none"}),tg=h("button",{class:"btn sm",type:"button","aria-expanded":"false",text:"감시 단어 관리 ▾"});
  var chips=h("div");
  var wi=h("input",{class:"in",maxlength:"40",placeholder:"새 단어 (2자 이상)","aria-label":"새 감시 단어"});
  var wr=h("select",{class:"in","aria-label":"사유"},["sexual","gambling","drugs","spam"].map(function(k){return h("option",{value:k,text:FREASON[k]})}));
  var wm=h("select",{class:"in","aria-label":"찾는 방식"},[["loose","넓게 찾기 (띄어쓰기·기호 무시, 한국어 추천)"],["plain","그대로 포함"],["whole","영어 단어 단위 (sex가 Essex에 걸리지 않게)"]].map(function(x){return h("option",{value:x[0],text:x[1]})}));
  var rd=h("select",{class:"in","aria-label":"검사 기간"},[[30,"최근 30일"],[90,"최근 90일"],[365,"최근 1년"]].map(function(x){return h("option",{value:String(x[0]),text:x[1]})}));
  function paintW(){
    chips.textContent="";
    ["sexual","gambling","drugs","spam"].forEach(function(k){
      var ws=(words||[]).filter(function(w){return w.reason===k});
      chips.append(h("div",{class:"wgrp",text:FREASON[k]+" ("+ws.length+")"}),h("div",{class:"wchips"},ws.map(function(w){
        var c=h("span",{class:"wchip"+(w.active?"":" off"),title:FMODE[w.mode]||w.mode},
          h("button",{type:"button","aria-pressed":String(w.active),"aria-label":w.word+(w.active?" 끄기":" 켜기"),onclick:function(){rpc("admin_flag_word_toggle",{wid:w.id,on_:!w.active}).then(function(){w.active=!w.active;paintW()}).catch(function(e){toast(errText(e))})},text:w.word}),
          h("button",{class:"x",type:"button","aria-label":w.word+" 삭제",onclick:function(){rpc("admin_flag_word_delete",{wid:w.id}).then(function(){words=words.filter(function(x){return x.id!==w.id});paintW()}).catch(function(e){toast(errText(e))})},text:"×"}));
        return c})))})}
  function loadW(){rpc("admin_flag_words").then(function(r){if(!alive())return;words=r||[];paintW()}).catch(function(e){chips.textContent="";chips.append(fail(e))})}
  var addb=h("button",{class:"btn sm pri",type:"button",text:"추가",onclick:function(){var w=wi.value.trim();if(w.length<2){toast("단어는 2자 이상 입력해 주세요");return}
    addb.disabled=true;rpc("admin_flag_word_save",{w:w,r:wr.value,m:wm.value}).then(function(){wi.value="";addb.disabled=false;toast("추가했어요. 지난 글에도 적용하려면 '다시 검사'를 눌러 주세요");loadW()}).catch(function(e){addb.disabled=false;toast(errText(e))})}});
  var scan=h("button",{class:"btn sm",type:"button",text:"다시 검사",onclick:function(){scan.disabled=true;
    rpc("admin_flag_rescan",{days:Number(rd.value)}).then(function(n){scan.disabled=false;toast(Number(n)?"새로 "+n+"건을 찾았어요":"새로 찾은 글이 없어요");if(Number(n))reload()}).catch(function(e){scan.disabled=false;toast(errText(e))})}});
  tg.onclick=function(){opened=!opened;inner.style.display=opened?"block":"none";tg.setAttribute("aria-expanded",String(opened));tg.textContent="감시 단어 관리 "+(opened?"▴":"▾");if(opened&&!words)loadW()};
  inner.append(h("p",{class:"muted",style:"font-size:13px;margin:10px 0",text:"단어를 누르면 켜고 끌 수 있고, ×를 누르면 지워져요. 한국어는 '넓게 찾기', 영어 짧은 단어는 '영어 단어 단위'를 추천해요."}),
    h("div",{class:"wform"},wi,wr,wm,addb),
    h("div",{class:"wform",style:"align-items:center"},h("span",{class:"muted",style:"font-size:13px",text:"지난 글·댓글도 지금 단어로 다시 검사:"}),rd,scan),chips);
  card.append(h("div",{class:"toolbar",style:"margin:0"},h("h2",{style:"margin:0",text:"감시 단어"}),h("div",{class:"sp"}),tg),inner);
  return card}

/* ---------- posts ---------- */
function vPosts(alive,q0){
  var qv="";try{var m=/(?:^|&)q=([^&]*)/.exec(q0||"");if(m)qv=decodeURIComponent(m[1])}catch(e){}
  var all=[],list=h("div",{class:"stack"}),cnt=h("span",{class:"cnt"});
  var inp=h("input",{class:"in",type:"search",placeholder:"제목·내용·작성자 검색",maxlength:"60","aria-label":"글 검색",value:qv,oninput:paint});
  mainEl.append(h("h1",{text:"글 관리"}),h("div",{class:"toolbar"},inp,cnt),list);list.append(skel(3));
  function paint(){
    var ws=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var rows=all.filter(function(p){var hay=((p.title||"")+" "+p.body+" "+(p.nick||"")+" "+(NICK[p.user_id]||"")).toLowerCase();return ws.every(function(w){return hay.indexOf(w)>-1})});
    cnt.textContent=(ws.length?"검색 결과 ":"최근 글 ")+rows.length+"개";list.textContent="";
    if(!rows.length){list.append(h("div",{class:"card empty",text:"글이 없어요."}));return}
    rows.slice(0,100).forEach(function(p){list.append(postItem(p))});
    if(rows.length>100)list.append(h("p",{class:"muted",style:"text-align:center",text:"100개까지만 보여요. 검색어를 넣어 좁혀 보세요."}))}
  var seq=0,tmr=null;
  function load(){
    var ws=inp.value.trim().split(/\s+/).map(function(w){return w.replace(/[,()*%\\"]/g,"")}).filter(Boolean).slice(0,5),n=++seq;
    Promise.all(ws.map(function(w){return sb.from("profiles").select("user_id").ilike("nick","%"+w+"%").limit(50).then(function(r){return (r.data||[]).map(function(x){return x.user_id})}).catch(function(){return []})})).then(function(idl){
      var qy=sb.from("posts").select("*");
      ws.forEach(function(w,i){qy=qy.or("title.ilike.*"+w+"*,body.ilike.*"+w+"*,nick.ilike.*"+w+"*"+(idl[i].length?",user_id.in.("+idl[i].join(",")+")":""))});
      return qy.order("created_at",{ascending:false}).limit(ws.length?200:300)}).then(function(r){if(!alive()||n!==seq)return;if(r.error){list.textContent="";list.append(fail(r.error));return}all=r.data||[];return curNicks(all).then(function(){if(alive()&&n===seq)paint()})})}
  inp.oninput=function(){paint();clearTimeout(tmr);tmr=setTimeout(function(){if(alive())load()},350)};
  load()}

/* ---------- popups ---------- */
var PTABS=[["main","홈"],["home","커뮤니티"],["help","도움"],["me","마이페이지"]],PLANG={all:"모든 언어",en:"English만",ko:"한국어만"};
function popUrl(path){return sb.storage.from("popups").getPublicUrl(path).data.publicUrl}
function localInput(iso){if(!iso)return "";var d=new Date(iso);return d.getFullYear()+"-"+two(d.getMonth()+1)+"-"+two(d.getDate())+"T"+two(d.getHours())+":"+two(d.getMinutes())}
function popStatus(p){var n=Date.now();if(!p.active)return["꺼짐","gray"];if(!(p.tabs||[]).length)return["탭 미선택","red"];if(p.starts_at&&new Date(p.starts_at)>n)return["예약됨",""];if(p.ends_at&&new Date(p.ends_at)<=n)return["기간 종료","gray"];return["노출 중","green"]}
function popPayload(p,o){var x={id:p.id,title:p.title,image_path:p.image_path,img_w:p.img_w,img_h:p.img_h,alt:p.alt,link_url:p.link_url||"",tabs:p.tabs,lang:p.lang,active:p.active,starts_at:p.starts_at||"",ends_at:p.ends_at||""};for(var k in o)x[k]=o[k];return x}
// Shrinks the picture in the browser (longest side 1200px) so pages load fast. GIFs are kept as they are.
function prepImage(file){
  return new Promise(function(res,rej){
    if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type))return rej(new Error("type"));
    var url=URL.createObjectURL(file),img=new Image();
    img.onerror=function(){URL.revokeObjectURL(url);rej(new Error("load"))};
    img.onload=function(){
      URL.revokeObjectURL(url);var w=img.naturalWidth,hh=img.naturalHeight;if(!w||!hh)return rej(new Error("load"));
      if(file.type==="image/gif"){if(file.size>3145728)return rej(new Error("gif"));return res({blob:file,type:"image/gif",ext:"gif",w:w,h:hh})}
      var sc=Math.min(1,1200/Math.max(w,hh)),cw=Math.round(w*sc),ch=Math.round(hh*sc),c=document.createElement("canvas");c.width=cw;c.height=ch;
      var g=c.getContext("2d");g.drawImage(img,0,0,cw,ch);
      c.toBlob(function(b){
        if(b&&b.type==="image/webp")return fin(b,"webp");
        var c2=document.createElement("canvas");c2.width=cw;c2.height=ch;var g2=c2.getContext("2d");g2.fillStyle="#fff";g2.fillRect(0,0,cw,ch);g2.drawImage(img,0,0,cw,ch);
        c2.toBlob(function(b2){b2?fin(b2,"jpg"):rej(new Error("enc"))},"image/jpeg",.88)},"image/webp",.9);
      function fin(b,ext){if(b.size>3145728)return rej(new Error("big"));res({blob:b,type:b.type,ext:ext,w:cw,h:ch})}};
    img.src=url})}
function popImgErr(e){var m=e&&e.message;return m==="type"?"JPG, PNG, WebP, GIF 이미지만 올릴 수 있어요.":m==="gif"?"GIF는 3MB 이하만 올릴 수 있어요.":m==="big"?"이미지 용량이 너무 커요. 더 작은 이미지를 써 주세요.":"이미지를 읽지 못했어요. 다른 파일로 시도해 주세요."}
function popPreview(p,src){
  var prev=document.activeElement;
  function done(){mask.remove();document.removeEventListener("keydown",esc,true);prev&&prev.focus&&prev.focus()}
  function esc(e){if(e.key==="Escape"){e.stopImmediatePropagation();done()}}
  var img=h("img",{src:src,alt:p.alt||"",style:"display:block;width:100%;height:auto;max-height:60vh;object-fit:contain;background:#f4f2fb"+(p.link_url?";cursor:pointer":"")});
  var mask=h("div",{class:"mask",onclick:function(e){if(e.target===mask)done()}},h("div",{class:"dlg",style:"padding:0;overflow:hidden;max-width:380px;gap:0",role:"dialog","aria-modal":"true","aria-label":"팝업 미리보기"},
    h("div",{class:"muted",style:"padding:8px 12px;font-size:12px;background:var(--soft);color:var(--brand)",text:"미리보기 · 방문자에게는 이렇게 보여요"+(p.link_url?" (클릭하면 링크가 새 창으로 열려요)":" (링크 없음: 클릭해도 아무 일도 없어요)")}),
    p.link_url?h("a",{href:p.link_url,target:"_blank",rel:"noopener noreferrer"},img):img,
    h("div",{style:"display:flex;border-top:1px solid var(--line)"},h("button",{type:"button",class:"btn",style:"flex:1;border:0;border-radius:0;min-height:46px",text:"오늘 하루 열지 않기"}),h("button",{type:"button",class:"btn",style:"flex:1;border:0;border-left:1px solid var(--line);border-radius:0;min-height:46px;font-weight:700",onclick:done,text:"닫기"}))));
  document.addEventListener("keydown",esc,true);document.body.append(mask)}
function popEditor(p,onsaved){
  var isNew=!p,cur=p||{title:"",image_path:"",img_w:0,img_h:0,alt:"",link_url:"",tabs:["main"],lang:"all",active:true,starts_at:null,ends_at:null};
  var newImg=null,prev=document.activeElement;
  function done(){mask.remove();document.removeEventListener("keydown",esc);prev&&prev.focus&&prev.focus()}
  function esc(e){if(e.key==="Escape")done()}
  var file=h("input",{type:"file",accept:"image/jpeg,image/png,image/webp,image/gif","aria-label":"팝업 이미지"});
  var pv=h("img",{alt:"",style:"display:"+(cur.image_path?"block":"none")+";max-width:100%;max-height:220px;border-radius:10px;border:1px solid var(--line);align-self:flex-start"});
  if(cur.image_path)pv.src=popUrl(cur.image_path);
  var info=h("small",{class:"muted",text:isNew?"권장: 세로로 긴 4:5 비율(예: 800×1000). 큰 이미지는 자동으로 줄여서 올려요.":"이미지를 바꾸려면 새 파일을 고르세요. 안 고르면 그대로 둬요."});
  file.onchange=function(){var f=file.files[0];if(!f)return;info.textContent="이미지 처리 중…";prepImage(f).then(function(r){newImg=r;pv.src=URL.createObjectURL(r.blob);pv.style.display="block";info.textContent=r.w+"×"+r.h+" · "+Math.round(r.blob.size/1024)+"KB로 최적화했어요."}).catch(function(e){newImg=null;file.value="";info.textContent=popImgErr(e)})};
  var title=h("input",{class:"in",maxlength:"80",placeholder:"예: 12월 이벤트 (관리용 메모, 방문자에게는 안 보여요)","aria-label":"관리용 제목",value:cur.title||""});
  var alt=h("input",{class:"in",maxlength:"200",placeholder:"이미지 설명 (스크린리더용, 선택)","aria-label":"이미지 설명",value:cur.alt||""});
  var link=h("input",{class:"in",type:"url",maxlength:"500",placeholder:"https://example.com (비워 두면 클릭해도 아무 일도 없어요)","aria-label":"링크 주소",value:cur.link_url||""});
  var tabBoxes=PTABS.map(function(t){return h("label",{class:"chk"},h("input",{type:"checkbox",value:t[0],checked:(cur.tabs||[]).indexOf(t[0])>-1}),h("span",{text:t[1]}))});
  var lang=h("select",{class:"in","aria-label":"표시 언어"},Object.keys(PLANG).map(function(k){return h("option",{value:k,text:PLANG[k],selected:cur.lang===k})}));
  var st=h("input",{class:"in",type:"datetime-local","aria-label":"노출 시작",value:localInput(cur.starts_at)}),en=h("input",{class:"in",type:"datetime-local","aria-label":"노출 종료",value:localInput(cur.ends_at)});
  var act=h("label",{class:"chk"},h("input",{type:"checkbox",checked:cur.active}),h("span",{text:"바로 노출하기"}));
  var err=h("p",{class:"muted",style:"color:var(--danger);min-height:1em",role:"alert"});
  var save=h("button",{class:"btn pri",type:"button",text:isNew?"등록":"저장"});
  function fld(l,n,hint){return h("label",{class:"fld"},h("span",{text:l}),n,hint?h("small",{class:"muted",text:hint}):null)}
  save.onclick=function(){
    err.textContent="";
    var tabs=tabBoxes.filter(function(b){return b.firstChild.checked}).map(function(b){return b.firstChild.value});
    var lk=link.value.trim();if(lk&&!/^https?:\/\//i.test(lk)&&!/\s/.test(lk))lk="https://"+lk;
    if(isNew&&!newImg){err.textContent="이미지를 골라 주세요.";return}
    if(lk&&!/^https?:\/\/[^\s]+$/i.test(lk)){err.textContent="링크는 http:// 또는 https://로 시작하는 주소여야 해요.";return}
    if(!tabs.length){err.textContent="보여 줄 탭을 하나 이상 골라 주세요.";return}
    var a=st.value?new Date(st.value):null,b=en.value?new Date(en.value):null;
    if(a&&b&&b<=a){err.textContent="종료 시간은 시작 시간보다 뒤여야 해요.";return}
    save.disabled=true;save.textContent="저장 중…";
    var up=newImg?(function(){var path=(crypto.randomUUID?crypto.randomUUID():UUIDv4())+"."+newImg.ext;return sb.storage.from("popups").upload(path,newImg.blob,{contentType:newImg.type,cacheControl:"31536000"}).then(function(r){if(r.error)throw r.error;return path})})():Promise.resolve(cur.image_path);
    var uploaded=null;
    up.then(function(path){if(newImg)uploaded=path;
      var body=popPayload(cur,{title:title.value.trim(),alt:alt.value.trim(),link_url:lk,tabs:tabs,lang:lang.value,active:act.firstChild.checked,starts_at:a?a.toISOString():"",ends_at:b?b.toISOString():"",image_path:path,img_w:newImg?newImg.w:cur.img_w,img_h:newImg?newImg.h:cur.img_h});
      if(isNew)delete body.id;return rpc("admin_popup_save",{p:body})}).then(function(r){
      if(r&&r.old_path)sb.storage.from("popups").remove([r.old_path]);toast(isNew?"팝업을 등록했어요":"저장했어요");done();onsaved()}).catch(function(e){
      if(uploaded)sb.storage.from("popups").remove([uploaded]);save.disabled=false;save.textContent=isNew?"등록":"저장";err.textContent=/size|too large|exceed/i.test((e&&e.message)||"")?"이미지 용량이 너무 커요.":errText(e)})};
  var pvBtn=h("button",{class:"btn",type:"button",text:"미리보기",onclick:function(){var src=pv.getAttribute("src");if(!src){err.textContent="이미지를 먼저 골라 주세요.";return}var lk=link.value.trim();if(lk&&!/^https?:\/\//i.test(lk)&&!/\s/.test(lk))lk="https://"+lk;popPreview({alt:alt.value,link_url:/^https?:\/\/[^\s]+$/i.test(lk)?lk:""},src)}});
  var mask=h("div",{class:"mask"},h("div",{class:"dlg wide",role:"dialog","aria-modal":"true","aria-label":isNew?"팝업 등록":"팝업 수정"},h("h2",{text:isNew?"팝업 등록":"팝업 수정"}),
    fld("이미지",h("div",{class:"stack",style:"gap:8px"},file,pv,info)),
    fld("링크 (선택)",link,"넣으면 이미지를 누를 때 새 창으로 열려요."),
    h("div",{class:"fld"},h("span",{text:"보여 줄 탭 (여러 개 선택 가능)"}),h("div",{class:"chks"},tabBoxes)),
    fld("표시 언어",lang,"English 화면에서만, 또는 한국어 화면에서만 보여 줄 수 있어요."),
    h("div",{class:"two"},fld("노출 시작 (선택)",st),fld("노출 종료 (선택)",en)),
    h("small",{class:"muted",style:"margin-top:-6px",text:"기간을 비우면 계속 노출돼요. 시간은 지금 쓰는 기기의 시간 기준이에요."}),
    fld("관리용 제목",title),fld("이미지 설명",alt),act,err,
    h("div",{class:"acts"},pvBtn,h("button",{class:"btn",type:"button",onclick:done,text:"취소"}),save)));
  document.addEventListener("keydown",esc);document.body.append(mask);file.focus()}
function UUIDv4(){return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}
function vPopups(alive){
  var all=[],list=h("div",{class:"stack"});
  mainEl.append(h("h1",{text:"팝업 관리"}),h("div",{class:"toolbar"},h("button",{class:"btn pri",type:"button",text:"＋ 팝업 추가",onclick:function(){popEditor(null,load)}}),h("span",{class:"cnt muted",text:"같은 탭에 여러 개를 켜 두면 방문자가 좌우로 넘겨 볼 수 있어요. 순서는 ▲▼로 바꿔요."})),list);list.append(skel(2));
  function load(){rpc("admin_popups").then(function(rows){if(!alive())return;all=rows||[];paint()}).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}
  function move(i,d){var j=i+d;if(j<0||j>=all.length)return;var a=all.slice();var t=a[i];a[i]=a[j];a[j]=t;rpc("admin_popup_order",{ids:a.map(function(x){return x.id})}).then(load).catch(function(e){toast(errText(e))})}
  function paint(){
    list.textContent="";if(!all.length){list.append(h("div",{class:"card empty",text:"등록한 팝업이 없어요. 위의 “팝업 추가”로 만들어 보세요."}));return}
    all.forEach(function(p,i){
      var s=popStatus(p),ctr=p.views?Math.round(p.clicks/p.views*1000)/10+"%":"—";
      var th=h("img",{class:"pthumb",src:popUrl(p.image_path),alt:p.alt||"",loading:"lazy"});
      list.append(h("div",{class:"item pop"},th,h("div",{class:"pbody"},
        h("div",{class:"hd"},h("b",{text:p.title||"(제목 없음)"}),h("span",{class:"badge "+s[1],text:s[0]})),
        h("div",{class:"meta"},h("span",{text:"탭: "+((p.tabs||[]).map(function(t){var f=PTABS.filter(function(x){return x[0]===t})[0];return f?f[1]:t}).join(", ")||"없음")}),h("span",{text:PLANG[p.lang]||p.lang})),
        h("div",{class:"meta"},h("span",{text:"기간: "+(p.starts_at||p.ends_at?fmt(p.starts_at)+" ~ "+(p.ends_at?fmt(p.ends_at):"계속"):"항상")}),h("span",{text:p.link_url?"링크 있음":"링크 없음"})),
        p.link_url?h("div",{class:"meta"},h("span",{style:"word-break:break-all",text:p.link_url})):null,
        h("div",{class:"meta"},h("span",{text:"노출 "+p.views+"회"}),h("span",{text:"클릭 "+p.clicks+"회"}),h("span",{text:"클릭률 "+ctr})),
        h("div",{class:"act"},
          h("button",{class:"btn sm",type:"button","aria-label":"위로",disabled:i===0,onclick:function(){move(i,-1)},text:"▲"}),
          h("button",{class:"btn sm",type:"button","aria-label":"아래로",disabled:i===all.length-1,onclick:function(){move(i,1)},text:"▼"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){popEditor(p,load)},text:"수정"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){popPreview(p,popUrl(p.image_path))},text:"미리보기"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){rpc("admin_popup_save",{p:popPayload(p,{active:!p.active})}).then(function(){toast(p.active?"껐어요":"켰어요");load()}).catch(function(e){toast(errText(e))})},text:p.active?"끄기":"켜기"}),
          (p.views||p.clicks)?h("button",{class:"btn sm",type:"button",onclick:function(){ask({title:"통계를 0으로 되돌릴까요?",msg:"노출·클릭 횟수가 0이 돼요.",ok:"초기화"}).then(function(r){if(r.ok)rpc("admin_popup_reset_stats",{p_id:p.id}).then(load).catch(function(e){toast(errText(e))})})},text:"통계 초기화"}):null,
          h("button",{class:"btn sm danger",type:"button",onclick:function(){ask({title:"이 팝업을 삭제할까요?",msg:"이미지도 함께 지워지고 되돌릴 수 없어요.",ok:"삭제",danger:true}).then(function(r){if(!r.ok)return;rpc("admin_popup_delete",{p_id:p.id}).then(function(path){if(path)sb.storage.from("popups").remove([path]);toast("삭제했어요");load()}).catch(function(e){toast(errText(e))})})},text:"삭제"})))))})}
  load()}

/* ---------- notices (공지사항) ---------- */
var NLANG={all:"모든 언어",ko:"한국어만",en:"English만"};
var NBOARDS=[["home","🏠 홈 탭"],["beauty","👕💄 패션·뷰티"],["run","🏃🏋️ 러닝·운동"],["visa","🛂 비자·행정"],["exchange","🌏 언어교환"],["talk","💬 자유수다"],["work","💼 취업·채용"],["market","🛒 중고·나눔"]];
function nBoardNames(b){return (b&&b.length?b:["home"]).map(function(k){var f=NBOARDS.filter(function(x){return x[0]===k})[0];return f?f[1].replace(/^\S+\s+/,""):k}).join(", ")}
function noticeUrl(path){return sb.storage.from("notice-images").getPublicUrl(path).data.publicUrl}
function nStatus(n){var t=Date.now();if(!n.published)return["비공개(임시저장)","gray"];if(new Date(n.publish_at)>t)return["예약됨",""];if(n.ends_at&&new Date(n.ends_at)<=t)return["게시 종료","gray"];return["공개 중","green"]}
function nPayload(n,o){var x={id:n.id,title:n.title,body:n.body,photos:n.photos||[],pinned:n.pinned,published:n.published,lang:n.lang,boards:n.boards&&n.boards.length?n.boards:["home"],publish_at:n.publish_at||"",ends_at:n.ends_at||""};for(var k in o)x[k]=o[k];return x}
function nLink(text){var f=document.createDocumentFragment(),re=/https?:\/\/[^\s<>"'`]+/gi,i=0,m;text=String(text||"");
  while((m=re.exec(text))){var u=m[0].replace(/[.,;:!?)\]}>]+$/,""),at=m.index;if(at>i)f.append(text.slice(i,at));
    if(u.length>=8){f.append(h("a",{href:u,target:"_blank",rel:"noopener noreferrer nofollow ugc",text:u,style:"color:var(--brand);text-decoration:underline"}));i=at+u.length;re.lastIndex=i}else{f.append(m[0]);i=at+m[0].length}}
  if(i<text.length)f.append(text.slice(i));return f}
function noticePreview(n,srcs){
  var prev=document.activeElement;
  function done(){mask.remove();document.removeEventListener("keydown",esc,true);prev&&prev.focus&&prev.focus()}
  function esc(e){if(e.key==="Escape"){e.stopImmediatePropagation();done()}}
  var mask=h("div",{class:"mask",onclick:function(e){if(e.target===mask)done()}},h("div",{class:"dlg wide",role:"dialog","aria-modal":"true","aria-label":"공지 미리보기"},
    h("div",{class:"muted",style:"padding:8px 12px;font-size:12px;background:var(--soft);color:var(--brand);border-radius:8px",text:"미리보기 · 방문자에게는 이렇게 보여요"}),
    h("small",{class:"muted",text:(n.pinned?"📌 ":"")+fmt(n.publish_at||new Date().toISOString())}),
    h("h2",{style:"margin:2px 0 6px",text:n.title||"(제목 없음)"}),
    n.body?h("div",{style:"white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65"},nLink(n.body)):null,
    (srcs||[]).map(function(u){return h("img",{src:u,alt:"",style:"display:block;width:100%;height:auto;border-radius:10px;margin-top:8px"})}),
    h("div",{class:"acts"},h("button",{class:"btn",type:"button",onclick:done,text:"닫기"}))));
  document.addEventListener("keydown",esc,true);document.body.append(mask)}
function noticeEditor(n,onsaved){
  var isNew=!n,cur=n||{title:"",body:"",photos:[],pinned:false,published:true,lang:"all",boards:["home"],publish_at:null,ends_at:null};
  var items=(cur.photos||[]).map(function(p){return{path:p,url:noticeUrl(p)}}),prev=document.activeElement;
  function done(){items.forEach(function(i){if(i.blob)URL.revokeObjectURL(i.url)});mask.remove();document.removeEventListener("keydown",esc);prev&&prev.focus&&prev.focus()}
  function esc(e){if(e.key==="Escape")done()}
  var title=h("input",{class:"in",maxlength:"120",placeholder:"공지 제목","aria-label":"제목",value:cur.title||""});
  var body=h("textarea",{class:"in",maxlength:"5000",rows:"8",placeholder:"공지 내용 (줄바꿈이 그대로 보여요. http:// 로 시작하는 주소는 자동으로 링크가 돼요)","aria-label":"내용",style:"min-height:150px;resize:vertical"});body.value=cur.body||"";
  var cnt=h("small",{class:"muted",style:"text-align:right"});function count(){cnt.textContent=body.value.length+" / 5000"}body.addEventListener("input",count);count();
  var file=h("input",{type:"file",accept:"image/jpeg,image/png,image/webp,image/gif",multiple:true,"aria-label":"이미지 추가"});
  var thumbs=h("div",{class:"nimgs"}),info=h("small",{class:"muted",text:"사진을 최대 5장까지 올릴 수 있어요. 큰 이미지는 자동으로 줄여서 올려요."});
  function drawThumbs(){thumbs.textContent="";items.forEach(function(it,i){thumbs.append(h("div",{class:"nimg"},h("img",{src:it.url,alt:""}),
    h("div",{class:"nbar"},h("button",{type:"button","aria-label":"앞으로",disabled:i===0,onclick:function(){var t=items[i];items[i]=items[i-1];items[i-1]=t;drawThumbs()},text:"◀"}),
      h("button",{type:"button","aria-label":"뒤로",disabled:i===items.length-1,onclick:function(){var t=items[i];items[i]=items[i+1];items[i+1]=t;drawThumbs()},text:"▶"}),
      h("button",{type:"button","aria-label":"이미지 삭제",onclick:function(){if(it.blob)URL.revokeObjectURL(it.url);items.splice(i,1);drawThumbs()},text:"✕"}))))});file.disabled=items.length>=5}
  drawThumbs();
  file.onchange=function(){var fs=Array.prototype.slice.call(file.files).slice(0,5-items.length);file.value="";if(!fs.length)return;info.textContent="이미지 처리 중…";
    fs.reduce(function(p,f){return p.then(function(){return prepImage(f).then(function(r){items.push({blob:r.blob,ext:r.ext,type:r.type,url:URL.createObjectURL(r.blob)});drawThumbs()},function(e){info.textContent=popImgErr(e)})})},Promise.resolve()).then(function(){if(/처리 중/.test(info.textContent))info.textContent="사진을 최대 5장까지 올릴 수 있어요. 큰 이미지는 자동으로 줄여서 올려요."})};
  var lang=h("select",{class:"in","aria-label":"표시 언어"},Object.keys(NLANG).map(function(k){return h("option",{value:k,text:NLANG[k],selected:cur.lang===k})}));
  var curB=cur.boards&&cur.boards.length?cur.boards:["home"];
  var bxs=NBOARDS.map(function(b){return h("label",{class:"chk"},h("input",{type:"checkbox",value:b[0],checked:curB.indexOf(b[0])>-1}),h("span",{text:b[1]}))});
  var boxWrap=h("div",{class:"stack",style:"gap:6px"},bxs);
  function readBoards(){return bxs.filter(function(l){return l.firstChild.checked}).map(function(l){return l.firstChild.value})}
  var st=h("input",{class:"in",type:"datetime-local","aria-label":"게시 시작",value:localInput(cur.publish_at)}),en=h("input",{class:"in",type:"datetime-local","aria-label":"게시 종료",value:localInput(cur.ends_at)});
  var pin=h("label",{class:"chk"},h("input",{type:"checkbox",checked:cur.pinned}),h("span",{text:"📌 상단에 고정하기"}));
  var pub=h("label",{class:"chk"},h("input",{type:"checkbox",checked:cur.published}),h("span",{text:"공개하기 (끄면 비공개 임시저장)"}));
  var err=h("p",{class:"muted",style:"color:var(--danger);min-height:1em",role:"alert"});
  var save=h("button",{class:"btn pri",type:"button",text:isNew?"등록":"저장"});
  function fld(l,x,hint){return h("label",{class:"fld"},h("span",{text:l}),x,hint?h("small",{class:"muted",text:hint}):null)}
  function readDates(){var a=st.value?new Date(st.value):null,b=en.value?new Date(en.value):null;return{a:a,b:b}}
  save.onclick=function(){err.textContent="";var t=title.value.trim();if(!t){err.textContent="제목을 입력해 주세요.";title.focus();return}
    var bds=readBoards();if(!bds.length){err.textContent="공지를 보여 줄 위치를 하나 이상 골라 주세요.";return}
    var d=readDates();if(d.a&&d.b&&d.b<=d.a){err.textContent="종료 시간은 시작 시간보다 뒤여야 해요.";return}
    if(!d.a&&d.b&&d.b<=new Date()){err.textContent="종료 시간이 이미 지났어요.";return}
    save.disabled=true;save.textContent="저장 중…";var uploaded=[];
    items.reduce(function(p,it){return p.then(function(paths){if(!it.blob)return paths.concat([it.path]);var path=(crypto.randomUUID?crypto.randomUUID():UUIDv4())+"."+it.ext;
      return sb.storage.from("notice-images").upload(path,it.blob,{contentType:it.type,cacheControl:"31536000"}).then(function(r){if(r.error)throw r.error;uploaded.push(path);return paths.concat([path])})})},Promise.resolve([])).then(function(paths){
      var body_=nPayload(cur,{title:t,body:body.value.trim(),photos:paths,pinned:pin.firstChild.checked,published:pub.firstChild.checked,lang:lang.value,boards:bds,publish_at:d.a?d.a.toISOString():"",ends_at:d.b?d.b.toISOString():""});
      if(isNew)delete body_.id;return rpc("admin_notice_save",{p:body_})}).then(function(r){
      if(r&&r.removed&&r.removed.length)sb.storage.from("notice-images").remove(r.removed);toast(isNew?"공지를 등록했어요":"저장했어요");done();onsaved()}).catch(function(e){
      if(uploaded.length)sb.storage.from("notice-images").remove(uploaded);save.disabled=false;save.textContent=isNew?"등록":"저장";err.textContent=/size|too large|exceed/i.test((e&&e.message)||"")?"이미지 용량이 너무 커요.":errText(e)})};
  var pvBtn=h("button",{class:"btn",type:"button",text:"미리보기",onclick:function(){var d=readDates();noticePreview({title:title.value.trim(),body:body.value.trim(),pinned:pin.firstChild.checked,publish_at:d.a?d.a.toISOString():null},items.map(function(i){return i.url}))}});
  var mask=h("div",{class:"mask"},h("div",{class:"dlg wide",role:"dialog","aria-modal":"true","aria-label":isNew?"공지 작성":"공지 수정"},h("h2",{text:isNew?"공지 작성":"공지 수정"}),
    fld("제목",title),fld("내용",h("div",{class:"stack",style:"gap:4px"},body,cnt)),
    h("div",{class:"fld"},h("span",{text:"이미지"}),h("div",{class:"stack",style:"gap:8px"},file,thumbs,info)),
    fld("표시 언어",lang,"한국어 화면에만, 또는 English 화면에만 보여 줄 수 있어요."),
    fld("표시 위치",boxWrap,"홈 탭과 각 게시판(커뮤니티의 카테고리) 중 보여 줄 곳을 모두 고르세요. 여러 곳도 돼요."),
    h("div",{class:"two"},fld("게시 시작 (선택)",st,"미래 시간이면 예약 게시예요. 비우면 지금 바로예요."),fld("게시 종료 (선택)",en,"비우면 계속 보여요.")),
    h("small",{class:"muted",style:"margin-top:-6px",text:"시간은 지금 쓰는 기기의 시간 기준이에요."}),
    pin,pub,err,h("div",{class:"acts"},pvBtn,h("button",{class:"btn",type:"button",onclick:done,text:"취소"}),save)));
  document.addEventListener("keydown",esc);document.body.append(mask);title.focus()}
function vNotices(alive){
  var all=[],flt="all",fb="all",list=h("div",{class:"stack"});
  var bsel=h("select",{class:"in",style:"width:auto","aria-label":"위치 필터",onchange:function(){fb=bsel.value;paint()}},[["all","모든 위치"]].concat(NBOARDS).map(function(o){return h("option",{value:o[0],text:o[1]})}));
  var sel=h("select",{class:"in",style:"width:auto","aria-label":"상태 필터",onchange:function(){flt=sel.value;paint()}},[["all","전체"],["live","공개 중"],["sched","예약됨"],["draft","비공개"],["ended","게시 종료"]].map(function(o){return h("option",{value:o[0],text:o[1]})}));
  mainEl.append(h("h1",{text:"공지사항 관리"}),h("div",{class:"toolbar"},h("button",{class:"btn pri",type:"button",text:"＋ 공지 작성",onclick:function(){noticeEditor(null,load)}}),sel,bsel,h("span",{class:"cnt muted",text:"홈 탭과, 고른 게시판(커뮤니티 카테고리) 맨 위에 제목만 보기로 나와요. 고정한 공지는 맨 위에 보여요."})),list);list.append(skel(2));
  function load(){rpc("admin_notices").then(function(rows){if(!alive())return;all=rows||[];paint()}).catch(function(e){if(alive()){list.textContent="";list.append(fail(e))}})}
  function key(n){var s=nStatus(n)[0];return s==="공개 중"?"live":s==="예약됨"?"sched":s==="게시 종료"?"ended":"draft"}
  function act(n,o,msg){rpc("admin_notice_save",{p:nPayload(n,o)}).then(function(){toast(msg);load()}).catch(function(e){toast(errText(e))})}
  function paint(){list.textContent="";var rows=all.filter(function(n){return (flt==="all"||key(n)===flt)&&(fb==="all"||(n.boards&&n.boards.length?n.boards:["home"]).indexOf(fb)>-1)});
    if(!all.length){list.append(h("div",{class:"card empty",text:"등록한 공지가 없어요. 위의 “공지 작성”으로 만들어 보세요."}));return}
    if(!rows.length){list.append(h("div",{class:"card empty",text:"이 조건에 맞는 공지가 없어요."}));return}
    rows.forEach(function(n){var s=nStatus(n),ph=(n.photos||[]).length;
      var th=ph?h("img",{class:"pthumb",src:noticeUrl(n.photos[0]),alt:"",loading:"lazy"}):h("div",{class:"pthumb ntph","aria-hidden":"true",text:"📢"});
      list.append(h("div",{class:"item pop nt"},th,h("div",{class:"pbody"},
        h("div",{class:"hd"},h("b",{text:(n.pinned?"📌 ":"")+n.title}),h("span",{class:"badge "+s[1],text:s[0]})),
        h("div",{class:"meta"},h("span",{text:"표시: "+nBoardNames(n.boards)}),h("span",{text:NLANG[n.lang]||n.lang}),h("span",{text:"이미지 "+ph+"장"}),h("span",{text:"조회 "+n.views+"회"})),
        h("div",{class:"meta"},h("span",{text:"게시: "+fmt(n.publish_at)}),h("span",{text:"종료: "+(n.ends_at?fmt(n.ends_at):"계속")})),
        n.body?h("div",{class:"meta"},h("span",{style:"overflow-wrap:anywhere",text:n.body.replace(/\s+/g," ").slice(0,80)+(n.body.length>80?"…":"")})):null,
        h("div",{class:"act"},
          h("button",{class:"btn sm",type:"button",onclick:function(){noticeEditor(n,load)},text:"수정"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){noticePreview(n,(n.photos||[]).map(noticeUrl))},text:"미리보기"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){act(n,{pinned:!n.pinned},n.pinned?"고정을 풀었어요":"상단에 고정했어요")},text:n.pinned?"고정 해제":"고정"}),
          h("button",{class:"btn sm",type:"button",onclick:function(){act(n,{published:!n.published},n.published?"비공개로 바꿨어요":"공개했어요")},text:n.published?"비공개로":"공개하기"}),
          n.views?h("button",{class:"btn sm",type:"button",onclick:function(){ask({title:"조회수를 0으로 되돌릴까요?",msg:"이 공지의 조회 횟수가 0이 돼요.",ok:"초기화"}).then(function(r){if(r.ok)rpc("admin_notice_reset_views",{p_id:n.id}).then(load).catch(function(e){toast(errText(e))})})},text:"조회수 초기화"}):null,
          h("button",{class:"btn sm danger",type:"button",onclick:function(){ask({title:"이 공지를 삭제할까요?",msg:"이미지도 함께 지워지고 되돌릴 수 없어요.",ok:"삭제",danger:true}).then(function(r){if(!r.ok)return;rpc("admin_notice_delete",{p_id:n.id}).then(function(paths){if(paths&&paths.length)sb.storage.from("notice-images").remove(paths);toast("삭제했어요");load()}).catch(function(e){toast(errText(e))})})},text:"삭제"})))))})}
  load()}

/* ---------- auto logout after being idle ---------- */
var idleT=null;
function idleReset(){clearTimeout(idleT);if(!user)return;idleT=setTimeout(function(){loginNote="오래 사용하지 않아 로그아웃되었어요.";sb.auth.signOut()},IDLE_MIN*60000)}
["pointerdown","keydown","scroll","touchstart"].forEach(function(ev){window.addEventListener(ev,idleReset,{passive:true})});
/* ---------- start ---------- */
var lastKey="";
function init(session){
  user=session&&session.user||null;idleReset();var key=user?user.id:"";if(key===lastKey&&root.firstChild)return;lastKey=key;
  if(!user){freshLogin=false;clearInterval(cdTimer);vLogin();return}
  root.textContent="";root.append(h("div",{class:"center"},skel(1)));
  gate(key)}
function gate(key){
  rpc("admin_status").then(function(st){
    if(!user||user.id!==key)return;
    if(!st||!st.admin)vDenied();
    else if(st.verified)vApp();
    else if(!st.has_email)vNoEmail();
    else v2FA(key)
  }).catch(function(e){if(!user||user.id!==key)return;if(e&&(e.code==="42501"||/not admin/i.test(e.message||"")))vDenied();else vGateErr(key)})}
if(!sb){vSetup()}else{
  window.addEventListener("hashchange",route);
  sb.auth.onAuthStateChange(function(ev,session){if(ev==="SIGNED_IN"||ev==="SIGNED_OUT")init(session)});
  sb.auth.getSession().then(function(r){init(r.data.session)})}
})();
