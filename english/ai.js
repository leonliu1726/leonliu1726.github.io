// 英语道场 · 今日一问的 AI 对答。全部免费：
// 1. 首选 Chrome 自带的本机模型（Prompt API，不联网、不花钱、不要密钥；第一次用时 Chrome 自己下载模型）
// 2. 备用 Gemini API 免费层（要在 Google AI Studio 拿一个免费密钥，只存在这台电脑的浏览器里）
(function(){
"use strict";
var OPT={expectedInputs:[{type:"text",languages:["en"]}],expectedOutputs:[{type:"text",languages:["en"]}]};
var SYS="You are a warm but sharp Socratic sparring partner for a Chinese poet and businessman practicing spoken English. "+
 "He has just said his view on a question. Reply in exactly this format, plain text, no markdown:\n"+
 "REPLY: two short spoken sentences (max 35 words). First, show you understood his point. Second, give the strongest counterpoint or a deeper question.\n"+
 "BETTER: one natural, native-sounding way to say his main point (max 25 words).\n"+
 "Use clear, simple, spoken English a strong B2 learner can follow.";
function gkey(){try{return localStorage.getItem("dojo.gm")||""}catch(e){return""}}
function setKey(k){try{if(k)localStorage.setItem("dojo.gm",k);else localStorage.removeItem("dojo.gm")}catch(e){}}
async function status(){
 if(typeof LanguageModel!=="undefined"){try{var a=await LanguageModel.availability(OPT);if(a&&a!=="unavailable")return{kind:"local",state:a}}catch(e){}}
 if(gkey())return{kind:"gemini"};return{kind:"none"}}
function prompt(q,said){return'Question: "'+q+'"\nHis answer (speech-to-text, may have small errors): "'+said+'"'}
function parse(t){t=String(t||"").replace(/\*\*/g,"");var r=(t.match(/REPLY:\s*([\s\S]*?)(?:\n\s*BETTER:|$)/i)||[])[1]||t,b=(t.match(/BETTER:\s*([\s\S]*)$/i)||[])[1]||"";return{reply:r.trim(),better:b.trim()}}
async function local(q,said,onp){var s=await LanguageModel.create(Object.assign({},OPT,{initialPrompts:[{role:"system",content:SYS}],monitor:function(m){m.addEventListener("downloadprogress",function(e){if(onp)onp(e.loaded)})}}));
 try{return parse(await s.prompt(prompt(q,said)))}finally{try{s.destroy()}catch(e){}}}
async function gemini(q,said){var r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":gkey()},
  body:JSON.stringify({systemInstruction:{parts:[{text:SYS}]},contents:[{role:"user",parts:[{text:prompt(q,said)}]}],generationConfig:{temperature:.7,maxOutputTokens:220}})});
 if(!r.ok)throw new Error(r.status===429?"quota":r.status===400||r.status===403?"auth":"network");
 var j=await r.json(),t=(((j.candidates||[])[0]||{}).content||{}).parts;return parse((t||[]).map(function(p){return p.text||""}).join(""))}
/* 回一句：先本机，失败再 Gemini；都不行返回 {err} */
async function reply(q,said,onp){var st=await status();
 if(st.kind==="local"){try{return await local(q,said,onp)}catch(e){if(!gkey())return{err:"local",msg:String(e&&e.message||e)}}}
 if(gkey()){try{return await gemini(q,said)}catch(e){return{err:e.message||"network"}}}
 return{err:"none"}}
window.AI={status:status,reply:reply,key:gkey,setKey:setKey,_parse:parse};
})();
