const fs=require('fs');
global.window={};
eval(fs.readFileSync('/tmp/desk/engine-bundle.js','utf8'));
const chat=window.DeskEngine.chat;
function mk(){const sid='p'+Math.random().toString(36).slice(2);
 return async (text)=>await new Promise((resolve)=>{
  const res={status(c){return this;},json(o){resolve(o);},setHeader(){},send(o){resolve(o);}};
  chat({method:'POST',body:{sessionId:sid,text,slug:'default'},headers:{},query:{}},res);
 });}
(async()=>{
 console.log('--- A: the reported bug');
 let s=mk();
 for(const t of ['ضرسي بيوجعني','من امبارح','أحمد فتحي','01000000000']){
   const r=await s(t); console.log('>> '+t+'\n   '+(r.replies||[]).join(' | ').slice(0,150));
 }
 console.log('--- B: stubborn visitor (twice) must not get stuck');
 s=mk();
 for(const t of ['ضرسي بيوجعني','من امبارح','من امبارح','01000000000']){
   const r=await s(t); console.log('>> '+t+'\n   '+(r.replies||[]).join(' | ').slice(0,150));
 }
 console.log('--- C: normal booking still works end to end');
 s=mk();
 for(const t of ['احجز','تبييض','مدينة نصر','بكره','٦ مساء','محمد عودة','01001234567','تمام']){
   const r=await s(t); console.log('>> '+t+'\n   '+(r.replies||[]).join(' | ').slice(0,130));
 }
 console.log('--- D: a name that contains a time word still accepted');
 s=mk();
 for(const t of ['احجز','تبييض','مدينة نصر','بكره','٦ مساء','شهرزاد','01001234567']){
   const r=await s(t); console.log('>> '+t+'\n   '+(r.replies||[]).join(' | ').slice(0,120));
 }
})();
