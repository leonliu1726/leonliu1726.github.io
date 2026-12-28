// 英语道场 · 一条线：听示范 → 跟读 → 读对才往下走
(function(){
"use strict";
var $=function(i){return document.getElementById(i)},v=$("v"),orb=$("orb"),hint=$("hint"),act=$("act"),hr=$("hr");
var IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),MOB=IOS||/Android/.test(navigator.userAgent);
var L=[];DOJO3.groups.forEach(function(g){g[1].forEach(function(x){L.push({n:L.length,g:g[0],en:x[0],zh:x[1],k:x[2],kz:x[3]})})});
var PASS=80,SLOW=.6,NORMAL=.88,SET=5,GAP=[2,5,12,30,60]; /* GAP：通过后隔几天回炉 */
/* 问道：深谈的观点句和术语句，一句观点、三句术语交替出场 */
var D=[];(function(){if(!window.DAO)return;var v=DAO.views,t=DAO.terms,i=0,j=0,k;while(i<v.length||j<t.length){if(i<v.length)D.push(v[i++]);for(k=0;k<3&&j<t.length;k++)D.push(t[j++])}})();
D=D.map(function(x,i){return{n:L.length+i,g:"问道 · 深谈",en:x[0],zh:x[1],k:x[2],kz:x[3],dao:1}});var A=L.concat(D);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function plain(s){return s.replace(/[*|]/g,"").replace(/\s+/g," ").trim()}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}

/* ---------- 进度：dojo.v3；连续天数沿用 dojo.v1 ---------- */
function rd(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}}
var S=rd("dojo.v3");S.p=S.p||{};S.xp=S.xp||0; /* p[句号]={b:第几次回炉,due:到期时间,skip:1} */
function save(){try{localStorage.setItem("dojo.v3",JSON.stringify(S))}catch(e){}}
function dk(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function markDay(){var o=rd("dojo.v1");o.days=o.days||{};var t=dk(new Date());o.days[t]=(o.days[t]||0)+1;try{localStorage.setItem("dojo.v1",JSON.stringify(o))}catch(e){}}
function streak(){var y=rd("dojo.v1").days||{},n=0,d=new Date();if(!y[dk(d)])d.setDate(d.getDate()-1);while(y[dk(d)]){n++;d.setDate(d.getDate()-1)}return n}
function learned(){return L.filter(function(l){var p=S.p[l.n];return p&&!p.skip}).length}
function dueList(){var t=Date.now();return A.filter(function(l){var p=S.p[l.n];return p&&!p.skip&&p.due<=t})}
function nextNew(seen){seen=seen||{};var i;for(i=0;i<L.length;i++)if(!S.p[i])return L[i];for(i=0;i<L.length;i++)if(S.p[i].skip&&!seen[i])return L[i];return null}
function nextDao(seen){seen=seen||{};for(var i=0;i<D.length;i++)if(!S.p[D[i].n]&&!seen[D[i].n])return D[i];return null}
function learnedD(){return D.filter(function(l){var p=S.p[l.n];return p&&!p.skip}).length}
/* 每天的数：今天过了几句、拿了多少经验；等级；语速随一次过率自动调 */
function today(){var t=dk(new Date());if(!S.td||S.td.d!==t)S.td={d:t,n:0,xp:0};return S.td}
function goal(){return S.goal||SET}
function level(){var x=S.xp||0,l=1;while(x>=l*150){x-=l*150;l++}return{lv:l,in:x,need:l*150}}
function NR(){return S.spd||NORMAL}
function later(days){var d=new Date();d.setHours(3,0,0,0);d.setDate(d.getDate()+days);return d.getTime()}

/* ---------- 音效与奖励 ---------- */
var AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume()}
function tone(f,at,d,vol,type){if(!AC)return;var t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
var fx={tick:function(){tone(784,0,.16,.14)},good:function(c){var k=Math.pow(2,Math.min(c,7)/12);[523,659,784,1047].forEach(function(f,i){tone(f*k,i*.075,.35,.16)})},bad:function(){tone(220,0,.2,.12,"sine");tone(185,.11,.28,.1,"sine")},set:function(){[392,523,659,784,1047,1319].forEach(function(f,i){tone(f,i*.1,.6,.15)})}};
var CALM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function burst(n){if(CALM||!orb.animate)return;var r=orb.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,c=["#8fd08f","#d9a861","#efeadd"];for(var i=0;i<n;i++){(function(i){var e=document.createElement("div"),a=Math.PI*(1+Math.random()),d=120+Math.random()*220;e.className="spark";e.style.cssText="left:"+x+"px;top:"+y+"px;background:"+c[i%3];document.body.appendChild(e);e.animate([{transform:"translate(-50%,-50%)",opacity:1},{transform:"translate("+Math.cos(a)*d+"px,"+Math.sin(a)*d+"px) scale(.3)",opacity:0}],{duration:800+Math.random()*300,easing:"cubic-bezier(.1,.7,.3,1)"});setTimeout(function(){e.remove()},780)})(i)}}
function pop(t){var e=document.createElement("div");e.className="pop";e.textContent=t;document.body.appendChild(e);setTimeout(function(){e.remove()},1000)}

/* ---------- 朗读 ---------- */
var PREF=["Microsoft Andrew","Microsoft Christopher","Microsoft Guy","Evan","Nathan","Aaron","Tom","Alex","Google US English","Microsoft Mark","Microsoft David","Samantha"],VS=[];
function lv(){VS=(window.speechSynthesis?speechSynthesis.getVoices():[]).filter(function(x){return/^en[-_]US/i.test(x.lang)})}
if(window.speechSynthesis){lv();speechSynthesis.onvoiceschanged=lv}
function voice(){if(!VS.length)lv();var w=S.voice||rd("dojo.v2").voice||rd("dojo.v1").voice,i,p;if(w)for(i=0;i<VS.length;i++)if(VS[i].name===w)return VS[i];for(p=0;p<PREF.length;p++)for(i=0;i<VS.length;i++)if(VS[i].name.indexOf(PREF[p])===0)return VS[i];return VS[0]||null}
var keep=null,cut=null;
function speakWeb(t,rate){return new Promise(function(res){var n=t.split(" ").length,done=false,to;function fin(){if(done)return;done=true;clearTimeout(to);cut=null;res()}
  cut=fin;if(!window.speechSynthesis){setTimeout(fin,n*400/rate);return}
  speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t),vo=voice();keep=u;u.lang="en-US";if(vo)u.voice=vo;u.rate=rate;u.onend=fin;u.onerror=fin;to=setTimeout(fin,2500+n*650/rate);speechSynthesis.speak(u)})}
var AZOFF="";function useAz(){return!!(window.JUDGE&&JUDGE.on()&&!AZOFF)}
function speak(t,rate){t=plain(t);if(useAz())return JUDGE.say(t,rate).then(function(ok){if(!ok)return speakWeb(t,rate)});return speakWeb(t,rate)}
function hush(){if(window.speechSynthesis)speechSynthesis.cancel();if(cut)cut();if(window.JUDGE)JUDGE.hush()}
function meter(v){var n=Math.min(10,Math.round(v*120));hint.textContent=n?"收到声音 "+"▮".repeat(n):"没收到声音，看看麦克风"}
var AZMSG={auth:"裁判的密钥不对或过期了",quota:"本月免费额度用完了",network:"裁判连不上网",sdk:"裁判没加载出来"};

