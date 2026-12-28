// 英语道场 · 一条线：听示范 → 跟读 → 读对才往下走
(function(){
"use strict";
var $=function(i){return document.getElementById(i)},v=$("v"),orb=$("orb"),hint=$("hint"),act=$("act"),hr=$("hr");
var IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1),MOB=IOS||/Android/.test(navigator.userAgent);
var L=[];DOJO3.groups.forEach(function(g){g[1].forEach(function(x){L.push({n:L.length,g:g[0],en:x[0],zh:x[1],k:x[2],kz:x[3]})})});
var PASS=80,SLOW=.6,NORMAL=.88,SET=5,GAP=[2,5,12,30,60]; /* GAP：通过后隔几天回炉 */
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
function dueList(){var t=Date.now();return L.filter(function(l){var p=S.p[l.n];return p&&!p.skip&&p.due<=t})}
function nextNew(seen){seen=seen||{};var i;for(i=0;i<L.length;i++)if(!S.p[i])return L[i];for(i=0;i<L.length;i++)if(S.p[i].skip&&!seen[i])return L[i];return null}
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
function top(n){$("no").innerHTML=n==null?"":'第 <b>'+(n+1)+"</b> / "+L.length+" 句";$("bar").firstChild.style.width=learned()/L.length*100+"%"}
/* st: {seg:只读这一段(空=整句), hit:这一段每个词对没对, bad:要标红的词, win} */
function draw(l,steps,on,st,fb){var i=-1,ws=parse(l.en);
  v.className="";v.innerHTML='<div id="step">'+steps.map(function(s,j){return'<span class="'+(j<on?"ok":j===on?"on":"")+'">'+(j<on?"✓ ":"")+s+"</span>"}).join("")+'</div><div class="line en'+(st.win?" win":"")+'">'+ws.map(function(x){var c="",inn=st.seg==null||x.seg===st.seg;if(inn){i++;if(st.hit&&st.hit[i])c="hit";else if(st.bad&&st.bad[i])c="miss"}else c="dim";return(x.key?'<b class="':'<span class="')+c+'">'+esc(x.w)+(x.key?"</b>":"</span>")}).join(" ")+'</div><div class="zh">'+esc(l.zh)+'</div><div class="key"><b class="en">'+esc(l.k)+"</b>"+esc(l.kz)+'</div><div class="fb" role="status">'+(fb||"")+"</div>"+(st.pitch?'<canvas id="pc" class="pc" aria-label="语调曲线"></canvas><div class="leg"><i class="m"></i>示范　<i class="y"></i>你</div>':"");if(st.pitch)JUDGE.plot($("pc"),st.pitch.model,st.pitch.mine)}
function msg(t,z){v.className="";v.innerHTML='<div class="line">'+t+'</div><div class="zh">'+z+"</div>"}
function tap(label,h){return new Promise(function(res){orbS("go",label,h);tapCb=function(x){tapCb=null;res(x)}})}

/* ---------- 一次听读：读对才返回 pass ---------- */
function dead(id){return id!==RUN}
async function gate(id,l){/* 切走窗口就停在这一句 */
  if(document.hidden||G.pause){G.pause=0;acts([]);msg("停在这一句","点「继续」，从这句重新听。");await tap("继续","")}}
async function drill(l,id,o){var ws=parse(l.en).filter(function(x){return o.seg==null||x.seg===o.seg}),text=ws.map(function(x){return x.w}).join(" "),n=ws.length,bad=null,fails=0,mute=0,slow=o.slow,first=true;
  G.replay=0;
  for(;;){
    await gate(id,l);if(dead(id))return"";if(G.replay){G.replay=0;slow=true}
    acts([["🐢 慢速再听",function(){G.replay=1;hush();if(LS)LS.kill();if(window.JUDGE)JUDGE.stop();if(tapCb)tapCb()}]]);
    draw(l,o.steps,o.on,{seg:o.seg,bad:bad},bad?'<span class="n">红色的词没读对，再听一遍</span>':o.fb||"");
    orbS("hear","听",slow?"慢速示范，先听":"正常速度，先听");
    await speak(text,slow?(fails>=3?.5:SLOW):NORMAL);if(dead(id))return"";if(G.replay){G.replay=0;slow=true;continue}if(G.pause)continue;
    await wait(150);if(dead(id))return"";if(G.replay)continue;
    if(G.tap){await tap("点我读","听完了，点一下再读");if(dead(id))return"";if(G.replay)continue}
    draw(l,o.steps,o.on,{seg:o.seg,bad:bad});orbS("talk","该你读","读完自动判，不用点");
    if(useAz()){var keys=ws.map(function(x){return o.seg==null&&x.key}),ar=await JUDGE.assess(text,{max:6000+n*1200,words:ws.map(function(x){return x.w}),level:meter});
    if(dead(id))return"";if(G.replay){G.replay=0;slow=true;continue}if(G.pause||document.hidden)continue;
    if(ar.err==="denied"){await blocked(id);return""}
    if(ar.err==="gesture"){await tap("点我读","点一下，再开口读");if(dead(id))return"";continue}
    if(ar.err==="nosound"){acts([]);msg("麦克风没有声音进来","看看 Yeti 有没有插好、有没有静音，再点「再试」。");await tap("再试","");if(dead(id))return"";continue}
    if(ar.err){AZOFF=ar.err;acts([]);msg(AZMSG[ar.err]||"裁判出错了","这一局先用只认词的老办法，下次打开道场会再接裁判。");await tap("继续","");if(dead(id))return"";continue}
    if(ar.empty){mute++;if(mute>=3&&!G.heard){mute=0;acts([]);msg("麦克风收到的声音太小","看 Yeti 正面按钮：红灯在闪就是静了音，按一下；背后的旋钮往大拧到一半；嘴离正面一拳远。");await tap("继续","");if(dead(id))return""}else{draw(l,o.steps,o.on,{seg:o.seg,bad:bad},'<span class="n">没听到，再来一次</span>');orbS("","","");await wait(700);if(dead(id))return""}continue}
    mute=0;G.heard=1;JUDGE.track(ar);var vd=JUDGE.verdict(ar,keys),ex=JUDGE.explain(ar),pt={model:ar.model,mine:ar.mine};
    if(vd.pass){acts([]);var pc=JUDGE.coach(ar),pi=pc.items.filter(function(x){return x.k==="stress"||x.k==="focus"||x.k==="end"})[0];draw(l,o.steps,o.on,{seg:o.seg,hit:vd.hit,pitch:pt},'<span class="g">'+esc(JUDGE.scores(ar))+"</span>"+(pi?'<div class="tip">过了。还能更好：'+esc(pi.t)+"</div>":""));await wait(pi?3200:1200);if(dead(id))return"";return{first:fails===0,hit:vd.hit}}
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
  if(d.stress)h+='<div class="st">重音：<b class="en">'+esc(d.stress.pat)+"</b>"+(d.stress.ok?' <span class="g">✓ 你读对了</span>':d.stress.gotPat?' 　你读成：<span class="n en">'+esc(d.stress.gotPat)+"</span>":' 　<span class="n">你几个音节一样重</span>')+"</div>";
  var bads=w.ph.filter(function(p){return p.acc<L.pass}).sort(function(a,b){return a.acc-b.acc}).slice(0,2),seen={};
  bads.forEach(function(p){if(seen[p.p])return;seen[p.p]=1;h+='<div class="tip"><b>/'+esc(p.p)+"/</b>"+(p.heard?"（你读成了 /"+esc(p.heard)+"/）":"")+"："+esc(JUDGE.tip(p.p))+"</div>"});
  if(d.stress&&!d.stress.ok)h+='<div class="tip">'+esc(d.stress.text)+"</div>";
  d.notes.forEach(function(t){h+='<div class="tip">'+esc(t)+"</div>"});
  if(d.cls==="ok"&&!d.notes.length)h+='<div class="tip">这个词读得好。</div>';
  return h+'<div class="bt"><button data-p="cmp">▶ 对比：你 → 示范</button><button data-p="me">▶ 你读的</button><button data-p="model">▶ 示范</button><button data-p="slow">🐢 慢速示范</button></div></div>'}
function review(l,id,o,ar,cc,ws){return new Promise(function(res){var sel=cc.first==null?0:cc.first,done=false;
  function fin(x){if(done)return;done=true;JUDGE.quiet();res(x)}
  function cmp(i){JUDGE.quiet();JUDGE.compare(ar,i)}
  function render(){v.className="top";var h='<div id="step">'+o.steps.map(function(s,j){return'<span class="'+(j<o.on?"ok":j===o.on?"on":"")+'">'+(j<o.on?"✓ ":"")+s+"</span>"}).join("")+"</div>";
   h+='<div class="line en rv">'+cc.det.map(function(d,i){return'<button class="w '+d.cls+(i===sel?" sel":"")+(ws[i]&&ws[i].key?" k":"")+'" data-i="'+i+'">'+esc(ws[i]?ws[i].w:d.w)+"</button>"}).join(" ")+"</div>";
   h+='<div class="fb"><span class="n">'+esc(JUDGE.scores(ar))+"</span></div>";
   if(cc.items.length)h+='<ol class="fix">'+cc.items.map(function(it,k){return'<li class="'+(it.k==="ph"||it.k==="omit"?"bad":"warn")+'" data-i="'+it.i+'"><b>'+(k+1)+"</b> "+esc(it.t)+"</li>"}).join("")+"</ol>";
   h+=card(cc.det[sel],ar)+(ar.model&&ar.mine?'<canvas id="pc" class="pc" aria-label="语调曲线"></canvas><div class="leg"><i class="m"></i>示范　<i class="y"></i>你</div>':"");
   v.innerHTML=h;if(ar.model&&ar.mine)JUDGE.plot($("pc"),ar.model,ar.mine);
   [].forEach.call(v.querySelectorAll("[data-i]"),function(b){b.onclick=function(){sel=+b.getAttribute("data-i");render();cmp(sel)}});
   [].forEach.call(v.querySelectorAll("[data-p]"),function(b){b.onclick=function(){var p=b.getAttribute("data-p"),w=cc.det[sel].w;JUDGE.quiet();hush();if(p==="cmp")cmp(sel);else if(p==="slow")speak(w,.5);else JUDGE.play(ar,p,sel)}})}
  render();
  acts([["▶ 整句对比",function(){cmp(null)}],["整句再来",function(){if(tapCb)tapCb("again")}]]);
  var p=tap(cc.drill.length?"练错词":"再读",cc.drill.length?"点词看怎么改；点「练错词」，一个个练到过关":"点词看怎么改，再整句读一次");
  p.then(function(x){fin(x==="again"||!cc.drill.length?"again":"fix")});
  if(sel!=null)setTimeout(function(){if(!done&&!dead(id))cmp(sel)},500)})}
/* 错词一个个单练：慢速示范 → 读 → 打分（音和重音都要对），过关才下一个 */
async function fixWords(l,id,o,ar,cc,ws){var list=cc.drill.slice();
  for(var q=0;q<list.length;q++){var i=list[q],d=cc.det[i],w=d.w.replace(/[^A-Za-z']/g,"");if(!w)continue;var want=d.stress?d.stress.want:null,note=d.omit?"先听清楚，再读。":(cc.items.filter(function(x){return x.i===i})[0]||{}).t||"";
   G.skipw=0;for(var t=0;t<5;t++){await gate(id,l);if(dead(id))return false;if(G.skipw)break;acts([["跳过这个词",function(){G.skipw=1;hush();JUDGE.stop();if(tapCb)tapCb("skip")}]]);
    var head='<div id="step"><span class="on">单练 '+(q+1)+" / "+list.length+'</span></div><div class="line en">'+esc(w)+"</div>"+(want!=null&&d.stress?'<div class="st">重音：<b class="en">'+esc(d.stress.pat)+"</b></div>":"");
    v.className="";v.innerHTML=head+'<div class="fb"><div class="tip">'+esc(note)+"</div></div>";orbS("hear","听","慢速示范这个词");
    await speak(w,.5);if(dead(id))return false;if(G.skipw)break;if(G.replay){G.replay=0;continue}
    orbS("talk","读这个词","");var r2=await JUDGE.assess(w,{max:5000,words:[w],level:meter,noModel:true});if(dead(id))return false;
    if(r2.err==="gesture"){var x0=await tap("点我读","点一下，再读这个词");if(dead(id))return false;if(x0==="skip")break;continue}
    if(G.skipw)break;if(r2.err)return true;if(r2.empty||r2.stopped)continue;G.heard=1;JUDGE.track(r2);
    var c=JUDGE.coachWord(r2,want);
    v.innerHTML=head+'<div class="fb"><span class="'+(c.ok?"g":"n")+'">'+Math.round(c.acc||0)+" 分"+(c.ok?"，过关":"")+"</span>"+(c.ok?"":'<div class="tip">'+esc(c.text)+"</div>")+"</div>";
    if(c.ok){fx.good(1);acts([]);orbS("win","✓","");await wait(900);if(dead(id))return false;break}
    note=c.text;fx.bad();
    /* 听自己刚才读的，再听示范 */
    orbS("hear","对比","你刚才读的 → 示范");await JUDGE.play(r2,"me",0);await wait(300);if(dead(id))return false;
    var x1=await Promise.race([wait(1200),new Promise(function(z){tapCb=function(v2){tapCb=null;z(v2)}})]);tapCb=null;if(dead(id))return false;if(x1==="skip"||G.skipw)break}
  }
  acts([]);return true}
/* 单练错得最重的那个词：慢速示范 → 读 → 打分，最多三次，然后回到整句 */
async function fixWord(l,id,o,ex,bad){var w=ex.worst.w.replace(/^[^A-Za-z]+|[^A-Za-z'’]+$/g,"");if(!w)return true;var L=JUDGE.lvl(),note=ex.text;
  for(var t=0;t<3;t++){await gate(id,l);if(dead(id))return false;
  draw(l,o.steps,o.on,{seg:o.seg,bad:bad},'<span class="n">单练「'+esc(w)+'」</span><div class="tip">'+esc(note)+"</div>");orbS("hear","听","慢速示范这个词");
  await speak(w,.5);if(dead(id))return false;if(G.replay){G.replay=0;continue}
  orbS("talk","读这个词","");var ar=await JUDGE.assess(w,{max:5000,words:[w],level:meter});if(dead(id))return false;if(G.replay){G.replay=0;continue}
  if(ar.err==="gesture"){await tap("点我读","点一下，再读这个词");if(dead(id))return false;continue}if(ar.err)return true;if(ar.empty)continue;G.heard=1;JUDGE.track(ar);
  var pw=ar.words[0],ok=!!pw&&pw.err!=="Omission"&&pw.acc>=L.pass&&pw.ph.every(function(p){return p.acc>=L.floor});
  if(!ok)note=JUDGE.explain(ar).text||note;
  draw(l,o.steps,o.on,{seg:o.seg,bad:bad},'<span class="'+(ok?"g":"n")+'">「'+esc(w)+"」"+Math.round(pw?pw.acc:0)+" 分"+(ok?"，好，回到整句":"")+"</span>"+(ok?"":'<div class="tip">'+esc(note)+"</div>"));
  await wait(ok?900:1800);if(dead(id))return false;if(ok)return true}
  return true}
async function blocked(id){acts([]);msg("麦克风还没打开","点地址栏左边的小图标，把「麦克风」改成「允许」，再点「再试」。");await tap("再试","");if(!dead(id))start()}

/* ---------- 教一句：慢读 → 精读；回炉只精读 ---------- */
async function teach(l,id,rev){var segs=parse(l.en).reduce(function(a,x){return Math.max(a,x.seg)},0)+1,steps=rev?["回炉复习"]:["慢读","精读"],clean=true,r,s,m;
  top(l.n);
  if(!rev){for(s=0;s<(segs>1?segs:1);s++){
      r=await drill(l,id,{steps:steps,on:0,seg:segs>1?s:null,slow:true,fb:segs>1?"第 "+(s+1)+" 段，共 "+segs+" 段":""});if(!r)return"";if(r==="skip")return skip(l);
      if(!r.first)clean=false;fx.tick();burst(8);acts([]);draw(l,steps,0,{seg:segs>1?s:null,hit:r.hit,win:1},'<span class="g">对</span>');orbS("win","✓","");await wait(650);if(dead(id))return""}}
  r=await drill(l,id,{steps:steps,on:rev?0:1,seg:null,slow:false,fb:!rev&&segs>1?"连起来，读整句":""});if(!r)return"";if(r==="skip")return skip(l);
  if(!r.first)clean=false;
  /* 通过 */
  G.combo++;var pts=(clean?20:10)+Math.min(G.combo-1,5)*2,p=S.p[l.n];S.xp+=pts;
  var b=rev?(clean?Math.min(p.b+1,GAP.length-1):0):p&&!p.skip?p.b:0;S.p[l.n]={b:b,due:later(GAP[b])};save();if(!G.day){G.day=1;markDay()}
  top(l.n);fx.good(G.combo);burst(clean?34:20);pop("+"+pts+(G.combo>1?"　连过 "+G.combo+" 句":""));acts([]);
  draw(l,steps,steps.length,{seg:null,hit:r.hit.map(function(){return true}),win:1},'<span class="g">'+(clean?"漂亮，一次过":"拿下了")+"</span>");orbS("win","✓","");await wait(1400);
  return"pass"}
function skip(l){if(!S.p[l.n])S.p[l.n]={b:0,due:0,skip:1};else if(!S.p[l.n].skip){S.p[l.n].b=0;S.p[l.n].due=later(1)}G.combo=0;save();return"skip"}

async function mic(){if(IOS||S.mic||!navigator.mediaDevices)return true;hint.textContent="请在浏览器弹出的小窗里点「允许」";
  try{var s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(function(t){t.stop()});S.mic=1;save();return true}catch(e){return false}}
async function start(only){ac();if(window.JUDGE)JUDGE.warm();hush();tapCb=null;var id=++RUN;G={combo:0,got:0,pause:0,replay:0};acts([]);hr.innerHTML='<button id="quit">停下</button>';$("quit").onclick=home;
  if(!SRC()&&!useAz()){msg("这个浏览器听不了你读","请用电脑上的 Chrome 打开。");orbS("","","");return}
  orbS("hear","……","");if(!await mic()){if(!dead(id)){S.mic=0;await blocked(id)}return}if(dead(id))return;
  var q=only?[]:dueList().slice(0,SET),l,rev,r,done=0,seen={};
  if(only){seen[only.n]=1;r=await teach(only,id,false);if(!r||dead(id))return}
  for(;;){rev=q.length>0;l=rev?q.shift():nextNew(seen);if(!l)break;if(!rev)seen[l.n]=1;
    r=await teach(l,id,rev);if(!r||dead(id))return;if(r==="pass")done++;
    if(done&&done%SET===0&&r==="pass"&&(q.length||nextNew(seen))){fx.set();burst(40);top(null);acts([]);msg(SET+" 句拿下了","已学会 "+learned()+" / "+L.length+" 句。接着来，还是歇一会儿？");await tap("继续","进度已经记住，随时可以停");if(dead(id))return}}
  fx.set();home()}

/* ---------- 首页与目录 ---------- */
function home(){RUN++;tapCb=null;hush();if(LS)LS.kill();if(window.JUDGE){JUDGE.stop();JUDGE.closeMic()}G=null;acts([]);var l=nextNew(),d=dueList().length,n=learned(),s=streak();top(l?l.n:null);
  hr.innerHTML=(s?"🔥 "+s+" 天　":"")+'<button id="more">目录</button>';$("more").onclick=more;
  if(!l&&!d){msg("100 句全部学会","到日子会自动请你回炉。想再练，点右上角「目录」挑一句。");orbS("","","");return}
  var show=l||dueList()[0];v.className="";v.innerHTML='<div class="zh" style="margin:0 0 14px">'+(d?"先回炉 "+Math.min(d,SET)+" 句，再学新的":esc(show.g))+'</div><div class="line en">'+esc(plain(show.en))+'</div><div class="zh">'+esc(show.zh)+'</div><div class="key"><b class="en">'+esc(show.k)+"</b>"+esc(show.kz)+"</div>";
  orbS("go",n||d?"接着学":"开始","听一句，读一句，读对了才往下走");orb.focus({preventScroll:true})}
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
  v.innerHTML='<div class="list"><h2>已学会 '+learned()+" / "+L.length+" 句</h2>"+DOJO3.groups.map(function(g){return"<h2>"+esc(g[0])+"</h2>"+g[1].map(function(x){var i=k++,p=S.p[i];return'<button class="it" data-i="'+i+'">'+(p?p.skip?"<small>跳过</small> ":'<span class="ok">✓</span> ':"")+(i+1)+'. <span class="en">'+esc(plain(x[0]))+"</span><br><small>"+esc(x[1])+"</small></button>"}).join("")}).join("")+
   azPanel()+'<h2>'+(useAz()?"浏览器自带的示范声音（裁判关掉时用）":"示范的声音")+'</h2><select id="vs" aria-label="示范的声音">'+VS.map(function(x){return"<option"+(vo&&vo.name===x.name?" selected":"")+">"+esc(x.name)+'</option>'}).join("")+'</select><h2>旧版</h2><a class="lnk" href="prev/">我的课、记词卡、坦克英语</a></div>';
  v.className="top";v.scrollTop=0;v.querySelectorAll("[data-i]").forEach(function(b){b.onclick=function(){start(L[+b.dataset.i])}});
  $("vs").onchange=function(e){S.voice=e.target.value;save();speakWeb("Hey friends, thanks for coming.",NORMAL)};azBind();orbS("","","点哪一句，就学哪一句")}

orb.onclick=function(){if(window.JUDGE)JUDGE.warm();if(tapCb){tapCb();return}if(LS){LS.stop();return}if(orb.className==="go")start()};
document.addEventListener("keydown",function(e){if(e.code==="Space"&&!/BUTTON|SELECT|^A$/.test(document.activeElement.tagName)){e.preventDefault();if(!orb.disabled)orb.click()}});
document.addEventListener("visibilitychange",function(){if(document.hidden&&G&&!tapCb){G.pause=1;hush();if(LS)LS.kill();if(window.JUDGE)JUDGE.stop()}});
window.__dojo={S:S,L:L,match:match,norm:norm,parse:parse,get G(){return G}};
home();
})();
