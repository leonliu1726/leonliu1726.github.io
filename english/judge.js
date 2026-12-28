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
function ssml(t,rate){var pct=Math.round((rate-1)*100);var e=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");return'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US"><voice name="'+(C.voice||VOICES[0][0])+'"><prosody rate="'+(pct>=0?"+":"")+pct+'%">'+e+"</prosody></voice></speak>"}
async function tts(t,rate){var k=(C.voice||"")+"|"+rate+"|"+t;if(cache[k])return cache[k];var X=await sdk(),c=cfg(X);c.speechSynthesisOutputFormat=X.SpeechSynthesisOutputFormat.Riff24Khz16BitMonoPcm;
 var sy=new X.SpeechSynthesizer(c,null);var data=await new Promise(function(res,rej){sy.speakSsmlAsync(ssml(t,rate),function(r){sy.close();if(r.reason===X.ResultReason.SynthesizingAudioCompleted)res(r.audioData);else rej(new Error(r.errorDetails||"tts"))},function(e){sy.close();rej(new Error(e))})});
 var a=ctx(),buf=await a.decodeAudioData(data.slice(0));var item={buf:buf,pitch:null};cache[k]=item;return item}
var lastModel=null;
async function say(t,rate){/* 成功返回 true；失败返回 false，由道场改用浏览器自带朗读 */
 if(!await running())return false;
 try{var it=await tts(t,rate)}catch(e){return false}
 if(!it.pitch)it.pitch=pitchTrack(it.buf.getChannelData(0),it.buf.sampleRate)||[];lastModel=it.pitch;
 var a=ctx();return new Promise(function(res){var s=a.createBufferSource();s.buffer=it.buf;s.connect(a.destination);cur={s:s,res:res};s.onended=function(){cur=null;res(true)};s.start()})}
function hush(){if(cur){try{cur.s.onended=null;cur.s.stop()}catch(e){}var r=cur.res;cur=null;r(true)}}

/* ---------- 打分 ---------- */
var LIVE=null;
function wnorm(w){return String(w).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9']/g,"")}
async function assess(ref,o){/* 先在本机录下这一句（说完停顿约 1 秒自动停），整段放大后一次交给 Azure 打分 */
 var X;try{X=await sdk()}catch(e){return{err:"sdk"}}
 var ms;try{ms=await micStream()}catch(e){return{err:"denied"}}
 if(!await running())return{err:"gesture"};
 var a=ctx(),src=a.createMediaStreamSource(ms),proc=a.createScriptProcessor(2048,1,1),mute=a.createGain(),chunks=[],frames=0;mute.gain.value=0;
 var sr=a.sampleRate,hop=2048/sr,floor=null,fl=[],talking=false,heard=0,quiet=0,elapsed=0,peakAll=0;
 var rec=await new Promise(function(res){var done=false;function fin(v){if(done)return;done=true;LIVE=null;res(v)}
  LIVE={stop:function(){fin(talking?{ok:1}:{stopped:1})}};
  proc.onaudioprocess=function(e){if(done)return;var d=e.inputBuffer.getChannelData(0),q=0,k;frames++;elapsed+=hop;
   for(k=0;k<d.length;k++)q+=d[k]*d[k];var rms=Math.sqrt(q/d.length);chunks.push(new Float32Array(d));
   if(elapsed<.35){fl.push(rms);return}if(floor==null){fl.sort(function(x,y){return x-y});floor=fl[Math.floor(fl.length*.3)]||0}
   if(!talking&&rms<floor)floor=rms;var th=Math.max(floor*2.5,.003),lv=floor?Math.min(1,rms/(th*4)):0;if(o.level)o.level(lv*.08);
   if(rms>th){heard+=hop;quiet=0;if(heard>.25)talking=true;if(rms>peakAll)peakAll=rms}else if(talking){quiet+=hop;if(quiet>1)fin({ok:1})}
   if(!talking&&elapsed>10)fin({silent:1});if(elapsed>(o.max||15000)/1000)fin(talking?{ok:1}:{silent:1})};
  src.connect(proc);proc.connect(mute);mute.connect(a.destination);
  setTimeout(function(){if(!frames)fin({nosound:1})},2500)});
 try{proc.disconnect();src.disconnect();mute.disconnect()}catch(e){}
 if(rec.nosound)return{err:"nosound"};if(rec.stopped)return{stopped:1};if(rec.silent)return{empty:1};
 /* 拼起来，整段放大到峰值 0.7 左右，降到 16k 送去打分 */
 var n=0;chunks.forEach(function(c){n+=c.length});var all=new Float32Array(n),p=0;chunks.forEach(function(c){all.set(c,p);p+=c.length});
 var pk=0,k;for(k=0;k<n;k++){var ab=all[k]<0?-all[k]:all[k];if(ab>pk)pk=ab}var g=pk>0?Math.min(30,.7/pk):1;
 var ratio=sr/16000,m=Math.floor(n/ratio),pcm=new Int16Array(m);for(k=0;k<m;k++){var s0=Math.floor(k*ratio),s1=Math.min(n,Math.floor((k+1)*ratio)),acc=0;for(var z=s0;z<s1;z++)acc+=all[z];var v=acc/Math.max(1,s1-s0)*g;v=v>1?1:v<-1?-1:v;pcm[k]=v<0?v*32768:v*32767}
 var push=X.AudioInputStream.createPushStream(X.AudioStreamFormat.getWaveFormatPCM(16000,16,1));push.write(pcm.buffer);push.write(new Int16Array(16000).buffer);push.close();
 var c=cfg(X),sr2=new X.SpeechRecognizer(c,X.AudioConfig.fromStreamInput(push));
 var pa=new X.PronunciationAssessmentConfig(ref,X.PronunciationAssessmentGradingSystem.HundredMark,X.PronunciationAssessmentGranularity.Phoneme,true);
 pa.phonemeAlphabet="IPA";pa.nbestPhonemeCount=5;pa.enableProsodyAssessment=true;pa.applyTo(sr2);
 if(o.level)o.level(0);
 var raw=await new Promise(function(res){var done=false,to=setTimeout(function(){fin({err:"network"})},15000);function fin(v){if(done)return;done=true;clearTimeout(to);res(v)}
  sr2.canceled=function(s,e){if(e.reason===X.CancellationReason.Error)fin({err:errKind(e.errorDetails||e.errorCode)})};
  sr2.recognizeOnceAsync(function(r){if(r.reason===X.ResultReason.RecognizedSpeech)fin({json:r.properties.getProperty(X.PropertyId.SpeechServiceResponse_JsonResult)});else if(r.reason===X.ResultReason.Canceled){var d=X.CancellationDetails.fromResult(r);fin(d.reason===X.CancellationReason.Error?{err:errKind(d.errorDetails)}:{empty:1})}else fin({empty:1})},function(e){fin({err:errKind(e)})})});
 try{sr2.close()}catch(e){}
 if(raw.err)return{err:raw.err};if(!raw.json)return{empty:1};
 var r=parse(JSON.parse(raw.json),o.words||ref.split(/\s+/));r.mine=pitchTrack(all,sr);r.model=lastModel;r.peak=peakAll;return r}
function stop(){if(LIVE)LIVE.stop()}

function parse(j,words){var nb=(j.NBest||[])[0]||{},pa=nb.PronunciationAssessment||{},W=(nb.Words||[]).filter(function(w){return(w.PronunciationAssessment||{}).ErrorType!=="Insertion"});
 var out=words.map(function(w){return{w:w,acc:0,err:"Omission",ph:[],brk:null,mono:false}}),k=0;
 /* 按词对齐：同形词优先，不行就按位置 */
 words.forEach(function(w,i){var t=wnorm(w),hit=-1;for(var q=k;q<Math.min(W.length,k+3);q++)if(wnorm(W[q].Word)===t){hit=q;break}if(hit<0&&k<W.length&&words.length-i<=W.length-k)hit=k;if(hit<0)return;k=hit+1;
  var x=W[hit],a=x.PronunciationAssessment||{},fb=(a.Feedback||{}).Prosody||{},br=(fb.Break||{}).ErrorTypes||[],it=(fb.Intonation||{}).ErrorTypes||[];
  out[i]={w:w,acc:a.AccuracyScore==null?0:a.AccuracyScore,err:a.ErrorType||"None",brk:br.filter(function(b){return b!=="None"})[0]||null,mono:it.indexOf("Monotone")>=0,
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
function tip(p){return TIP[p]||TIP[String(p).replace(/ː/,"")]||"跟着示范慢一点，把这个音拉清楚。"}
function cw(w){return String(w).replace(/^[^A-Za-z']+|[^A-Za-z']+$/g,"")}
function explain(r){var b=worst(r),L=lvl(),t="";
 if(b){if(b.omit)t="「"+cw(b.w)+"」没读到，别漏词。";else if(b.acc<L.floor||r.acc<L.pass)t="「"+cw(b.w)+"」里的 /"+b.p+"/ "+Math.round(b.acc)+" 分"+(b.heard?"，听着像 /"+b.heard+"/":"")+"。"+tip(b.p)}
 var mono=r.words.some(function(w){return w.mono}),br=r.words.filter(function(w){return w.brk})[0];
 if(br)t+=br.brk==="UnexpectedBreak"?" 「"+cw(br.w)+"」前面别停。":" 「"+cw(br.w)+"」后面停一下。";else if(mono)t+=" 语调偏平，重读词和句尾要有起伏。";
 return{text:t.trim(),worst:b}}
function scores(r){return"发音 "+r.acc+(r.pros!=null?" · 语调 "+r.pros:"")+" · 流利 "+r.flu}

/* ---------- 弱音统计：给以后自动调难度用 ---------- */
function track(r){var S;try{S=JSON.parse(localStorage.getItem("dojo.ph"))||{}}catch(e){S={}}r.words.forEach(function(w){w.ph.forEach(function(p){var o=S[p.p]||{n:0,s:0};o.n++;o.s+=p.acc;S[p.p]=o})});try{localStorage.setItem("dojo.ph",JSON.stringify(S))}catch(e){}}
function weak(){var S;try{S=JSON.parse(localStorage.getItem("dojo.ph"))||{}}catch(e){S={}}return Object.keys(S).filter(function(k){return S[k].n>=8}).map(function(k){return{p:k,avg:Math.round(S[k].s/S[k].n),n:S[k].n}}).sort(function(a,b){return a.avg-b.avg}).slice(0,5)}

/* ---------- 设置 ---------- */
async function test(){try{var X=await sdk();var c=cfg(X),sy=new X.SpeechSynthesizer(c,null);return await new Promise(function(res){sy.speakTextAsync("Ready.",function(r){sy.close();res(r.reason===X.ResultReason.SynthesizingAudioCompleted?"":errKind(r.errorDetails))},function(e){sy.close();res(errKind(e))})})}catch(e){return"sdk"}}
function set(k,v){C[k]=v;save()}
window.JUDGE={mics:mics,warm:function(){ctx()},on:on,cfg:function(){return C},set:set,lvl:lvl,LEVELS:LEVELS,VOICES:VOICES,REGIONS:REGIONS,say:say,hush:hush,assess:assess,stop:stop,verdict:verdict,explain:explain,scores:scores,plot:plot,track:track,weak:weak,test:test,closeMic:closeMic,
 _t:{pitchTrack:pitchTrack,parse:parse,verdict:verdict,explain:explain,worst:worst}};
})();
