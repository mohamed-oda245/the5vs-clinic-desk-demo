const fs=require('fs');
global.window={}; global.self=global.window;
const code=fs.readFileSync(__dirname+'/engine-bundle.js','utf8');
eval(code);
const chat=window.DeskEngine.chat;
const sid='probe'+Date.now();
async function send(text){
  return await new Promise((resolve)=>{
    const res={statusCode:0,payload:null,status(c){this.statusCode=c;return this;},json(o){this.payload=o;resolve(o);},setHeader(){},send(o){this.payload=o;resolve(o);}};
    const req={method:'POST',body:{sessionId:sid,text,slug:'default'},headers:{},query:{}};
    chat(req,res);
  });
}
(async()=>{
  for(const t of ['ضرسي بيوجعني','من امبارح','أحمد فتحي','01000000000']){
    const r=await send(t);
    console.log('>> '+t+'\n   '+((r.replies||[]).join(' | ')).slice(0,200));
  }
})();
