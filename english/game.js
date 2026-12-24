// 英语道场 · 坦克英语（原创小游戏）：点对的词坦克开炮，答错掉血，每 6 题一个 Boss 要喊出整句
(function(){
"use strict";
var A=null,D=null,root=null,cv=null,cx=null,W=0,H=0,DPR=1,raf=0,last=0,running=false,G=null,AC=null;
function esc(s){return A.esc(s)}
function rnd(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function hasZh(s){return /[\u4e00-\u9fff]/.test(s)}

/* ---------- 题库：全用道场里的真内容 ---------- */
function bank(){
  var words=D.words.slice(),fixes=D.fixes.filter(function(f){return f.back&&!hasZh(f.back.split("（")[0])}).map(function(f){return{front:f.front,back:f.back.split("（")[0].trim(),ctx:f.ctx,say:f.say}});
  var lines=[];D.scripts.forEach(function(s){s.lines.forEach(function(l){lines.push({en:l.en,zh:l.tip})})});
  (D.talks||[]).forEach(function(t){t.lines.forEach(function(l){lines.push({en:l.en,zh:l.zh})})});
  lines=lines.filter(function(l){return l.en.split(/\s+/).length<=12});
  return{words:words,fixes:fixes,lines:lines}}
function wordOpts(w,n){var o=[w.w];(D.pairs||[]).forEach(function(p){if(p.indexOf(w.w)>=0)p.forEach(function(x){if(o.indexOf(x)<0)o.push(x)})});
  shuffle(D.words.map(function(x){return x.w})).forEach(function(x){if(o.length<n&&o.indexOf(x)<0)o.push(x)});return shuffle(o.slice(0,n))}
function makeQ(n){var B=G.bank,t=G.qi++%3,q;
  if(t===2&&B.fixes.length){var f=rnd(B.fixes),o=[f.back];shuffle(B.fixes).forEach(function(x){if(o.length<n&&o.indexOf(x.back)<0)o.push(x.back)});
    q={kind:"fix",html:'<span class="gl">'+esc(f.ctx)+'，换个更强的说法：</span><s>'+esc(f.front)+'</s>',ans:f.back,opts:shuffle(o),say:f.say||f.back,review:f.front+" → "+f.back}}
  else if(t===1){var w=rnd(B.words);q={kind:"zh",html:'<span class="gl">打中这个意思的词：</span>'+esc(w.zh),ans:w.w,opts:wordOpts(w,n),say:w.w,review:w.w+" "+w.ipa+" "+w.zh}}
  else{var v=rnd(B.words);q={kind:"ear",html:'<span class="gl">听声音，打中你听到的词</span><button class="gbtn" data-g="rep">🔊 再听</button>',ans:v.w,opts:wordOpts(v,n),say:v.w,speakFirst:true,review:v.w+" "+v.ipa+" "+v.zh}}
  return q}

/* ---------- 声音 ---------- */
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
function tone(f1,f2,dur,type,vol){var a=ac();if(!a||A.S.mute)return;var o=a.createOscillator(),g=a.createGain();o.type=type||"square";o.frequency.setValueAtTime(f1,a.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),a.currentTime+dur);
  g.gain.setValueAtTime(vol||.08,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur)}
function boom(big){var a=ac();if(!a||A.S.mute)return;var len=a.sampleRate*(big?.6:.3),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
  var s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=big?.35:.2;s.connect(g);g.connect(a.destination);s.start()}
var sfx={shoot:function(){tone(700,180,.12,"square",.05)},good:function(){tone(520,1040,.18,"triangle",.1);setTimeout(function(){tone(780,1560,.15,"triangle",.08)},90)},bad:function(){tone(180,70,.35,"sawtooth",.08)},up:function(){[523,659,784,1047].forEach(function(f,i){setTimeout(function(){tone(f,f,.12,"triangle",.09)},i*90)})}};

/* ---------- 画布 ---------- */
function size(){var r=cv.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0)}
function lanesN(){return W<520?3:4}
function laneX(i,n){return W*(i+.5)/n}
function baseY(){return H-74}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}

/* ---------- 游戏状态 ---------- */
function newGame(){G={lv:1,score:0,hp:5,combo:0,best:A.S.gbest||0,round:0,qi:0,bank:bank(),en:[],shots:[],parts:[],stars:[],q:null,lock:false,phase:"play",boss:null,miss:[],px:W/2,ang:-Math.PI/2,shake:0,t:0,toastT:0,toast:""};
  for(var i=0;i<50;i++)G.stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()*1.6+.3,v:Math.random()*20+10});
  nextRound()}