/* ---------- 听写与比对 ---------- */
function SRC(){return window.SpeechRecognition||window.webkitSpeechRecognition}
var NUM={"1":"one","2":"two","20":"twenty","1st":"first"},HOM={tradeoff:"trade off",tradeoffs:"trade off",cannot:"can not",favour:"favor",ourself:"ourselves"};
function norm(s){return String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/\ba\.\s?i\.?(?=\s|$)/g,"ai").replace(/\bcan't\b/g,"can not").replace(/\bwon't\b/g,"will not").replace(/n't\b/g," not").replace(/\bits\b/g,"it is").replace(/\blet's\b|\blets\b/g,"let us").replace(/'s\b/g," is").replace(/'m\b/g," am").replace(/'re\b/g," are").replace(/'ll\b/g," will").replace(/'ve\b/g," have").replace(/'d\b/g," would").replace(/[^a-z0-9]+/g," ").trim().split(" ").map(function(w){return NUM[w]||HOM[w]||w}).join(" ").split(" ").filter(Boolean)}
function wordsOf(t){return plain(t).split(" ").filter(function(w){return/[a-z0-9]/i.test(w)})}
function match(target,said){var ws=wordsOf(target),a=[],own=[];ws.forEach(function(w,i){norm(w).forEach(function(t){a.push(t);own.push(i)})});
  var b=norm(said),n=a.length,m=b.length,dp=[],i,j;for(i=0;i<=n;i++)dp.push(new Array(m+1).fill(0));
  for(i=n-1;i>=0;i--)for(j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  var got=a.map(function(){return false});i=0;j=0;while(i<n&&j<m){if(a[i]===b[j]){got[i]=true;i++;j++}else if(dp[i+1][j]>=dp[i][j+1])i++;else j++}
  var hit=ws.map(function(_,k){var any=false;own.forEach(function(o,q){if(o===k&&got[q])any=true});return any});
  return{pct:ws.length?Math.round(hit.filter(Boolean).length/ws.length*100):0,hit:hit}}
/* 每个词：文字、是不是关键词、属于第几段 */
function parse(en){var out=[],key=false,seg=0;en.split(/\s+/).forEach(function(w){if(w==="|"){seg++;return}if(w[0]==="*"){key=true;w=w.slice(1)}var end=w.indexOf("*")>=0;out.push({w:w.replace("*",""),key:key,seg:seg});if(end)key=false});return out}

var LS=null;
function listen(o){return new Promise(function(res){var C=SRC(),r,alts=[],txt="",done=false,ts,tm,err="",ended=false;
  function out(){if(done)return;done=true;clearTimeout(ts);clearTimeout(tm);LS=null;if(r){r.onresult=r.onend=r.onerror=null;try{r.abort()}catch(e){}}res({t:txt.trim(),alts:alts,err:err})}
  function stop(){if(done||ended)return;ended=true;clearTimeout(ts);if(r){try{r.stop()}catch(e){}setTimeout(out,700)}else out()}
  LS={stop:stop,kill:out};tm=setTimeout(stop,o.max);
  try{r=new C()}catch(e){r=null;err="none";return out()}
  r.lang="en-US";r.interimResults=true;r.continuous=!MOB;r.maxAlternatives=3;
  function idle(ms){clearTimeout(ts);ts=setTimeout(stop,ms)}idle(o.first);
  r.onresult=function(e){var s="",x,i,k;for(i=0;i<e.results.length;i++){x=e.results[i];s+=x[0].transcript+" ";if(x.isFinal)for(k=1;k<x.length;k++)alts.push(x[k].transcript)}
    txt=s;o.part(s);if(match(o.target,s).pct===100)return out();if(ended&&e.results[e.results.length-1].isFinal)return out();idle(o.sil)};
  r.onerror=function(e){err=e.error;if(e.error!=="no-speech"&&e.error!=="aborted")out()};r.onend=out;
  try{r.start()}catch(e){err="start";out()}})}

/* ---------- 画面 ---------- */
var RUN=0,G=null,tapCb=null;
function orbS(c,t,h){orb.className=c;orb.textContent=t;orb.disabled=c!=="go"&&c!=="talk";hint.textContent=h||""}
function acts(a){act.innerHTML="";a.forEach(function(x){var b=document.createElement("button");b.textContent=x[0];b.onclick=x[1];act.appendChild(b)})}
function top(n){$("no").innerHTML=n==null?"":n>=L.length?'问道 <b>'+(n-L.length+1)+"</b> / "+D.length:'第 <b>'+(n+1)+"</b> / "+L.length+" 句";$("bar").firstChild.style.width=learned()/L.length*100+"%"}
/* st: {seg:只读这一段(空=整句), hit:这一段每个词对没对, bad:要标红的词, win} */
function draw(l,steps,on,st,fb){var i=-1,ws=parse(l.en);
  v.className="";v.innerHTML='<div id="step">'+steps.map(function(s,j){return'<span class="'+(j<on?"ok":j===on?"on":"")+'">'+(j<on?"✓ ":"")+s+"</span>"}).join("")+'</div><div class="line en'+(st.win?" win":"")+(st.hide?" hid":"")+'">'+ws.map(function(x){var c="",inn=st.seg==null||x.seg===st.seg;if(inn){i++;if(st.hit&&st.hit[i])c="hit";else if(st.bad&&st.bad[i])c="miss"}else c="dim";return(x.key?'<b class="':'<span class="')+c+'">'+esc(x.w)+(x.key?"</b>":"</span>")}).join(" ")+'</div><div class="zh">'+esc(l.zh)+'</div><div class="key"><b class="en">'+esc(l.k)+"</b>"+esc(l.kz)+'</div><div class="fb" role="status">'+(fb||"")+"</div>"+(st.pitch?'<canvas id="pc" class="pc" aria-label="语调曲线"></canvas><div class="leg"><i class="m"></i>示范　<i class="y"></i>你</div>':"");if(st.pitch)JUDGE.plot($("pc"),st.pitch.model,st.pitch.mine)}
function msg(t,z){v.className="";v.innerHTML='<div class="line">'+t+'</div><div class="zh">'+z+"</div>"}
function tap(label,h){return new Promise(function(res){orbS("go",label,h);tapCb=function(x){tapCb=null;res(x)}})}

/* ---------- 一次听读：读对才返回 pass ---------- */
function dead(id){return id!==RUN}
async function gate(id){/* 切走窗口就停在这一句 */
  if(document.hidden||G.pause){G.pause=0;acts([]);msg("停在这一句","点「继续」，从这句重新听。");await tap("继续","")}}
async function drill(l,id,o){var ws=parse(l.en).filter(function(x){return o.seg==null||x.seg===o.seg}),text=ws.map(function(x){return x.w}).join(" "),n=ws.length,bad=null,fails=0,mute=0,slow=o.slow,first=true,hide=!!o.recall;
  G.replay=0;
  for(;;){
    await gate(id,l);if(dead(id))return"";if(G.replay){G.replay=0;slow=true}
    var h0=hide;hide=false;
    if(h0){acts([["听示范",function(){G.replay=1;hush();if(LS)LS.kill();if(window.JUDGE)JUDGE.stop();if(tapCb)tapCb()}]]);draw(l,o.steps,o.on,{seg:o.seg,hide:1},'<span class="n">看中文，直接说英文</span>');orbS("talk","说英文","想不起来就点「听示范」")}else{
    acts([["🐢 慢速再听",function(){G.replay=1;hush();if(LS)LS.kill();if(window.JUDGE)JUDGE.stop();if(tapCb)tapCb()}]]);
    draw(l,o.steps,o.on,{seg:o.seg,bad:bad},bad?'<span class="n">红色的词没读对，再听一遍</span>':o.fb||"");
    orbS("hear","听",slow?"慢速示范，先听":"正常速度，先听");
    await speak(text,slow?(fails>=3?.5:SLOW):NR());if(dead(id))return"";if(G.replay){G.replay=0;slow=true;continue}if(G.pause)continue;
    await wait(150);if(dead(id))return"";if(G.replay)continue;
    if(G.tap){await tap("点我读","听完了，点一下再读");if(dead(id))return"";if(G.replay)continue}
    draw(l,o.steps,o.on,{seg:o.seg,bad:bad});orbS("talk","该你读","读完自动判，不用点")}
    if(useAz()){var keys=ws.map(function(x){return o.seg==null&&x.key}),ar=await JUDGE.assess(text,{max:6000+n*1200,words:ws.map(function(x){return x.w}),level:meter,mrate:NR()});
    if(dead(id))return"";if(G.replay){G.replay=0;slow=true;continue}if(G.pause||document.hidden)continue;
    if(ar.stopped)continue;if(ar.err==="denied"){await blocked(id);return""}
    if(ar.err==="gesture"){await tap("点我读","点一下，再开口读");if(dead(id))return"";continue}
    if(ar.err==="nosound"){acts([]);msg("麦克风没有声音进来","看看 Yeti 有没有插好、有没有静音，再点「再试」。");await tap("再试","");if(dead(id))return"";continue}
    if(ar.err){AZOFF=ar.err;acts([]);msg(AZMSG[ar.err]||"裁判出错了","这一局先用只认词的老办法，下次打开道场会再接裁判。");await tap("继续","");if(dead(id))return"";continue}
    if(ar.empty){mute++;if(mute>=3&&!G.heard){mute=0;acts([]);msg("麦克风收到的声音太小","看 Yeti 正面按钮：红灯在闪就是静了音，按一下；背后的旋钮往大拧到一半；嘴离正面一拳远。");await tap("继续","");if(dead(id))return""}else{draw(l,o.steps,o.on,{seg:o.seg,bad:bad},'<span class="n">没听到，再来一次</span>');orbS("","","");await wait(700);if(dead(id))return""}continue}
    mute=0;G.heard=1;JUDGE.track(ar);var vd=JUDGE.verdict(ar,keys),ex=JUDGE.explain(ar),pt={model:ar.model,mine:ar.mine};
    if(vd.pass){acts([]);var pc=JUDGE.coach(ar),pi=pc.items.filter(function(x){return x.k==="stress"||x.k==="focus"||x.k==="end"})[0];draw(l,o.steps,o.on,{seg:o.seg,hit:vd.hit,pitch:pt},'<span class="g">'+esc(JUDGE.scores(ar))+"</span>"+(pi?'<div class="tip">过了。还能更好：'+esc(pi.t)+"</div>":""));await wait(pi?3200:1200);if(dead(id))return"";return{first:fails===0,hit:vd.hit,acc:ar.acc}}
    fails++;G.combo=0;bad=vd.hit.map(function(h){return!h});fx.bad();
    var cc=JUDGE.coach(ar),rv=await review(l,id,o,ar,cc,ws);if(dead(id))return"";
    if(rv==="fix"){if(await fixWords(l,id,o,ar,cc,ws)===false)return""}
    if(fails>=3)slow=true;
    if(fails>=4){var pk=tap("再读","慢速再听一遍，接着读");acts([["先跳过这句",function(){if(tapCb)tapCb("skip")}]]);var xx=await pk;if(dead(id))return"";if(xx==="skip")return"skip"}
    continue}
    var r=await listen({target:text,first:6000,sil:1600,max:5000+n*1100,part:function(s){if(!dead(id))draw(l,o.steps,o.on,{seg:o.seg,bad:bad,hit:match(text,s).hit})}});
    if(dead(id))return"";
    if(G.replay){G.replay=0;slow=true;continue}if(G.pause||document.hidden)continue;
    if(/not-allowed|service-not-allowed|start/.test(r.err)){if(!G.tap&&MOB){G.tap=1;continue}await blocked(id);return""}
    if(/audio-capture|network|language|none/.test(r.err)){acts([]);msg(r.err==="network"?"判读连不上网":"找不到麦克风",r.err==="network"?"检查一下网络，再点「再试」。":"插好麦克风，再点「再试」。");await tap("再试","");if(dead(id))return"";continue}
    if(!r.t){mute++;if(mute>=2){mute=0;acts([]);msg("听不到你的声音","看看麦克风有没有插好、有没有静音。");await tap("继续","");if(dead(id))return""}else{draw(l,o.steps,o.on,{seg:o.seg,bad:bad},'<span class="n">没听到，再来一次</span>');orbS("","","");await wait(700);if(dead(id))return""}continue}
    mute=0;var m=match(text,r.t);r.alts.forEach(function(a){var k=match(text,a);if(k.pct>m.pct)m=k});
    var keyOk=o.seg!=null||ws.every(function(x,i){return!x.key||m.hit[i]});
    if(m.pct>=PASS&&keyOk)return{first:fails===0,hit:m.hit};
    /* 没读对：标红，再听，重读 */
    fails++;G.combo=0;bad=m.hit.map(function(h){return!h});fx.bad();acts([]);
    draw(l,o.steps,o.on,{seg:o.seg,bad:bad,hit:m.hit},'<span class="n">还差 '+bad.filter(Boolean).length+" 个词</span>");orbS("bad","再来","");
    await wait(1300);if(dead(id))return"";
    if(fails>=3)slow=true;
    if(fails>=4){var pick=tap("再读","慢速再听一遍，接着读");acts([["先跳过这句",function(){if(tapCb)tapCb("skip")}]]);var x=await pick;if(dead(id))return"";if(x==="skip")return"skip"}
  }}

/* ---------- 纠正：读错后停下来，点词看错在哪、怎么改，和示范对比着听 ---------- */
function card(d,ar){var w=ar.words[d.i],L=JUDGE.lvl(),h='<div class="card"><div class="cw en">'+esc(d.w)+"</div>";
  if(d.omit)return h+'<div class="tip">这个词漏读了。先听示范，再整句连起来读。</div><div class="bt"><button data-p="model">▶ 示范</button><button data-p="slow">🐢 慢速示范</button></div></div>';
  h+='<div class="ipa">/'+w.ph.map(function(p){var c=p.acc<L.floor?"bad":p.acc<L.pass?"warn":"ok";return'<span class="pp '+c+'">'+esc(p.p)+(c!=="ok"?"<small>"+Math.round(p.acc)+(p.heard?" 像 "+esc(p.heard):"")+"</small>":"")+"</span>"}).join("")+"/</div>";
  if(d.stress)h+='<div class="st">重音：<b class="en">'+esc(d.stress.pat)+"</b>"+(d.stress.ok===true?' <span class="g">✓ 你读对了</span>':d.stress.ok===false?' 　你读成：<span class="n en">'+esc(d.stress.gotPat)+"</span>":"")+"</div>";
  var bads=w.ph.filter(function(p){return p.acc<L.pass}).sort(function(a,b){return a.acc-b.acc}).slice(0,2),seen={};
  bads.forEach(function(p){if(seen[p.p])return;seen[p.p]=1;h+='<div class="tip"><b>/'+esc(p.p)+"/</b>"+(p.heard?"（你读成了 /"+esc(p.heard)+"/）":"")+"："+esc(JUDGE.tipIn(w,p))+"</div>"});
  if(d.stress&&d.stress.ok===false)h+='<div class="tip">'+esc(d.stress.text)+"</div>";
  d.notes.forEach(function(t){h+='<div class="tip">'+esc(t)+"</div>"});
  if(d.cls==="ok"&&!d.notes.length)h+='<div class="tip">这个词读得好。</div>';
  return h+'<div class="bt"><button data-p="cmp">▶ 对比：你 → 示范</button><button data-p="me">▶ 你读的</button><button data-p="model">▶ 示范</button><button data-p="slow">🐢 慢速示范</button></div></div>'}
function review(l,id,o,ar,cc,ws){return new Promise(function(res){var sel=cc.first==null?0:cc.first,done=false;
  var p0=null;function fin(x){if(done)return;done=true;if(p0)p0();JUDGE.quiet();res(x)}
  function cmp(i){JUDGE.quiet();JUDGE.compare(ar,i)}
  function render(){v.className="top";var h='<div id="step">'+o.steps.map(function(s,j){return'<span class="'+(j<o.on?"ok":j===o.on?"on":"")+'">'+(j<o.on?"✓ ":"")+s+"</span>"}).join("")+"</div>";
   h+='<div class="line en rv">'+cc.det.map(function(d,i){return'<button class="w '+d.cls+(i===sel?" sel":"")+(ws[i]&&ws[i].key?" k":"")+'" data-i="'+i+'">'+esc(ws[i]?ws[i].w:d.w)+"</button>"}).join(" ")+"</div>";
   h+='<div class="fb"><span class="n">'+esc(JUDGE.scores(ar))+"</span></div>";
   h+=card(cc.det[sel],ar);
   if(cc.items.length)h+='<ol class="fix">'+cc.items.map(function(it,k){return'<li class="'+(it.k==="ph"||it.k==="omit"?"bad":"warn")+'" data-i="'+it.i+'"><b>'+(k+1)+"</b> "+esc(it.t)+"</li>"}).join("")+"</ol>";
   h+=(ar.model&&ar.mine?'<canvas id="pc" class="pc" aria-label="语调曲线"></canvas><div class="leg"><i class="m"></i>示范　<i class="y"></i>你</div>':"");
   v.innerHTML=h;if(ar.model&&ar.mine)JUDGE.plot($("pc"),ar.model,ar.mine);
   [].forEach.call(v.querySelectorAll("[data-i]"),function(b){b.onclick=function(){sel=+b.getAttribute("data-i");render();cmp(sel)}});
   [].forEach.call(v.querySelectorAll("[data-p]"),function(b){b.onclick=function(){var p=b.getAttribute("data-p"),w=cc.det[sel].w;JUDGE.quiet();hush();if(p==="cmp")cmp(sel);else if(p==="slow")speak(w,.5);else JUDGE.play(ar,p,sel)}})}
  render();document.body.classList.add("rvm");p0=function(){document.body.classList.remove("rvm")};
  acts([["▶ 整句对比",function(){cmp(null)}],["整句再来",function(){if(tapCb)tapCb("again")}]]);
  var p=tap(cc.drill.length?"练错词":"再读",cc.drill.length?"点词看怎么改；点「练错词」，一个个练到过关":"点词看怎么改，再整句读一次");
  p.then(function(x){fin(x==="again"||!cc.drill.length?"again":"fix")});
  if(sel!=null)setTimeout(function(){if(!done&&!dead(id))cmp(sel)},500)})}
/* 单练一个词：慢速示范 → 读 → 打分（音和重音都要对），最多 5 次。返回 "ok" / "skip" / "miss"；被打断返回 false */
async function drillWord(id,w,o){var note=o.note||"",want=o.want;G.skipw=0;
  for(var t=0;t<5;t++){await gate(id);if(dead(id))return false;if(G.skipw)return"skip";acts([[o.skipLabel||"跳过这个词",function(){G.skipw=1;hush();JUDGE.stop();if(tapCb)tapCb("skip")}]]);
    var head='<div id="step"><span class="on">'+esc(o.label||"单练")+'</span></div><div class="line en">'+esc(w)+"</div>"+(o.pat?'<div class="st">重音：<b class="en">'+esc(o.pat)+"</b></div>":"");
    v.className="";v.innerHTML=head+'<div class="fb"><div class="tip">'+esc(note)+"</div></div>";orbS("hear","听","慢速示范这个词");
    await speak(w,.5);if(dead(id))return false;if(G.skipw)return"skip";if(G.replay){G.replay=0;continue}
    orbS("talk","读这个词","");var r2=await JUDGE.assess(w,{max:5000,words:[w],level:meter,noModel:true});if(dead(id))return false;
    if(r2.err==="gesture"){var x0=await tap("点我读","点一下，再读这个词");if(dead(id))return false;if(x0==="skip")return"skip";continue}
    if(G.skipw)return"skip";if(r2.err)return"miss";if(r2.empty||r2.stopped)continue;G.heard=1;JUDGE.track(r2);
    var c=JUDGE.coachWord(r2,want);
    v.innerHTML=head+'<div class="fb"><span class="'+(c.ok?"g":"n")+'">'+Math.round(c.acc||0)+" 分"+(c.ok?"，过关":"")+"</span>"+(c.ok?"":'<div class="tip">'+esc(c.text)+"</div>")+"</div>";
    if(c.ok){fx.good(1);acts([]);orbS("win","✓","");await wait(900);if(dead(id))return false;return"ok"}
    note=c.text;fx.bad();
    orbS("hear","对比","你刚才读的 → 示范");await JUDGE.play(r2,"me",0);await wait(300);if(dead(id))return false;
    var x1=await Promise.race([wait(1200),new Promise(function(z){tapCb=function(v2){tapCb=null;z(v2)}})]);tapCb=null;if(dead(id))return false;if(x1==="skip"||G.skipw)return"skip"}
  return"miss"}
/* 错词本：单练没一次过的词记下来，按间隔回来热身 */
function noteWord(w,res,want){w=w.toLowerCase();S.ww=S.ww||{};var e=S.ww[w];
  if(res==="ok"&&e){e.ok=(e.ok||0)+1;if(e.ok>=3)delete S.ww[w];else e.due=later(GAP[e.ok])}
  else if(res!=="ok"){S.ww[w]={ok:0,due:later(1),want:want==null?null:want}}save()}
function weakDue(){var t=Date.now(),o=S.ww||{};return Object.keys(o).filter(function(w){return o[w].due<=t}).slice(0,3)}
/* 错词一个个单练，过关才下一个 */
async function fixWords(l,id,o,ar,cc,ws){var list=cc.drill.slice();
  for(var q=0;q<list.length;q++){var i=list[q],d=cc.det[i],w=d.w.replace(/[^A-Za-z']/g,"");if(!w)continue;var want=d.stress?d.stress.want:null;
   var res=await drillWord(id,w,{label:"单练 "+(q+1)+" / "+list.length,want:want,pat:d.stress&&d.stress.pat,note:d.omit?"先听清楚，再读。":(cc.items.filter(function(x){return x.i===i})[0]||{}).t||""});
   if(res===false)return false;noteWord(w,res==="ok"&&cc.det[i].cls!=="bad"?"ok":"miss",want)}
  acts([]);return true}
/* 弱音辨音（多人多声）：放一个词，你点是哪一个；最后两个词各读一遍 */
var PAIRS={"θ":[["think","sink"],["thank","sank"],["mouth","mouse"],["thick","sick"]],"ð":[["they","day"],["then","den"],["those","doze"]],"v":[["very","wary"],["vest","west"],["vine","wine"],["vet","wet"]],"w":[["west","vest"],["wine","vine"],["wary","very"]],
 "ɹ":[["right","light"],["rice","lice"],["road","load"],["pray","play"]],"l":[["light","right"],["lead","read"],["fly","fry"]],"i":[["sheep","ship"],["leave","live"],["seat","sit"],["feel","fill"]],"ɪ":[["ship","sheep"],["live","leave"],["sit","seat"]],
 "æ":[["bad","bed"],["man","men"],["sad","said"],["cat","cut"]],"ɛ":[["bed","bad"],["men","man"],["said","sad"]],"u":[["pool","pull"],["fool","full"],["Luke","look"]],"ʊ":[["pull","pool"],["full","fool"],["look","Luke"]],
 "ŋ":[["thing","thin"],["rang","ran"],["sing","sin"]],"n":[["thin","thing"],["ran","rang"],["win","wing"]],"ʃ":[["she","see"],["shine","sign"],["shell","sell"]],"z":[["zip","sip"],["prize","price"],["eyes","ice"]],"ʌ":[["cut","cat"],["luck","lock"],["hut","hot"]],"ɑ":[["lock","luck"],["hot","hut"],["cop","cup"]]};
async function ear(id){var wk=JUDGE.weak().filter(function(x){return x.avg<75&&PAIRS[x.p]})[0];if(!wk||S.ear===dk(new Date()))return true;S.ear=dk(new Date());save();
  var ps=PAIRS[wk.p],vs=JUDGE.VOICES.map(function(v){return v[0]}),right=0,R=4,last=null;
  msg("热身：辨音 /"+esc(wk.p)+"/","你这个音平均 "+wk.avg+" 分。先练耳朵：听一个词，点是哪一个。每次换一个人说。");await tap("开始","");if(dead(id))return false;
  for(var k=0;k<R;k++){var pr=ps[Math.floor(Math.random()*ps.length)],ans=Math.random()<.5?0:1,vo=vs[Math.floor(Math.random()*vs.length)];last=pr;
    v.className="";v.innerHTML='<div id="step"><span class="on">辨音 '+(k+1)+" / "+R+'</span></div><div class="zh">听，是哪一个？</div><div class="duo"><button class="en" data-a="0">'+esc(pr[0])+'</button><button class="en" data-a="1">'+esc(pr[1])+"</button></div>";
    var pick=new Promise(function(z){[].forEach.call(v.querySelectorAll("[data-a]"),function(b){b.onclick=function(){z(+b.getAttribute("data-a"))}})});
    orbS("hear","听","");await JUDGE.say(pr[ans],.85,vo);if(dead(id))return false;
    acts([["再听一遍",function(){JUDGE.say(pr[ans],.7,vo)}]]);orbS("","","");
    var a=await pick;acts([]);if(dead(id))return false;var ok=a===ans;if(ok){right++;fx.tick()}else fx.bad();
    [].forEach.call(v.querySelectorAll("[data-a]"),function(b){var i=+b.getAttribute("data-a");b.className="en "+(i===ans?"ok":i===a?"no":"")});
    v.insertAdjacentHTML("beforeend",'<div class="fb"><span class="'+(ok?"g":"n")+'">'+(ok?"对":"是 "+esc(pr[ans]))+"</span></div>");
    await JUDGE.say(pr[ans],.85,vo);await wait(300);await JUDGE.say(pr[1-ans],.85,vo);await wait(600);if(dead(id))return false}
  S.xp+=right*3;today().xp+=right*3;save();
  for(var j=0;j<2;j++){var r=await drillWord(id,last[j],{label:"辨音后跟读 "+(j+1)+" / 2",note:"听清和刚才那个词的区别，再读。",skipLabel:"跳过"});if(r===false)return false}
  return true}
/* 开局热身：错词本里到期的词，加上每天一次弱音辨音 */
async function warmup(id){var ws=weakDue();
  if(ws.length){msg("热身：上次没读好的 "+ws.length+" 个词","读对了，它们就会隔得越来越久再来。");await tap("开始","");if(dead(id))return false;
    for(var i=0;i<ws.length;i++){var e=S.ww[ws[i]],res=await drillWord(id,ws[i],{label:"热身 "+(i+1)+" / "+ws.length,want:e&&e.want});if(res===false)return false;noteWord(ws[i],res,e&&e.want)}}
  return await ear(id)}
async function blocked(id){acts([]);msg("麦克风还没打开","点地址栏左边的小图标，把「麦克风」改成「允许」，再点「再试」。");await tap("再试","");if(!dead(id))start()}

/* ---------- 教一句：慢读 → 精读；回炉只精读 ---------- */
async function teach(l,id,mode){/* mode: false=新句, true=回炉, "boss"=关底挑战 */
  var rev=!!mode,boss=mode==="boss",p0=S.p[l.n],recall=boss||(rev&&p0&&p0.b>=2),segs=parse(l.en).reduce(function(a,x){return Math.max(a,x.seg)},0)+1,steps=boss?["关底挑战 · 回忆着说"]:rev?[recall?"回炉 · 回忆着说":"回炉复习"]:["慢读","精读"],clean=true,r,s;
  top(l.n);
  if(!rev){for(s=0;s<(segs>1?segs:1);s++){
      r=await drill(l,id,{steps:steps,on:0,seg:segs>1?s:null,slow:true,fb:segs>1?"第 "+(s+1)+" 段，共 "+segs+" 段":""});if(!r)return"";if(r==="skip")return skip(l);
      if(!r.first)clean=false;fx.tick();burst(8);acts([]);draw(l,steps,0,{seg:segs>1?s:null,hit:r.hit,win:1},'<span class="g">对</span>');orbS("win","✓","");await wait(650);if(dead(id))return""}}
  r=await drill(l,id,{steps:steps,on:rev?0:1,seg:null,slow:false,recall:recall,fb:!rev&&segs>1?"连起来，读整句":""});if(!r)return"";if(r==="skip")return boss?"skip":skip(l);
  if(!r.first)clean=false;
  /* 通过：星级、经验、连过、每日目标 */
  var st=r.acc==null?(clean?3:2):clean&&r.acc>=90?3:clean||r.acc>=85?2:1;
  G.combo++;var pts=(clean?20:10)+Math.min(G.combo-1,5)*2+(st===3?5:0)+(recall?5:0),p=S.p[l.n],T=today(),lv0=level().lv;S.xp+=pts;T.xp+=pts;
  if(!boss){var b=rev?(clean?Math.min(p.b+1,GAP.length-1):0):p&&!p.skip?p.b:0;S.p[l.n]={b:b,due:later(GAP[b]),st:Math.max(st,p&&p.st||0)};T.n++}
  else if(p){p.st=Math.max(st,p.st||0)}
  /* 自适应语速：最近 12 次一次过的比例高就快一点，低就慢一点（0.8–1.0） */
  S.rec=(S.rec||[]).concat([clean?1:0]).slice(-12);if(S.rec.length>=8){var fr=S.rec.reduce(function(a,c){return a+c},0)/S.rec.length;if(fr>=.85)S.spd=Math.min(1,+(NR()+.03).toFixed(2));else if(fr<=.5)S.spd=Math.max(.8,+(NR()-.03).toFixed(2))}
  save();if(!G.day){G.day=1;markDay()}
  top(l.n);fx.good(G.combo);burst(clean?34:20);pop("+"+pts+"　"+"★★★".slice(0,st)+(G.combo>1?"　连过 "+G.combo:""));acts([]);
  draw(l,steps,steps.length,{seg:null,hit:r.hit.map(function(){return true}),win:1},'<span class="g">'+"★★★".slice(0,st)+'<span class="dim">'+"★★★".slice(st)+"</span>　"+(clean?"漂亮，一次过":"拿下了")+"</span>");orbS("win","✓","");await wait(1400);if(dead(id))return"";
  if(level().lv>lv0){fx.set();burst(50);msg("升到 Lv "+level().lv,"累计 "+S.xp+" 经验。");await tap("继续","");if(dead(id))return""}
  if(!boss&&T.n===goal()){fx.set();burst(60);msg("今日目标完成 🔥","今天已过 "+T.n+" 句，连续 "+streak()+" 天。接着练，还是歇一会儿？");await tap("继续","进度已经记住，随时可以停");if(dead(id))return""}
  if(!boss&&!l.dao){var grp=L.filter(function(x){return x.g===l.g});S.gc=S.gc||{};
   if(!S.gc[l.g]&&grp.every(function(x){var q=S.p[x.n];return q&&!q.skip})){S.gc[l.g]=1;save();fx.set();burst(70);var sum=grp.reduce(function(a,x){return a+(S.p[x.n].st||0)},0);
    msg("通关：「"+esc(l.g)+"」","这一关 "+grp.length+" 句全过，星星 "+sum+" / "+grp.length*3+"。来一局关底挑战吗：只看中文，一口气说出这 "+grp.length+" 句英文。");
    var pk=tap("关底挑战","");acts([["以后再说",function(){if(tapCb)tapCb("later")}]]);var x=await pk;acts([]);if(dead(id))return"";if(x!=="later")return{boss:l.g}}}
  return"pass"}
function skip(l){if(!S.p[l.n])S.p[l.n]={b:0,due:0,skip:1};else if(!S.p[l.n].skip){S.p[l.n].b=0;S.p[l.n].due=later(1)}G.combo=0;save();return"skip"}

async function mic(){if(IOS||S.mic||!navigator.mediaDevices)return true;hint.textContent="请在浏览器弹出的小窗里点「允许」";
  try{var s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(function(t){t.stop()});S.mic=1;save();return true}catch(e){return false}}
async function start(only){ac();if(window.JUDGE)JUDGE.warm();hush();tapCb=null;var id=++RUN;G={combo:0,got:0,pause:0,replay:0};acts([]);hr.innerHTML='<button id="quit">停下</button>';$("quit").onclick=home;
  if(!SRC()&&!useAz()){msg("这个浏览器听不了你读","请用电脑上的 Chrome 打开。");orbS("","","");return}
  orbS("hear","……","");if(!await mic()){if(!dead(id)){S.mic=0;await blocked(id)}return}if(dead(id))return;
  if(only&&only.boss)return boss(id,only.boss);
  var q=only?[]:dueList().slice(0,SET),l,rev,r,done=0,seen={},nn=0;
  if(!only&&useAz()){if(await warmup(id)===false)return;if(dead(id))return}
  if(only){seen[only.n]=1;r=await teach(only,id,false);if(!r||dead(id))return;if(r.boss)return boss(id,r.boss)}
  for(;;){rev=q.length>0;if(rev)l=q.shift();else{l=(nn%3===2&&nextDao(seen))||nextNew(seen)||nextDao(seen);nn++}if(!l)break;if(!rev)seen[l.n]=1;
    r=await teach(l,id,rev);if(!r||dead(id))return;if(r.boss)return boss(id,r.boss);if(r==="pass")done++;
    if(done&&done%SET===0&&r==="pass"&&(q.length||nextNew(seen)||nextDao(seen))){fx.set();burst(40);top(null);acts([]);msg(SET+" 句拿下了","今天已过 "+today().n+" 句，已学会 "+learned()+" / "+L.length+" 句。接着来，还是歇一会儿？");await tap("继续","进度已经记住，随时可以停");if(dead(id))return}}
  fx.set();home()}
/* 关底挑战：这一关每句只看中文说英文，一句一次 */
async function boss(id,g){var grp=L.filter(function(x){return x.g===g}),ok=0,i,r;
  for(i=0;i<grp.length;i++){r=await teach(grp[i],id,"boss");if(!r||dead(id))return;if(r==="pass")ok++}
  var bonus=ok*5;S.xp+=bonus;today().xp+=bonus;S.boss=S.boss||{};S.boss[g]=Math.max(S.boss[g]||0,ok);save();
  fx.set();burst(80);msg("关底挑战："+ok+" / "+grp.length,"「"+esc(g)+"」"+(ok===grp.length?"全部一口说出，+"+bonus+" 经验。":"说出 "+ok+" 句，+"+bonus+" 经验。没说出的会更早回炉。"));await tap("完成","");if(!dead(id))home()}
/* ---------- 首页与目录 ---------- */
/* ---------- 今日一问：跟读正反两方，再用英文说你的看法，AI 回你一句 ---------- */
async function qod(){ac();if(window.JUDGE)JUDGE.warm();hush();tapCb=null;var id=++RUN;G={combo:0,got:0,pause:0,replay:0};hr.innerHTML='<button id="quit">停下</button>';$("quit").onclick=home;acts([]);
  var Q=DAO.qod,d=new Date(),k=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)%Q.length,q=Q[k],steps=["正方","反方","你的看法"];top(null);
  v.className="";v.innerHTML='<div id="step"><span class="on">今日一问</span></div><div class="line en">'+esc(q[0])+'</div><div class="zh">'+esc(q[1])+"</div>";orbS("hear","听","");
  await speak(q[0],NR());if(dead(id))return;await tap("开始","先跟读正反两方最强的说法，再说你自己的");if(dead(id))return;
  var r=await drill({en:q[2],zh:"正方："+q[1],k:"",kz:""},id,{steps:steps,on:0,seg:null,slow:false});if(!r||dead(id))return;fx.tick();
  r=await drill({en:q[3],zh:"反方："+q[1],k:"",kz:""},id,{steps:steps,on:1,seg:null,slow:false});if(!r||dead(id))return;fx.tick();
  var said="";for(var t=0;t<3&&!said;t++){
    v.className="";v.innerHTML='<div id="step">'+steps.map(function(s,j){return'<span class="'+(j<2?"ok":"on")+'">'+(j<2?"✓ ":"")+s+"</span>"}).join("")+'</div><div class="line en">'+esc(q[0])+'</div><div class="zh">用英文说你的看法，一两句就够。说完停两秒，自动结束。</div>';
    orbS("talk","说吧","");acts([["说完了",function(){JUDGE.stop()}]]);var tr=await JUDGE.transcribe({level:meter});acts([]);if(dead(id))return;
    if(tr.err==="gesture"){await tap("点我说","点一下，再开口");if(dead(id))return;continue}if(tr.err){msg("没连上","这一题先到这里。");await tap("回首页","");if(!dead(id))home();return}
    said=(tr.text||"").trim();if(!said){msg("没听清","再说一遍，离话筒近一点。");await wait(1200);if(dead(id))return}}
  if(!said){home();return}
  v.innerHTML='<div id="step"><span class="on">你说的</span></div><div class="line en sm">'+esc(said)+'</div><div class="zh" id="aist">正在想怎么回你……</div>';orbS("hear","……","");
  var ans=await AI.reply(q[0],said,function(p){var e=$("aist");if(e)e.textContent="第一次用：Chrome 正在下载本机 AI 模型 "+Math.round(p*100)+"%（只下载一次，不花钱）"});if(dead(id))return;
  if(ans.err){var why=ans.err==="none"?"这台电脑的 Chrome 还没有本机 AI 模型。到「目录」里可以填一个免费的 Gemini 密钥。":ans.err==="quota"?"今天免费额度用完了，明天自动恢复。":ans.err==="auth"?"Gemini 密钥不对，到「目录」里重新粘贴。":"AI 这次没回上来，稍后再试。";
    v.innerHTML='<div id="step"><span class="on">你说的</span></div><div class="line en sm">'+esc(said)+'</div><div class="tip">'+esc(why)+"</div>";S.xp+=20;today().xp+=20;save();await tap("完成","");if(!dead(id))home();return}
  S.xp+=30;today().xp+=30;save();fx.good(2);
  v.innerHTML='<div id="step"><span class="ok">✓ 你说的</span><span class="on">AI 回你</span></div><div class="zh en">'+esc(said)+'</div><div class="line en sm">'+esc(ans.reply)+"</div>"+(ans.better?'<div class="tip">更地道的说法：<b class="en">'+esc(ans.better)+"</b></div>":"");
  orbS("hear","听","");await speak(ans.reply,NR());if(dead(id))return;
  if(ans.better){var rr=await drill({en:ans.better.replace(/[*|]/g,""),zh:"把你的意思说得更地道",k:"",kz:""},id,{steps:["跟读更地道的说法"],on:0,seg:null,slow:false});if(!rr||dead(id))return}
  fx.set();burst(40);msg("今日一问完成 +30","明天换一题。");await tap("回首页","");if(!dead(id))home()}

function home(){RUN++;tapCb=null;hush();if(LS)LS.kill();if(window.JUDGE){JUDGE.stop();JUDGE.closeMic()}G=null;acts([]);var l=nextNew(),d=dueList().length,n=learned(),s=streak(),T=today(),Lv=level();top(l?l.n:null);
  hr.innerHTML=(s?"🔥 "+s+" 天　":"")+"Lv "+Lv.lv+'　<button id="more">目录</button>';$("more").onclick=more;
  var gp=Math.min(1,T.n/goal()),wl=weekLine();
  var dash='<div class="dash"><div class="ring" style="--p:'+gp+'"><b>'+T.n+"</b>/"+goal()+'</div><div class="dl"><div>今日目标 '+T.n+" / "+goal()+" 句"+(T.n>=goal()?" ✓":"")+"　+"+T.xp+" 经验</div>"+'<div class="xp"><i style="width:'+Math.round(Lv.in/Lv.need*100)+'%"></i></div><small>Lv '+Lv.lv+" · 再 "+(Lv.need-Lv.in)+" 经验升级"+(wl?"　·　"+esc(wl):"")+"</small></div></div>";
  if(!l&&!d&&!nextDao()){v.className="";v.innerHTML=dash+'<div class="line">全部学会了</div><div class="zh">到日子会自动请你回炉。想再练，点右上角「目录」挑一句。</div>';orbS("","","");homeActs();return}
  var show=d?dueList()[0]:(l||nextDao()),ww=weakDue().length;v.className="";v.innerHTML=dash+'<div class="zh" style="margin:0 0 14px">'+(ww&&useAz()?"先热身 "+ww+" 个错词，":"")+(d?"先回炉 "+Math.min(d,SET)+" 句，再学新的":esc(show.g))+'</div><div class="line en">'+esc(plain(show.en))+'</div><div class="zh">'+esc(show.zh)+'</div><div class="key"><b class="en">'+esc(show.k)+"</b>"+esc(show.kz)+"</div>";
  orbS("go",n||d?"接着学":"开始","听一句，读一句，读对了才往下走");homeActs();orb.focus({preventScroll:true})}
function homeActs(){var a=[];if(window.DAO&&useAz())a.push(["💬 今日一问",qod]);acts(a)}
/* 每周一行：这周新过几句，哪个音进步最大 */
function weekLine(){var d=new Date(),m=new Date(d);m.setDate(d.getDate()-((d.getDay()+6)%7));var wk=dk(m),ph=window.JUDGE?JUDGE.phStats():{};
  if(!S.wk||S.wk.w!==wk){S.wk={w:wk,ph:ph,n:learned()+learnedD()};save();return""}
  var got=learned()+learnedD()-S.wk.n,best=null;Object.keys(ph).forEach(function(k){var a=S.wk.ph[k];if(a!=null&&ph[k]-a>=3&&(!best||ph[k]-a>best.d))best={p:k,a:a,b:ph[k],d:ph[k]-a}});
  return(got>0?"本周新过 "+got+" 句":"")+(best?(got>0?"，":"")+"/"+best.p+"/ "+best.a+"→"+best.b:"")}

/* ---------- 目录里的「发音裁判」设置 ---------- */
function opts(list,cur){return list.map(function(x){return'<option value="'+esc(x[0])+'"'+(x[0]===cur?" selected":"")+">"+esc(x[1])+"</option>"}).join("")}
function azPanel(){if(!window.JUDGE)return"";var c=JUDGE.cfg(),lv=Object.keys(JUDGE.LEVELS).map(function(k){var x=JUDGE.LEVELS[k];return[k,x.name+"：整句 "+x.pass+" 分，每个音不低于 "+x.floor]}),wk=JUDGE.weak();
 return'<h2>发音裁判（Azure 免费档）</h2><p class="note" id="azst">'+(c.key?(c.off?"已暂时关掉，现在只认词。":"已接上。每句逐音打分，读对了才过。"):"还没接上，现在只认词。填好区域和密钥就能逐音打分。")+"</p>"+
 '<label>区域<select id="azr">'+opts(JUDGE.REGIONS,c.region||"eastus")+"</select></label>"+
 '<label>密钥<input id="azk" type="password" autocomplete="off" spellcheck="false" placeholder="'+(c.key?"已保存（要换就粘新的）":"从 Azure 复制 KEY 1，粘贴到这里")+'"></label>'+
 '<button class="btn" id="azs">保存并测试</button>'+
 '<label>麦克风<select id="azm"><option value="">系统默认</option></select></label>'+'<label>过关门槛<select id="azl">'+opts(lv,c.lvl||"std")+"</select></label>"+
 '<label>示范声音<select id="azv">'+opts(JUDGE.VOICES,c.voice||JUDGE.VOICES[0][0])+"</select></label>"+
 '<label class="chk"><input type="checkbox" id="azo"'+(c.off?" checked":"")+"> 暂时关掉裁判，只认词</label>"+
 (wk.length?'<h2>你最要练的音</h2><p class="note">'+wk.map(function(x){return"/"+esc(x.p)+"/ 平均 "+x.avg+" 分"}).join("　")+"</p>":"")}
function azBind(){if(!window.JUDGE||!$("azs"))return;var st=$("azst");
 $("azr").onchange=function(e){JUDGE.set("region",e.target.value)};JUDGE.mics().then(function(ms){var sel=$("azm");if(!sel)return;ms.forEach(function(m){var o=document.createElement("option");o.value=m[0];o.textContent=m[1];if(m[0]===JUDGE.cfg().mic)o.selected=true;sel.appendChild(o)})});$("azm").onchange=function(e){JUDGE.set("mic",e.target.value);JUDGE.closeMic()};$("azl").onchange=function(e){JUDGE.set("lvl",e.target.value)};
 $("azv").onchange=function(e){JUDGE.set("voice",e.target.value);if(useAz())speak("Hey friends, thanks for coming.",NORMAL)};
 $("azo").onchange=function(e){JUDGE.set("off",e.target.checked);AZOFF="";st.textContent=e.target.checked?"已暂时关掉，现在只认词。":"已接上。每句逐音打分，读对了才过。"};
 $("azs").onclick=async function(){var k=$("azk").value.trim();JUDGE.set("region",$("azr").value);if(k)JUDGE.set("key",k);$("azk").value="";if(!JUDGE.cfg().key){st.textContent="请先粘贴密钥。";return}
  st.textContent="正在测试……";ac();var e=await JUDGE.test();AZOFF="";
  st.textContent=e?(e==="auth"?"密钥或区域不对：密钥要用 KEY 1，区域要和 Azure 上建的一致。":e==="quota"?"本月免费额度用完了，下个月自动恢复。":"连不上 Azure，检查一下网络再试。"):"接上了，你应该听到一声 Ready。现在每句都逐音打分。";
  if(!e){JUDGE.set("off",false);$("azo").checked=false}}}
function more(){RUN++;tapCb=null;hush();acts([]);top(null);hr.innerHTML='<button id="bk">返回</button>';$("bk").onclick=home;lv();var vo=voice(),k=0;
  v.innerHTML='<div class="list"><h2>已学会 '+learned()+" / "+L.length+" 句</h2>"+DOJO3.groups.map(function(g){return"<h2>"+esc(g[0])+"</h2>"+g[1].map(function(x){var i=k++,p=S.p[i];return'<button class="it" data-i="'+i+'">'+(p?p.skip?"<small>跳过</small> ":'<span class="ok">'+("★★★".slice(0,p.st||1))+"</span> ":"")+(i+1)+'. <span class="en">'+esc(plain(x[0]))+"</span><br><small>"+esc(x[1])+"</small></button>"}).join("")}).join("")+
   (D.length?"<h2>问道 · 深谈（已学 "+learnedD()+" / "+D.length+"）</h2>"+D.map(function(x){var p=S.p[x.n];return'<button class="it" data-i="'+x.n+'">'+(p?p.skip?"<small>跳过</small> ":'<span class="ok">'+("★★★".slice(0,p.st||1))+"</span> ":"")+'<span class="en">'+esc(plain(x.en))+"</span><br><small>"+esc(x.zh)+"</small></button>"}).join(""):"")+
   '<h2>每日目标</h2><select id="gl" aria-label="每日目标">'+[3,5,8,10,15].map(function(n){return"<option"+(n===goal()?" selected":"")+' value="'+n+'">每天 '+n+" 句</option>"}).join("")+"</select>"+
   '<h2>今日一问的 AI（免费）</h2><p class="note" id="ais">正在查……</p><label>备用：Gemini 免费密钥（Chrome 本机模型用不了时才用）<input id="gmk" type="password" autocomplete="off" spellcheck="false" placeholder="'+(window.AI&&AI.key()?"已保存（要换就粘新的；清空请填 0）":"可不填")+'"></label><button class="btn" id="gms">保存</button><p class="note">Gemini 免费层的对话 Google 会拿去改进产品；本机模型不出电脑。</p>'+
   azPanel()+'<h2>'+(useAz()?"浏览器自带的示范声音（裁判关掉时用）":"示范的声音")+'</h2><select id="vs" aria-label="示范的声音">'+VS.map(function(x){return"<option"+(vo&&vo.name===x.name?" selected":"")+">"+esc(x.name)+'</option>'}).join("")+'</select><h2>旧版</h2><a class="lnk" href="prev/">我的课、记词卡、坦克英语</a></div>';
  v.className="top";v.scrollTop=0;v.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){start(A[+b.dataset.i])}});
  $("gl").onchange=function(e){S.goal=+e.target.value;save()};
  if(window.AI){AI.status().then(function(st){var e=$("ais");if(e)e.textContent=st.kind==="local"?(st.state==="available"?"用这台电脑 Chrome 自带的本机模型，不联网、不花钱。":"用 Chrome 自带的本机模型。第一次做今日一问时 Chrome 会自己下载模型（只一次，不花钱）。"):st.kind==="gemini"?"用 Gemini 免费层。":"这台电脑的 Chrome 没有本机模型；可以填一个 Gemini 免费密钥。"});
   $("gms").onclick=function(){var k=$("gmk").value.trim();$("gmk").value="";if(!k)return;AI.setKey(k==="0"?"":k);$("ais").textContent=k==="0"?"已清掉 Gemini 密钥。":"已保存 Gemini 密钥。"}}
  $("vs").onchange=function(e){S.voice=e.target.value;save();speakWeb("Hey friends, thanks for coming.",NORMAL)};azBind();orbS("","","点哪一句，就学哪一句")}

orb.onclick=function(){if(window.JUDGE)JUDGE.warm();if(tapCb){tapCb();return}if(LS){LS.stop();return}if(orb.className==="go")start()};
document.addEventListener("keydown",function(e){if(e.code==="Space"&&!/BUTTON|SELECT|^A$/.test(document.activeElement.tagName)){e.preventDefault();if(!orb.disabled)orb.click()}});
document.addEventListener("visibilitychange",function(){if(document.hidden&&G&&!tapCb){G.pause=1;hush();if(LS)LS.kill();if(window.JUDGE)JUDGE.stop()}});
window.__dojo={S:S,L:L,match:match,norm:norm,parse:parse,get G(){return G}};
home();
})();
