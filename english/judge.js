// 英语道场 · 发音裁判（Azure Pronunciation Assessment，免费档 F0）
// 没填密钥时什么都不做，道场照旧只认词。密钥只存在这台电脑的浏览器里，不进代码库。
(function(){
"use strict";
var KEY="dojo.az";
function rd(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
var C=rd();
function save(){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}}
var LEVELS={easy:{pass:75,floor:50,name:"宽松"},std:{pass:80,floor:60,name:"标准"},hard:{pass:85,floor:70,name:"严格"}};
var VOICES=[["en-US-AndrewNeural","Andrew（温和、稳）"],["en-US-DavisNeural","Davis（低沉）"],["en-US-GuyNeural","Guy（播音腔）"],["en-US-BrianNeural","Brian（轻松）"],["en-US-ChristopherNeural","Christopher（沉稳）"]];
var REGIONS=[["eastus","East US（推荐）"],["westus2","West US 2"],["canadacentral","Canada Central"],["centralus","Central US"],["westeurope","West Europe"],["southeastasia","Southeast Asia"]];
function on(){return !!(C.key&&C.region&&!C.off)}
function lvl(){return LEVELS[C.lvl]||LEVELS.std}

/* ---------- SDK：用到才加载 ---------- */
var sdkP=null;
function sdk(){if(window.SpeechSDK)return Promise.resolve(window.SpeechSDK);if(sdkP)return sdkP;
 sdkP=new Promise(function(res,rej){var s=document.createElement("script");s.src="speech-sdk.min.js?v=1.53.0";s.onload=function(){window.SpeechSDK?res(window.SpeechSDK):rej(new Error("sdk"))};s.onerror=function(){sdkP=null;rej(new Error("sdk"))};document.head.appendChild(s)});return sdkP}
function cfg(X){var c=X.SpeechConfig.fromSubscription(C.key,C.region);c.speechRecognitionLanguage="en-US";return c}
function errKind(t){t=String(t||"");if(/401|403|1006|auth|subscription|key/i.test(t))return"auth";if(/429|quota|throttl|Too many/i.test(t))return"quota";return"network"}

/* ---------- 麦克风：一局开一次 ---------- */
var MS=null,AC=null;
async function micStream(){if(MS&&MS.getAudioTracks().some(function(t){return t.readyState==="live"}))return MS;var base={echoCancellation:!C.noaec,noiseSuppression:false,autoGainControl:false,channelCount:1};
 if(C.mic){try{MS=await navigator.mediaDevices.getUserMedia({audio:Object.assign({deviceId:{exact:C.mic}},base)});return MS}catch(e){}}
 MS=await navigator.mediaDevices.getUserMedia({audio:base});return MS}
async function mics(){try{return(await navigator.mediaDevices.enumerateDevices()).filter(function(d){return d.kind==="audioinput"&&d.deviceId!=="default"&&d.deviceId!=="communications"}).map(function(d){return[d.deviceId,d.label||"麦克风"]})}catch(e){return[]}}
function closeMic(){if(MS){MS.getTracks().forEach(function(t){t.stop()});MS=null}}
function ctx(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
async function running(){var a=ctx();if(!a)return false;if(a.state!=="running"){try{await Promise.race([a.resume(),new Promise(function(r){setTimeout(r,400)})])}catch(e){}}return a.state==="running"}

/* ---------- 音高曲线 ---------- */
function pitchTrack(x,sr){/* 返回每 10ms 一个值：半音（相对本人中位数），无声为 null */
 var f=Math.max(1,Math.floor(sr/16000)),n=Math.floor(x.length/f),y=new Float32Array(n),i,j;for(i=0;i<n;i++){var s=0;for(j=0;j<f;j++)s+=x[i*f+j];y[i]=s/f}
 var r=sr/f,W=Math.round(r*.03),H=Math.round(r*.01),lo=Math.floor(r/350),hi=Math.ceil(r/75),out=[];
 for(var p=0;p+W+hi<n;p+=H){var e=0;for(i=0;i<W;i++)e+=y[p+i]*y[p+i];var rms=Math.sqrt(e/W);if(rms<.008){out.push(null);continue}
  var best=0,bl=0;for(var l=lo;l<=hi;l++){var c=0,e2=0;for(i=0;i<W;i++){c+=y[p+i]*y[p+i+l];e2+=y[p+i+l]*y[p+i+l]}var v=c/Math.sqrt(e*e2+1e-12);if(v>best){best=v;bl=l}}
  out.push(best>.55?r/bl:null)}
 var v=out.filter(function(z){return z}).sort(function(a,b){return a-b});if(v.length<5)return null;var med=v[v.length>>1];
 var st=out.map(function(z){return z?12*Math.log(z/med)/Math.LN2:null});
 /* 去掉首尾的空白，三点中值平滑，去掉跳八度的离群点 */
 var a=0,b=st.length-1;while(a<b&&st[a]==null)a++;while(b>a&&st[b]==null)b--;st=st.slice(a,b+1);
 return st.map(function(z,k){if(z==null)return null;var w=[st[k-1],z,st[k+1]].filter(function(q){return q!=null}).sort(function(p,q){return p-q});var m=w[w.length>>1];return Math.abs(m)>9?null:m})}
function plot(cv,model,mine){if(!cv||!cv.getContext)return;var d=window.devicePixelRatio||1,W=cv.clientWidth||600,Hh=cv.clientHeight||90;cv.width=W*d;cv.height=Hh*d;var g=cv.getContext("2d");g.scale(d,d);g.clearRect(0,0,W,Hh);
 g.strokeStyle="#2a313b";g.lineWidth=1;g.beginPath();g.moveTo(0,Hh/2);g.lineTo(W,Hh/2);g.stroke();
 function line(s,col,wd){if(!s||!s.length)return;g.strokeStyle=col;g.lineWidth=wd;g.lineJoin=g.lineCap="round";g.beginPath();var up=false;s.forEach(function(z,k){var x=k/(s.length-1||1)*(W-8)+4;if(z==null){up=false;return}var yy=Hh/2-z/8*(Hh/2-6);if(!up){g.moveTo(x,yy);up=true}else g.lineTo(x,yy)});g.stroke()}
 line(model,"rgba(217,168,97,.9)",3);line(mine,"#8fd08f",2.5)}

/* ---------- 示范：Azure 神经音色 ---------- */
var cache={},cur=null;
function ssml(t,rate,vo){var pct=Math.round((rate-1)*100);var e=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");return'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><voice name="'+(vo||C.voice||VOICES[0][0])+'"><prosody rate="'+(pct>=0?"+":"")+pct+'%">'+e+"</prosody></voice></speak>"}
async function tts(t,rate,vo){var k=(vo||C.voice||"")+"|"+rate+"|"+t;if(cache[k])return cache[k];var X=await sdk(),c=cfg(X);c.speechSynthesisOutputFormat=X.SpeechSynthesisOutputFormat.Riff24Khz16BitMonoPcm;
 var sy=new X.SpeechSynthesizer(c,null);var data=await new Promise(function(res,rej){sy.speakSsmlAsync(ssml(t,rate,vo),function(r){sy.close();if(r.reason===X.ResultReason.SynthesizingAudioCompleted)res(r.audioData);else rej(new Error(r.errorDetails||"tts"))},function(e){sy.close();rej(new Error(e))})});
 var a=ctx(),buf=await a.decodeAudioData(data.slice(0));var item={buf:buf,pitch:null};cache[k]=item;return item}
var lastModel=null;
async function say(t,rate,vo){/* 成功返回 true；失败返回 false，由道场改用浏览器自带朗读 */
 if(!await running())return false;
 try{var it=await tts(t,rate,vo)}catch(e){return false}
 if(!it.pitch)it.pitch=pitchTrack(it.buf.getChannelData(0),it.buf.sampleRate)||[];lastModel=it.pitch;
 var a=ctx();return new Promise(function(res){var s=a.createBufferSource();s.buffer=it.buf;s.connect(a.destination);cur={s:s,res:res};s.onended=function(){cur=null;res(true)};s.start()})}
function hush(){quiet();if(cur){try{cur.s.onended=null;cur.s.stop()}catch(e){}var r=cur.res;cur=null;r(true)}}

/* ---------- 打分 ---------- */
var LIVE=null;
function wnorm(w){return String(w).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']/g,"")}
async function record(o){/* 本机录下一句：说完停顿约 1 秒（o.tail 可调）自动停 */
 var ms;try{ms=await micStream()}catch(e){return{err:"denied"}}
 if(!await running())return{err:"gesture"};
 var a=ctx(),src=a.createMediaStreamSource(ms),proc=a.createScriptProcessor(2048,1,1),mute=a.createGain(),chunks=[],frames=0;mute.gain.value=0;
 var sr=a.sampleRate,hop=2048/sr,floor=null,fl=[],talking=false,heard=0,quiet=0,elapsed=0,peakAll=0,tail=o.tail||1;
 var rec=await new Promise(function(res){var done=false;function fin(v){if(done)return;done=true;LIVE=null;res(v)}
  LIVE={stop:function(){fin(talking?{ok:1}:{stopped:1})}};
  proc.onaudioprocess=function(e){if(done)return;var d=e.inputBuffer.getChannelData(0),q=0,k;frames++;elapsed+=hop;
   for(k=0;k<d.length;k++)q+=d[k]*d[k];var rms=Math.sqrt(q/d.length);chunks.push(new Float32Array(d));
   if(elapsed<.35){fl.push(rms);return}if(floor==null){fl.sort(function(x,y){return x-y});floor=fl[Math.floor(fl.length*.3)]||0}
   if(!talking&&rms<floor)floor=rms;var th=Math.max(floor*2.5,.003),lv=floor?Math.min(1,rms/(th*4)):0;if(o.level)o.level(lv*.08);
   if(rms>th){heard+=hop;quiet=0;if(heard>.25)talking=true;if(rms>peakAll)peakAll=rms}else if(talking){quiet+=hop;if(quiet>tail)fin({ok:1})}
   if(!talking&&elapsed>10)fin({silent:1});if(elapsed>(o.max||15000)/1000)fin(talking?{ok:1}:{silent:1})};
  src.connect(proc);proc.connect(mute);mute.connect(a.destination);
  setTimeout(function(){if(!frames)fin({nosound:1})},2500)});
 try{proc.disconnect();src.disconnect();mute.disconnect()}catch(e){}
 if(rec.nosound)return{err:"nosound"};if(rec.stopped)return{stopped:1};if(rec.silent)return{empty:1};
 if(o.level)o.level(0);
 var n=0;chunks.forEach(function(c){n+=c.length});var all=new Float32Array(n),p=0;chunks.forEach(function(c){all.set(c,p);p+=c.length});
 var pk=0,k;for(k=0;k<n;k++){var ab=all[k]<0?-all[k]:all[k];if(ab>pk)pk=ab}var g=pk>0?Math.min(30,.7/pk):1;
 var ratio=sr/16000,m=Math.floor(n/ratio),pcm=new Int16Array(m),f16=new Float32Array(m);for(k=0;k<m;k++){var s0=Math.floor(k*ratio),s1=Math.min(n,Math.floor((k+1)*ratio)),acc=0;for(var z=s0;z<s1;z++)acc+=all[z];var v=acc/Math.max(1,s1-s0)*g;v=v>1?1:v<-1?-1:v;pcm[k]=v<0?v*32768:v*32767;f16[k]=v}
 return{pcm:pcm,f16:f16,all:all,sr:sr,peak:peakAll}}
async function assess(ref,o){/* 录下这一句，整段放大后一次交给 Azure 打分 */
 var X;try{X=await sdk()}catch(e){return{err:"sdk"}}
 var mp=o.noModel?null:model(ref,o.words||ref.split(/\s+/),o.mrate||.88).catch(function(){return null});
 var R=await record(o);if(R.err)return{err:R.err};if(R.nosound)return{err:"nosound"};if(R.stopped)return{stopped:1};if(R.empty)return{empty:1};
 var raw=await recog(X,R.pcm,ref);
 if(raw.err)return{err:raw.err};if(!raw.json)return{empty:1};
 var r=parse(JSON.parse(raw.json),o.words||ref.split(/\s+/));r.mine=pitchTrack(R.all,R.sr);r.model=lastModel;r.peak=R.peak;
 r.audio=R.f16;r.F=feats(R.f16,16000);r.ref=ref;
 if(mp)r.M=await Promise.race([mp,new Promise(function(z){setTimeout(function(){z(null)},6000)})]);
 return r}
/* 自由说：录下来，只转成文字（今日一问用） */
async function transcribe(o){var X;try{X=await sdk()}catch(e){return{err:"sdk"}}
 var R=await record(Object.assign({tail:1.8,max:40000},o));if(R.err)return{err:R.err};if(R.nosound)return{err:"nosound"};if(R.stopped)return{stopped:1};if(R.empty)return{empty:1};
 var raw=await recog(X,R.pcm,null);if(raw.err)return{err:raw.err};if(!raw.json)return{empty:1};var j=JSON.parse(raw.json);return{text:j.DisplayText||((j.NBest||[])[0]||{}).Display||""}}
/* 送一段 16k 录音给 Azure 打分，学生和示范共用 */
function recog(X,pcm,ref){var push=X.AudioInputStream.createPushStream(X.AudioStreamFormat.getWaveFormatPCM(16000,16,1));push.write(pcm.buffer);push.write(new Int16Array(16000).buffer);push.close();
 var sr2=new X.SpeechRecognizer(cfg(X),X.AudioConfig.fromStreamInput(push));
 if(ref){var pa=new X.PronunciationAssessmentConfig(ref,X.PronunciationAssessmentGradingSystem.HundredMark,X.PronunciationAssessmentGranularity.Phoneme,true);
 pa.phonemeAlphabet="IPA";pa.nbestPhonemeCount=5;pa.enableProsodyAssessment=true;pa.applyTo(sr2)}
 return new Promise(function(res){var done=false,to=setTimeout(function(){fin({err:"network"})},15000);function fin(v){if(done)return;done=true;clearTimeout(to);try{sr2.close()}catch(e){}res(v)}
  sr2.canceled=function(s,e){if(e.reason===X.CancellationReason.Error)fin({err:errKind(e.errorDetails||e.errorCode)})};
  sr2.recognizeOnceAsync(function(r){if(r.reason===X.ResultReason.RecognizedSpeech)fin({json:r.properties.getProperty(X.PropertyId.SpeechServiceResponse_JsonResult)});else if(r.reason===X.ResultReason.Canceled){var d=X.CancellationDetails.fromResult(r);fin(d.reason===X.CancellationReason.Error?{err:errKind(d.errorDetails)}:{empty:1})}else fin({empty:1})},function(e){fin({err:errKind(e)})})})}
function stop(){if(LIVE)LIVE.stop()}

function parse(j,words){var nb=(j.NBest||[])[0]||{},pa=nb.PronunciationAssessment||{},W=(nb.Words||[]).filter(function(w){return(w.PronunciationAssessment||{}).ErrorType!=="Insertion"});
 var out=words.map(function(w){return{w:w,acc:0,err:"Omission",ph:[],brk:null,mono:false}}),k=0;
 /* 按词对齐：同形词优先，不行就按位置 */
 words.forEach(function(w,i){var t=wnorm(w),hit=-1;for(var q=k;q<Math.min(W.length,k+3);q++)if(wnorm(W[q].Word)===t){hit=q;break}if(hit<0&&k<W.length&&words.length-i<=W.length-k)hit=k;if(hit<0)return;k=hit+1;
  var x=W[hit],a=x.PronunciationAssessment||{},fb=(a.Feedback||{}).Prosody||{},br=(fb.Break||{}).ErrorTypes||[],it=(fb.Intonation||{}).ErrorTypes||[];
  out[i]={w:w,acc:a.AccuracyScore==null?0:a.AccuracyScore,err:a.ErrorType||"None",brk:br.filter(function(b){return b!=="None"})[0]||null,mono:it.indexOf("Monotone")>=0,
   off:x.Offset==null?null:x.Offset/1e7,dur:x.Duration==null?null:x.Duration/1e7,
   syl:(x.Syllables||[]).map(function(y){return{s:y.Syllable,g:y.Grapheme||"",acc:(y.PronunciationAssessment||{}).AccuracyScore,off:y.Offset/1e7,dur:y.Duration/1e7}}),
   ph:(x.Phonemes||[]).map(function(ph){var pp=ph.PronunciationAssessment||{},nb2=(pp.NBestPhonemes||[])[0];return{p:ph.Phoneme,acc:pp.AccuracyScore==null?0:pp.AccuracyScore,heard:nb2&&nb2.Phoneme!==ph.Phoneme&&nb2.Score>=50?nb2.Phoneme:null}})}});
 var phs=[];out.forEach(function(w){w.ph.forEach(function(p){phs.push(p)})});
 return{acc:Math.round(pa.AccuracyScore||0),pron:Math.round(pa.PronScore||0),flu:Math.round(pa.FluencyScore||0),comp:Math.round(pa.CompletenessScore||0),pros:pa.ProsodyScore==null?null:Math.round(pa.ProsodyScore),
  words:out,minPh:phs.length?Math.min.apply(null,phs.map(function(p){return p.acc})):0}}

/* 判对错：整句分数够，没有一个音低于底线，没有漏词，关键词都读好 */
function verdict(r,keys){var L=lvl(),hit=r.words.map(function(w){return w.err!=="Omission"&&w.acc>=L.floor&&w.ph.every(function(p){return p.acc>=L.floor})});
 var keyOk=r.words.every(function(w,i){return!keys[i]||hit[i]});return{pass:r.acc>=L.pass&&r.minPh>=L.floor&&hit.every(Boolean)&&keyOk,hit:hit}}
function worst(r){var b=null;r.words.forEach(function(w,i){if(w.err==="Omission"){if(!b||b.acc>-1)b={i:i,w:w.w,acc:-1,omit:true};return}w.ph.forEach(function(p){if(!b||p.acc<b.acc)b={i:i,w:w.w,acc:p.acc,p:p.p,heard:p.heard}})});return b}

/* ---------- 中文母语者常见错音的口型提示 ---------- */
var TIP={"θ":"舌尖轻放在上下齿之间往外送气，别发成 s 或 f。","ð":"舌尖放在齿间，同时声带振动，别发成 d 或 z。","v":"上齿轻咬下唇，声带振动，别发成 w。","w":"双唇先收圆再张开，嘴唇不碰牙，别发成 v。",
"ɹ":"舌尖往后卷、不碰上颚，嘴唇微圆，别发成 l。","r":"舌尖往后卷、不碰上颚，嘴唇微圆，别发成 l。","l":"舌尖顶住上齿龈；词尾的 l 舌尖也要顶上去，别吞掉。","n":"舌尖顶住上齿龈收住，别发成 ng。","ŋ":"舌根抬起抵住软腭，从鼻子出声，尾巴别加「个」。",
"ɪ":"短而松，嘴角别往两边拉，别发成长 i。","i":"长音，嘴角向两边拉开，拉长一拍。","iː":"长音，嘴角向两边拉开，拉长一拍。","æ":"嘴张大、下巴往下，介于「哎」和「啊」之间。","ɛ":"嘴半张，比 æ 小，短促。","ʌ":"短促放松，嘴半张，像轻读的「啊」。",
"ɑ":"嘴张大，舌头放低往后，拉长。","ɔ":"嘴唇略圆、口张开，拉长。","ʊ":"短而松，嘴唇微圆，别拉长成 u。","u":"嘴唇收圆往前撅，拉长一拍。","uː":"嘴唇收圆往前撅，拉长一拍。","ə":"轻而短，嘴放松，一带而过。",
"ɝ":"舌尖卷起不碰上颚，像带卷舌的「饿」。","ɚ":"舌尖卷起不碰上颚，轻读一带而过。","eɪ":"从 e 滑到 ɪ，要滑完整，别只发「诶」。","aɪ":"从「啊」滑到 ɪ，滑完整。","oʊ":"从 o 滑到 ʊ，嘴唇逐渐收圆，别只发「欧」。","aʊ":"从「啊」滑到 ʊ，嘴唇收圆。","ɔɪ":"从 ɔ 滑到 ɪ，滑完整。",
"z":"s 的口型加声带振动；词尾的 s 常读 z。","s":"舌尖靠近上齿龈送气，清脆，别发成 sh。","ʒ":"像 ʃ 加声带振动，嘴唇微撅。","ʃ":"嘴唇微撅、舌面抬起，比中文「希」更圆。","tʃ":"嘴唇微撅，舌尖先堵住再猛地放开。","dʒ":"嘴唇微撅，舌尖先堵住再放开，声带振动。",
"f":"上齿轻碰下唇送气，别发成 h。","h":"只是轻轻呼气，别带中文「喝」的摩擦。","t":"词尾 t 要做出口型轻轻收住，别吞掉，也别加「呃」。","d":"词尾 d 要轻轻收住、声带振动，别吞掉。","k":"词尾 k 舌根顶住收住，别吞掉。","g":"词尾 g 舌根顶住、声带振动，别吞掉。","p":"双唇闭紧再放开，词尾也要闭上。","b":"双唇闭紧再放开，声带振动。","m":"双唇闭上，从鼻子出声，词尾别张嘴。"};
var TIP0={t:"舌尖顶住上齿龈，有力地弹开送气，别发成中文的「特」。",d:"舌尖顶住上齿龈再弹开，声带振动。",k:"舌根抵住软腭，弹开送气。",g:"舌根抵住软腭弹开，声带振动。",p:"双唇闭紧，猛地放开送气。"};
function tip(p,last){if(!last&&TIP0[p])return TIP0[p];return TIP[p]||TIP[String(p).replace(/ː/,"")]||"跟着示范慢一点，把这个音拉清楚。"}
function tipIn(w,p){var ph=w&&w.ph||[];return tip(p.p||p,ph.length&&ph[ph.length-1]===p)}
function cw(w){return String(w).replace(/^[^A-Za-z']+|[^A-Za-z']+$/g,"")}
function explain(r){var b=worst(r),L=lvl(),t="";
 if(b){if(b.omit)t="「"+cw(b.w)+"」没读到，别漏词。";else if(b.acc<L.floor||r.acc<L.pass)t="「"+cw(b.w)+"」里的 /"+b.p+"/ "+Math.round(b.acc)+" 分"+(b.heard?"，听着像 /"+b.heard+"/":"")+"。"+tip(b.p)}
 var mono=r.words.some(function(w){return w.mono}),br=r.words.filter(function(w){return w.brk})[0];
 if(br)t+=br.brk==="UnexpectedBreak"?" 「"+cw(br.w)+"」前面别停。":" 「"+cw(br.w)+"」后面停一下。";else if(mono)t+=" 语调偏平，重读词和句尾要有起伏。";
 return{text:t.trim(),worst:b}}
function scores(r){return"发音 "+r.acc+(r.pros!=null?" · 语调 "+r.pros:"")+" · 流利 "+r.flu}


/* ---------- 纠正层：逐词、逐音节，和示范比 ---------- */
/* 每 10ms 一帧：响度 db，音高 st（半音，相对本人中位数，无声为 null） */
function feats(x,sr){var H=Math.round(sr*.01),W=Math.round(sr*.03),lo=Math.floor(sr/400),hi=Math.ceil(sr/70),db=[],hz=[],R=[],p,i,l,cs=new Float32Array(hi+1);
 for(p=0;p+W+hi<x.length;p+=H){var e0=0;for(i=0;i<W;i++)e0+=x[p+i]*x[p+i];R.push(Math.sqrt(e0/W))}
 var rs=R.slice().sort(function(a,b){return a-b}),thr=Math.max(.004,.08*(rs[Math.floor(rs.length*.95)]||0)),f=0;
 for(p=0;p+W+hi<x.length;p+=H,f++){var e=0;for(i=0;i<W;i++)e+=x[p+i]*x[p+i];var rms=R[f];db.push(20*Math.log(rms+1e-5)/Math.LN10);
  if(rms<thr){hz.push(null);continue}var best=0;
  for(l=lo;l<=hi;l++){var c=0,e2=0;for(i=0;i<W;i++){c+=x[p+i]*x[p+i+l];e2+=x[p+i+l]*x[p+i+l]}cs[l]=c/Math.sqrt(e*e2+1e-12);if(cs[l]>best)best=cs[l]}
  var bl=0;if(best>.5)for(l=lo+1;l<hi;l++)if(cs[l]>=.88*best&&cs[l]>=cs[l-1]&&cs[l]>=cs[l+1]){bl=l;break}hz.push(bl?sr/bl:null)}
 var v=hz.filter(Boolean).sort(function(a,b){return a-b}),med=v.length?v[v.length>>1]:120;
 var st=hz.map(function(z){return z?12*Math.log(z/med)/Math.LN2:null});
 st=st.map(function(z,k){if(z==null)return null;var w=[st[k-1],z,st[k+1]].filter(function(q){return q!=null}).sort(function(a,b){return a-b});var m=w[w.length>>1];return Math.abs(m)>10?null:m});
 return{db:db,st:st}}
function frames(F,off,dur){var a=Math.max(0,Math.round((off-.015)/.01)),b=Math.min(F.db.length,Math.round((off+dur-.015)/.01)+1);return[a,Math.max(a+1,b)]}
function pct(arr,q){var v=arr.filter(function(z){return z!=null}).sort(function(a,b){return a-b});return v.length?v[Math.min(v.length-1,Math.floor(v.length*q))]:null}
/* 一个音节有多「重」：响度 + 音高 + 长度 */
function weight(F,y){var r=frames(F,y.off,y.dur),d=F.db.slice(r[0],r[1]),s=F.st.slice(r[0],r[1]),L=pct(d,.8),vr=s.filter(function(z){return z!=null}).length/Math.max(1,s.length),P=vr>=.4?pct(s,.5):null;return(L==null?-60:L)+.5*(P==null?-3:P)+10*y.dur}
/* 该重读哪个音节：查发音词典（不准的声学判断不用来定标准） */
function dictStress(w){var t=wnorm(w.w),e=window.STRESS&&window.STRESS[t.replace(/^'+|'+$/g,"")];if(!e||!w.syl||w.syl.length!==e[0])return null;return e[1]}
function stressOf(F,w){if(!F||!w||!w.syl||w.syl.length<2)return null;var sc=w.syl.map(function(y){return weight(F,y)}),i=0,k;for(k=1;k<sc.length;k++)if(sc[k]>sc[i])i=k;
 var sec=sc.filter(function(_,k){return k!==i}).reduce(function(a,b){return Math.max(a,b)},-1e9);return{i:i,margin:sc[i]-sec}}
function pat(w,i){var ok=w.syl.every(function(y){return y.g});return w.syl.map(function(y,k){var t=ok?y.g:y.s;return k===i?(ok?t.toUpperCase():"ˈ"+t):t}).join("-")}
var FW={a:1,an:1,the:1,to:1,of:1,"for":1,and:1,or:1,but:1,"in":1,on:1,at:1,by:1,is:1,are:1,was:1,be:1,am:1,i:1,you:1,we:1,he:1,she:1,it:1,they:1,me:1,us:1,my:1,our:1,your:1,its:1,that:1,this:1,with:1,"do":1,so:1,as:1,if:1,can:1,will:1,just:1};
function wPeak(F,w){if(!F||w.off==null)return null;var r=frames(F,w.off,w.dur);return pct(F.st.slice(r[0],r[1]),.9)}
/* 示范的句尾听不清时，按句子本身判断：陈述句、特殊疑问句降，一般疑问句升 */
function endWant(ref){var t=String(ref||"").trim();if(/[.!]["')]*$/.test(t))return-3;if(/\?["')]*$/.test(t))return/^(do|does|did|is|are|was|were|can|could|will|would|have|has|had|should|may|mind|shall)\b/i.test(t)?3:-3;return null}
function wSlope(F,w){if(!F||w.off==null)return null;var r=frames(F,w.off,w.dur),s=F.st.slice(r[0],r[1]).filter(function(z){return z!=null});if(s.length<6)return null;var n=Math.max(2,Math.floor(s.length*.3)),a=0,b=0,k;for(k=0;k<n;k++){a+=s[k];b+=s[s.length-1-k]}return(b-a)/n}
/* 把打分结果变成具体的纠正：每个词一张卡，加最多 4 条要改的 */
function coach(r){var L=lvl(),M=r.M,items=[],det=r.words.map(function(w,i){var d={i:i,w:cw(w.w),cls:"ok",ph:w.ph,syl:w.syl,stress:null,notes:[]};
  if(w.err==="Omission"){d.cls="bad";d.omit=true;d.notes.push("这个词漏读了。");return d}
  var bad=w.ph.filter(function(p){return p.acc<L.floor}),soft=w.ph.filter(function(p){return p.acc<L.pass});
  if(bad.length)d.cls="bad";else if(soft.length||w.acc<L.pass)d.cls="warn";
  var want=dictStress(w);if(want!=null){var got=stressOf(r.F,w),s={want:want,pat:pat(w,want),ok:null};
   if(got&&got.margin>=2.5){s.ok=got.i===want;if(!s.ok){s.gotPat=pat(w,got.i);s.text="重音在「"+s.pat+"」，你读成了「"+s.gotPat+"」：把 "+(w.syl[want].g||w.syl[want].s).toUpperCase()+" 读得更响、更长、音调更高，其他音节轻一点。";if(d.cls==="ok")d.cls="warn"}}
   d.stress=s}
  return d});
 det.forEach(function(d){var w=r.words[d.i];if(d.omit){items.push({i:d.i,k:"omit",t:"「"+d.w+"」漏读了，示范里它在 "+(det[d.i-1]?"「"+det[d.i-1].w+"」后面":"句首")+"。"});return}
  var b=null;w.ph.forEach(function(p){if(p.acc<L.floor&&(!b||p.acc<b.acc))b=p});
  if(b)items.push({i:d.i,k:"ph",t:"「"+d.w+"」里的 /"+b.p+"/ "+Math.round(b.acc)+" 分"+(b.heard?"，你读得像 /"+b.heard+"/":"")+"。"+tipIn(w,b)})});
 det.forEach(function(d){if(d.stress&&d.stress.ok===false)items.push({i:d.i,k:"stress",t:"「"+d.w+"」"+d.stress.text})});
 /* 语调：重点词要突出，句尾升降要对 */
 if(M&&M.F){var mp=M.words.map(function(w,i){return FW[wnorm(r.words[i].w)]||M.words[i].err==="Omission"?null:wPeak(M.F,w)}),fi=-1;mp.forEach(function(p,i){if(p!=null&&(fi<0||p>mp[fi]))fi=i});
  if(fi>=0&&!det[fi].omit){var yp=r.words.map(function(w){return w.err==="Omission"?null:wPeak(r.F,w)}),mine=yp[fi],others=yp.filter(function(p,i){return i!==fi&&p!=null}).sort(function(a,b){return b-a}),mm=mp.filter(function(p,i){return i!==fi&&p!=null}).sort(function(a,b){return b-a});
   var lead=mine!=null&&others.length?mine-others[0]:null,mlead=mm.length?mp[fi]-mm[0]:2;
   if(lead!=null&&mlead>=2&&lead<0){var ms=det[fi].stress,syl=r.words[fi].syl&&r.words[fi].syl.length>1&&ms?(r.words[fi].syl[ms.want].g||r.words[fi].syl[ms.want].s).toUpperCase():null;
    items.push({i:fi,k:"focus",t:"这句的重点词是「"+det[fi].w+"」："+(syl?"在 "+syl+" 上":"这个词")+"把音调抬高、拉长，比别的词都突出。你读得和别的词一样平。"});if(det[fi].cls==="ok")det[fi].cls="warn"}}
  var li=-1;r.words.forEach(function(w,i){if(w.err!=="Omission"&&w.off!=null)li=i});
  if(li>=0&&M.words[li]){var ms2=wSlope(M.F,M.words[li]),ys=wSlope(r.F,r.words[li]),lw=det[li].w;if(ms2==null)ms2=endWant(r.ref);
   if(ms2!=null&&ys!=null){if(ms2<=-2&&ys>-.5){items.push({i:li,k:"end",t:"句尾「"+lw+"」要往下降，像把话说完；你读成了"+(ys>1.5?"往上扬":"平的")+"。"});if(det[li].cls==="ok")det[li].cls="warn"}
    else if(ms2>=2&&ys<.8){items.push({i:li,k:"end",t:"句尾「"+lw+"」要往上扬；你读成了"+(ys<-1.5?"往下降":"平的")+"。"});if(det[li].cls==="ok")det[li].cls="warn"}}}}
 var br=r.words.map(function(w,i){return w.brk?i:-1}).filter(function(i){return i>=0})[0];
 if(br!=null)items.push({i:br,k:"break",t:r.words[br].brk==="UnexpectedBreak"?"「"+det[br].w+"」前面别停，和前一个词连起来读。":"「"+det[br].w+"」后面停一下再往下读。"});
 det.forEach(function(d){items.forEach(function(it){if(it.i===d.i&&it.k!=="omit"&&it.k!=="ph"&&it.k!=="stress")d.notes.push(it.t)})});
 if(!items.length){var lo=null;r.words.forEach(function(w,i){if(w.err!=="Omission"&&w.acc<L.pass&&(lo==null||w.acc<r.words[lo].acc))lo=i});
  if(lo!=null){var wp=null;r.words[lo].ph.forEach(function(p){if(!wp||p.acc<wp.acc)wp=p});items.push({i:lo,k:"ph",t:"「"+det[lo].w+"」整体 "+Math.round(r.words[lo].acc)+" 分，最弱的是 /"+(wp?wp.p:"")+"/"+(wp&&wp.heard?"，你读得像 /"+wp.heard+"/":"")+"。"+(wp?tip(wp.p):"")});det[lo].cls="bad"}}
 var order={omit:0,ph:1,stress:2,focus:3,end:4,"break":5};items.sort(function(a,b){return order[a.k]-order[b.k]});
 var drill=det.filter(function(d){return d.cls==="bad"||(d.stress&&d.stress.ok===false)}).map(function(d){return d.i});
 var first=items.length?items[0].i:(det.filter(function(d){return d.cls!=="ok"})[0]||{}).i;
 return{items:items.slice(0,4),det:det,drill:drill.slice(0,3),first:first==null?null:first}}
/* 单词单练：音都过底线，重音和示范一致才算过 */
function coachWord(r,want){var L=lvl(),w=r.words[0];if(!w||w.err==="Omission")return{ok:false,text:"没听清这个词，再读一次。"};
 var b=null;w.ph.forEach(function(p){if(p.acc<L.floor&&(!b||p.acc<b.acc))b=p});
 if(b)return{ok:false,acc:w.acc,text:"/"+b.p+"/ "+Math.round(b.acc)+" 分"+(b.heard?"，你读得像 /"+b.heard+"/":"")+"。"+tipIn(w,b)};
 if(want==null)want=dictStress(w);if(want!=null&&w.syl&&w.syl.length>want&&w.syl.length>=2){var g=stressOf(r.F,w);if(g&&g.margin>=2.5&&g.i!==want)return{ok:false,acc:w.acc,text:"音都对了。重音要在「"+pat(w,want)+"」，你读成了「"+pat(w,g.i)+"」。"}}
 if(w.acc<L.pass)return{ok:false,acc:w.acc,text:"整体 "+Math.round(w.acc)+" 分，跟着示范再清楚一点。"};
 return{ok:true,acc:w.acc}}
/* 示范这一句：Azure 声音合成后自己也打一遍分，拿到每个词、每个音节的时间，存起来 */
var MC={};
async function model(text,words,rate){var k=(C.voice||"")+"|"+rate+"|"+text;if(MC[k])return MC[k];var X=await sdk(),it=await tts(text,rate),b=it.buf,n=b.length,src=b.getChannelData(0),ratio=b.sampleRate/16000,m=Math.floor(n/ratio),x=new Float32Array(m),pk=0,j;
 for(j=0;j<m;j++){var s0=Math.floor(j*ratio),s1=Math.min(n,Math.floor((j+1)*ratio)),acc=0;for(var z=s0;z<s1;z++)acc+=src[z];x[j]=acc/Math.max(1,s1-s0);var ab=x[j]<0?-x[j]:x[j];if(ab>pk)pk=ab}
 var g=pk>0?Math.min(30,.7/pk):1,pcm=new Int16Array(m);for(j=0;j<m;j++){x[j]*=g;pcm[j]=x[j]<0?x[j]*32768:x[j]*32767}
 var raw=await recog(X,pcm,text);if(!raw.json)return null;var p=parse(JSON.parse(raw.json),words);p.F=feats(x,16000);p.buf=b;MC[k]=p;return p}
/* 回放：他的录音、示范，整句或只一个词 */
var PL=null;
function stopPlay(){if(PL){var q=PL;PL=null;try{q.s.onended=null;q.s.stop()}catch(e){}q.res()}}
function playBuf(buf,t0,t1){stopPlay();return new Promise(function(res){var a=ctx();if(!a||!buf)return res();var s=a.createBufferSource();s.buffer=buf;s.connect(a.destination);PL={s:s,res:res};s.onended=function(){if(PL&&PL.s===s)PL=null;res()};
 var st=Math.max(0,t0||0);if(t1)s.start(0,st,Math.max(.05,t1-st));else s.start(0,st)})}
function mineBuf(r){if(!r._b){var a=ctx();r._b=a.createBuffer(1,r.audio.length,16000);r._b.getChannelData(0).set(r.audio)}return r._b}
function span(ws){var a=null,b=null;ws.forEach(function(w){if(w.off==null||w.err==="Omission")return;if(a==null)a=w.off;b=w.off+w.dur});return a==null?null:[a,b]}
async function play(r,who,i){if(!await running())return;var me=who==="me",ws=me?r.words:(r.M&&r.M.words);if(!ws)return;var buf=me?mineBuf(r):r.M.buf;
 if(i==null){var sp=span(ws);if(!sp)return;return playBuf(buf,sp[0]-.15,sp[1]+.25)}var w=ws[i];if(!w||w.off==null||w.err==="Omission")return;return playBuf(buf,w.off-.06,w.off+w.dur+.1)}
/* 测试用：直接拿一段 16k 声音走一遍打分和纠正 */
async function fromAudio(ref,x,o){o=o||{};var X=await sdk(),words=o.words||ref.split(/\s+/),mp=o.noModel?null:model(ref,words,o.mrate||.88),pcm=new Int16Array(x.length),k;for(k=0;k<x.length;k++){var v=Math.max(-1,Math.min(1,x[k]));pcm[k]=v<0?v*32768:v*32767}
 var raw=await recog(X,pcm,ref);if(!raw.json)return raw;var r=parse(JSON.parse(raw.json),words);r.audio=x;r.F=feats(x,16000);r.ref=ref;if(mp)r.M=await mp;return r}
function pause(ms){return new Promise(function(z){setTimeout(z,ms)})}
async function compare(r,i){PL=null;var tok={};compare.t=tok;await play(r,"me",i);if(compare.t!==tok)return;await pause(i==null?500:350);if(compare.t!==tok)return;await play(r,"model",i)}
function quiet(){compare.t={};stopPlay()}

/* ---------- 弱音统计：给以后自动调难度用 ---------- */
function track(r){var S;try{S=JSON.parse(localStorage.getItem("dojo.ph"))||{}}catch(e){S={}}r.words.forEach(function(w){w.ph.forEach(function(p){var o=S[p.p]||{n:0,s:0};o.n++;o.s+=p.acc;S[p.p]=o})});try{localStorage.setItem("dojo.ph",JSON.stringify(S))}catch(e){}}
function phStats(){var S;try{S=JSON.parse(localStorage.getItem("dojo.ph"))||{}}catch(e){S={}}var o={};Object.keys(S).forEach(function(k){if(S[k].n>=8)o[k]=Math.round(S[k].s/S[k].n)});return o}
function weak(){var S;try{S=JSON.parse(localStorage.getItem("dojo.ph"))||{}}catch(e){S={}}return Object.keys(S).filter(function(k){return S[k].n>=8}).map(function(k){return{p:k,avg:Math.round(S[k].s/S[k].n),n:S[k].n}}).sort(function(a,b){return a.avg-b.avg}).slice(0,5)}

/* ---------- 设置 ---------- */
async function test(){try{var X=await sdk();var c=cfg(X),sy=new X.SpeechSynthesizer(c,null);return await new Promise(function(res){sy.speakTextAsync("Ready.",function(r){sy.close();res(r.reason===X.ResultReason.SynthesizingAudioCompleted?"":errKind(r.errorDetails))},function(e){sy.close();res(errKind(e))})})}catch(e){return"sdk"}}
function set(k,v){C[k]=v;save()}
window.JUDGE={mics:mics,warm:function(){ctx()},on:on,cfg:function(){return C},set:set,lvl:lvl,LEVELS:LEVELS,VOICES:VOICES,REGIONS:REGIONS,say:say,hush:hush,assess:assess,stop:stop,verdict:verdict,explain:explain,scores:scores,plot:plot,track:track,weak:weak,test:test,closeMic:closeMic,tip:tip,tipIn:tipIn,transcribe:transcribe,phStats:phStats,coach:coach,coachWord:coachWord,stressOf:stressOf,play:play,compare:compare,quiet:quiet,model:model,
 _t:{dictStress:dictStress,weight:weight,fromAudio:fromAudio,feats:feats,stressOf:stressOf,coach:coach,pat:pat,pitchTrack:pitchTrack,parse:parse,verdict:verdict,explain:explain,worst:worst}};
})();