function speed(){var secs=Math.max(4.2,10-.9*(G.lv-1));return(baseY()-60)/secs}
function nextRound(){if(G.hp<=0)return over();
  if(G.round>=6){return bossStart()}
  var n=lanesN(),q=makeQ(n);G.q=q;G.lock=false;G.round++;
  G.en=q.opts.map(function(o,i){return{x:laneX(i,n),y:-30-Math.random()*40,text:o,ok:o===q.ans,alive:true,flash:0}});
  prompt(q.html);if(q.speakFirst)setTimeout(function(){A.speak(q.ans)},200)}
function prompt(html){var p=root.querySelector("#gprompt");p.innerHTML=html;var b=p.querySelector('[data-g="rep"]');if(b)b.onclick=function(){A.speak(G.q.ans)}}
function toast(t){G.toast=t;G.toastT=1.4}
function resolve(e){if(G.lock)return;G.lock=true;
  if(e.ok){var pts=100*G.lv+G.combo*20;G.score+=pts;G.combo++;explode(e.x,e.y,true);sfx.good();toast("+"+pts+(G.combo>=2?"  连击 ×"+G.combo:""));
    if(G.combo%3===0&&G.hp<5){G.hp++;setTimeout(function(){toast("🛡 护盾 +1");sfx.up()},500)}
    G.en.forEach(function(x){if(x!==e&&x.alive){x.alive=false;puff(x.x,x.y)}});setTimeout(function(){A.speak(G.q.say)},250);setTimeout(nextRound,1300)}
  else{hurt(1);explode(e.x,e.y,false);G.en.forEach(function(x){if(x.ok)x.flash=2.2;else if(x!==e){x.alive=false;puff(x.x,x.y)}});e.alive=false;
    G.miss.push(G.q);toast("正确的是：「"+G.q.ans+"」");setTimeout(function(){A.speak(G.q.say)},300);setTimeout(function(){G.en.forEach(function(x){if(x.alive){x.alive=false;puff(x.x,x.y)}});nextRound()},2200)}}
function hurt(n){G.hp-=n;G.combo=0;G.shake=.4;sfx.bad()}
function fire(e){if(G.lock||!e.alive||G.phase!=="play")return;ac();sfx.shoot();G.px=e.x;G.shots.push({x:e.x,y:baseY()-10,tx:e.x,ty:e.y,e:e});G.ang=Math.atan2(e.y-(baseY()-10),0.0001)}
function explode(x,y,big){boom(big);for(var i=0;i<(big?36:16);i++){var a=Math.random()*Math.PI*2,v=(big?220:120)*Math.random()+40;G.parts.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,c:big?(Math.random()<.5?"#ffcf5c":"#ff7a3a"):"#9aa0a8"})}}
function puff(x,y){for(var i=0;i<8;i++){var a=Math.random()*Math.PI*2;G.parts.push({x:x,y:y,vx:Math.cos(a)*60,vy:Math.sin(a)*60,life:.6,c:"#556"})}}

/* ---------- Boss：喊出整句开大炮 ---------- */
function bossStart(){var L=rnd(G.bank.lines);G.phase="boss";G.round=0;G.boss={x:W/2,y:-60,line:L,tries:0,hit:0};G.en=[];G.lock=false;
  var can=!!A.SR;
  prompt('<span class="gl">⚠ BOSS 来了！'+(can?'大声说出这句，开大炮：':'选出这句里缺的词，开大炮：')+'</span><b class="gline">'+esc(L.en)+'</b><span class="gl">'+esc(L.zh||"")+'</span>'+
    '<span class="grow"><button class="gbtn" data-g="hear">🔊 先听</button>'+(can?'<button class="gbtn gpri" data-g="say">🎤 喊出来开炮</button>':'')+'</span><span id="gbres" class="gl"></span>');
  var p=root.querySelector("#gprompt");p.querySelector('[data-g="hear"]').onclick=function(){A.speak(L.en)};
  if(can)p.querySelector('[data-g="say"]').onclick=function(e){bossSay(e.target)};else bossQuiz();
  sfx.up();toast("BOSS 战")}
function bossSay(btn){if(G.phase!=="boss")return;var L=G.boss.line,lab=btn.textContent;btn.disabled=true;btn.textContent="🎤 在听……";var res=root.querySelector("#gbres");
  A.listenOnce({onEnd:function(t){btn.disabled=false;btn.textContent=lab;if(G.phase!=="boss")return;if(!t){res.textContent="没听到，再喊一次。";return}
      var s=A.matchScore(L.en,t);if(s.pct>=70){res.innerHTML=s.pct+" 分，开炮！";bossKill()}else{G.boss.tries++;res.innerHTML=s.pct+" 分，差一点：<span class=\"gen\">"+s.html+"</span>";G.boss.y+=H*.06;sfx.bad();if(G.boss.tries>=3)bossQuiz()}},
    onErr:function(e){btn.disabled=false;btn.textContent=lab;res.textContent=e==="not-allowed"?"没拿到麦克风权限，改成选词。":"没听清，再喊一次。";if(e==="not-allowed")bossQuiz()}})}
function bossQuiz(){var L=G.boss.line,w=L.en.toLowerCase().replace(/[^a-z' ]/g," ").split(/\s+/).filter(function(x){return x.length>=4});w.sort(function(a,b){return b.length-a.length});var ans=w[0]||"human";
  var pool=[];G.bank.lines.forEach(function(x){x.en.toLowerCase().replace(/[^a-z' ]/g," ").split(/\s+/).forEach(function(y){if(y.length>=5&&pool.indexOf(y)<0&&L.en.toLowerCase().indexOf(y)<0)pool.push(y)})});
  var opts=shuffle([ans].concat(shuffle(pool).slice(0,2)));var res=root.querySelector("#gbres");
  res.innerHTML='<span class="grow">这句里有哪个词？'+opts.map(function(o){return'<button class="gbtn" data-bq="'+esc(o)+'">'+esc(o)+'</button>'}).join("")+'</span>';
  res.querySelectorAll("[data-bq]").forEach(function(b){b.onclick=function(){if(G.phase!=="boss")return;if(b.dataset.bq===ans)bossKill();else{G.boss.y+=H*.08;sfx.bad();b.disabled=true}}})}
function bossKill(){var b=G.boss;G.phase="bossdie";G.shots.push({x:G.px,y:baseY()-10,tx:b.x,ty:b.y,big:true});sfx.shoot();
  setTimeout(function(){explode(b.x,b.y,true);explode(b.x-30,b.y+10,true);explode(b.x+30,b.y-10,true);G.shake=.6;var pts=500*G.lv;G.score+=pts;G.lv++;toast("BOSS 打掉！+"+pts+"  升到第 "+G.lv+" 关");sfx.up();G.boss=null;G.phase="play";setTimeout(nextRound,1600)},380)}

/* ---------- 结束 ---------- */
function over(){G.phase="over";running=false;cancelAnimationFrame(raf);var nb=G.score>(A.S.gbest||0);if(nb){A.S.gbest=G.score}A.S.gplays=(A.S.gplays||0)+1;A.save();
  A.gain(Math.max(5,Math.round(G.score/40)));A.markDay();
  var seen={},ms=G.miss.filter(function(q){if(seen[q.ans])return false;seen[q.ans]=1;return true}).slice(0,6);
  overlay('<div class="gt">'+(nb?"🏆 新纪录！":"游戏结束")+'</div><div class="gbig">'+G.score+'</div><div class="gl">打到第 '+G.lv+' 关 · 最高纪录 '+(A.S.gbest||0)+'</div>'+
    (ms.length?'<div class="gl" style="margin-top:10px">这几个词再听一遍：</div>'+ms.map(function(q,i){return'<button class="gbtn" data-ms="'+i+'">🔊 '+esc(q.review)+'</button>'}).join(""):'<div class="gl">一个都没错！</div>')+
    '<div class="grow" style="justify-content:center;margin-top:14px"><button class="gbtn gpri gstart" data-g="go">再来一局</button></div><div class="gl">明天再来破纪录。</div>');
  root.querySelectorAll("[data-ms]").forEach(function(b){b.onclick=function(){A.speak(ms[+b.dataset.ms].say)}})}
function overlay(html){var o=root.querySelector("#gover");o.innerHTML=html;o.style.display="flex";var g=o.querySelector('[data-g="go"]');if(g)g.onclick=start}
function start(){ac();root.querySelector("#gover").style.display="none";size();newGame();running=true;last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}

/* ---------- 主循环 ---------- */
function loop(now){if(!running)return;var dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();raf=requestAnimationFrame(loop)}
function update(dt){G.t+=dt;if(G.toastT>0)G.toastT-=dt;if(G.shake>0)G.shake-=dt;
  G.stars.forEach(function(s){s.y+=s.v*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});
  var sp=speed();
  if(G.phase==="play")G.en.forEach(function(e){if(!e.alive)return;e.y+=sp*dt;if(e.flash>0)e.flash-=dt;if(e.y>=baseY()-30&&!G.lock){G.lock=true;hurt(1);explode(e.x,baseY()-30,false);G.miss.push(G.q);
      G.en.forEach(function(x){if(x.ok)x.flash=2;else{x.alive=false;puff(x.x,x.y)}});toast("慢了！正确的是：「"+G.q.ans+"」");setTimeout(function(){A.speak(G.q.say)},200);setTimeout(function(){G.en.forEach(function(x){x.alive=false});nextRound()},2000)}});
  if(G.phase==="play")G.en.forEach(function(e){if(e.flash>0)e.flash-=dt*.2});
  if(G.boss&&G.phase==="boss"){G.boss.y+=(baseY()-120)/28*dt;G.boss.x=W/2+Math.sin(G.t*1.3)*W*.18;if(G.boss.y>=baseY()-60){explode(G.boss.x,G.boss.y,true);hurt(2);G.boss=null;G.phase="play";toast("Boss 冲过防线 −2");setTimeout(nextRound,1500)}}
  G.shots=G.shots.filter(function(s){var dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),v=(s.big?1100:950)*dt;if(s.e&&s.e.alive){s.tx=s.e.x;s.ty=s.e.y}
    if(d<=v){if(s.e)resolve(s.e);return false}s.x+=dx/d*v;s.y+=dy/d*v;return true});
  G.parts=G.parts.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;p.life-=dt*1.4;return p.life>0});
  var tx=G.px;G.dx=(G.dx||W/2)+(tx-(G.dx||W/2))*Math.min(1,dt*8)}
function drawTank(x,y,s,body,turretAng,enemy){cx.save();cx.translate(x,y);cx.scale(s,s);
  cx.fillStyle="#2a2f36";rr(-26,6,52,12,6);cx.fill();cx.fillStyle="#4a515b";for(var i=-20;i<=20;i+=10){cx.beginPath();cx.arc(i,12,3.5,0,7);cx.fill()}
  cx.fillStyle=body;rr(-22,-8,44,16,5);cx.fill();cx.beginPath();cx.arc(0,-6,11,0,7);cx.fill();
  cx.save();cx.rotate(turretAng);cx.fillStyle=enemy?"#8a2f2a":"#b8893f";rr(0,-3,26,6,2);cx.fill();cx.restore();cx.restore()}
function draw(){var sx=G.shake>0?(Math.random()-.5)*10:0;cx.save();cx.translate(sx,0);
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0e1116");g.addColorStop(1,"#1b2129");cx.fillStyle=g;cx.fillRect(-20,0,W+40,H);
  cx.fillStyle="#9aa0a8";G.stars.forEach(function(s){cx.globalAlpha=.5;cx.fillRect(s.x,s.y,s.s,s.s)});cx.globalAlpha=1;
  cx.strokeStyle="rgba(224,122,106,.55)";cx.setLineDash([8,8]);cx.beginPath();cx.moveTo(0,baseY());cx.lineTo(W,baseY());cx.stroke();cx.setLineDash([]);
  cx.font="600 "+(W<520?15:17)+"px Georgia, 'Times New Roman', serif";cx.textAlign="center";cx.textBaseline="middle";
  G.en.forEach(function(e){if(!e.alive)return;drawTank(e.x,e.y,1,"#6b2b26",Math.PI/2,true);var tw=Math.min(W/lanesN()-10,cx.measureText(e.text).width+18);
    cx.fillStyle=e.flash>0&&Math.floor(G.t*6)%2===0?"rgba(127,191,127,.95)":"rgba(26,31,38,.92)";rr(e.x-tw/2,e.y-44,tw,28,8);cx.fill();cx.strokeStyle=e.flash>0?"#7fbf7f":"#d9a861";cx.lineWidth=1.5;cx.stroke();
    cx.fillStyle="#e9e4d8";fitText(e.text,e.x,e.y-30,tw-10)});
  if(G.boss){var b=G.boss;drawTank(b.x,b.y,2.4,"#7a1f1a",Math.PI/2,true);cx.fillStyle="#e07a6a";cx.font="700 16px sans-serif";cx.fillText("BOSS",b.x,b.y-48)}
  G.shots.forEach(function(s){cx.fillStyle=s.big?"#ffcf5c":"#ffe08a";cx.beginPath();cx.arc(s.x,s.y,s.big?9:5,0,7);cx.fill();cx.fillStyle="rgba(255,207,92,.3)";cx.beginPath();cx.arc(s.x,s.y+10,s.big?6:3,0,7);cx.fill()});
  G.parts.forEach(function(p){cx.globalAlpha=Math.max(0,p.life);cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,3,0,7);cx.fill()});cx.globalAlpha=1;
  var px=G.dx||W/2,tgt=null;G.en.forEach(function(e){if(e.alive&&(!tgt||Math.abs(e.x-px)<Math.abs(tgt.x-px)))tgt=e});
  var ang=tgt?Math.atan2(tgt.y-(baseY()+20),tgt.x-px):-Math.PI/2;if(G.boss)ang=Math.atan2(G.boss.y-(baseY()+20),G.boss.x-px);
  drawTank(px,baseY()+28,1.3,"#d9a861",ang,false);
  cx.textAlign="left";cx.font="600 16px sans-serif";cx.fillStyle="#e07a6a";cx.fillText("❤".repeat(Math.max(0,G.hp))+"♡".repeat(Math.max(0,5-G.hp)),10,18);
  cx.fillStyle="#d9a861";cx.fillText("第 "+G.lv+" 关  "+G.score+" 分",10,40);cx.textAlign="right";cx.fillStyle="#9aa0a8";cx.fillText("最高 "+Math.max(G.best,G.score),W-10,18);if(G.combo>=2){cx.fillStyle="#ffcf5c";cx.fillText("连击 ×"+G.combo,W-10,40)}
  if(G.toastT>0&&G.toast){cx.globalAlpha=Math.min(1,G.toastT*2);cx.textAlign="center";cx.font="700 "+(W<520?18:22)+"px sans-serif";cx.fillStyle="#ffcf5c";cx.fillText(G.toast,W/2,H*.42);cx.globalAlpha=1}
  cx.restore()}
function fitText(t,x,y,max){var f=W<520?15:17;while(f>10&&cx.measureText(t).width>max){f--;cx.font="600 "+f+"px Georgia, serif"}cx.fillText(t,x,y)}

/* ---------- 操作：点词开炮，键盘 1–4 ---------- */
function hit(px,py){if(G.phase!=="play")return;var best=null,bd=1e9;G.en.forEach(function(e){if(!e.alive)return;var d=Math.hypot(e.x-px,(e.y-25)-py);if(Math.abs(e.x-px)<W/lanesN()/2&&py<e.y+30&&d<bd){bd=d;best=e}});if(best)fire(best)}
function onPtr(ev){if(!running)return;var r=cv.getBoundingClientRect();hit(ev.clientX-r.left,ev.clientY-r.top);ev.preventDefault()}
function onKey(ev){if(!running||!root||!document.body.contains(root))return;var k=ev.key;
  if(/^[1-4]$/.test(k)){var al=G.en.filter(function(e){return e.alive}).sort(function(a,b){return a.x-b.x}),e=al[+k-1];if(e){fire(e);ev.preventDefault()}}
  else if(k==="r"||k==="R"){if(G.q)A.speak(G.q.ans)}}
function onVis(){if(document.hidden&&running){running=false;cancelAnimationFrame(raf);overlay('<div class="gt">暂停</div><div class="grow" style="justify-content:center"><button class="gbtn gpri gstart" id="gres">继续</button></div>');
  root.querySelector("#gres").onclick=function(){root.querySelector("#gover").style.display="none";running=true;last=performance.now();raf=requestAnimationFrame(loop)}}}

/* ---------- 挂载 ---------- */
window.TankGame={_g:function(){return G},
  mount:function(el,api){A=api;D=api.D;root=el;
    el.innerHTML='<div class="gwrap"><div id="gprompt" class="gprompt"></div><canvas id="gcv"></canvas><div id="gover" class="gover"></div></div>';
    cv=el.querySelector("#gcv");cx=cv.getContext("2d");size();
    cv.addEventListener("pointerdown",onPtr);window.addEventListener("resize",size);document.addEventListener("keydown",onKey);document.addEventListener("visibilitychange",onVis);
    overlay('<div class="gt">🎮 坦克英语</div><div class="gl">敌方坦克扛着单词压过来，<b>点对的那个</b>就开炮。</div><div class="gl">答对连击加分，连对 3 次加一格护盾；答错或被冲过防线掉血。</div><div class="gl">每 6 题来一个 Boss：<b>大声说出整句</b>才能打掉它。</div><div class="gl">最高纪录：'+(A.S.gbest||0)+'</div><div class="grow" style="justify-content:center;margin-top:10px"><button class="gbtn gpri gstart" data-g="go">开始</button></div><div class="gl" style="font-size:13px">电脑：数字键 1–4 开炮，R 再听一遍</div>');
    G={en:[],shots:[],parts:[],stars:[],lv:1,score:0,hp:5,combo:0,best:A.S.gbest||0,t:0,phase:"idle"};draw()},
  stop:function(){if(!root)return;running=false;if(raf)cancelAnimationFrame(raf);if(cv)cv.removeEventListener("pointerdown",onPtr);window.removeEventListener("resize",size);document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onVis);root=null}
};
})();
