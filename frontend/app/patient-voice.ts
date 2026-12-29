"use client";

// Live turns deliberately wait through a natural thinking pause.
export const LIVE_VOICE_PAUSE_MS=2000;
type Result={isFinal:boolean;0:{transcript:string}};
type Stage="starting"|"ready"|"audio"|"speech"|"text";
type Recognizer={
 lang:string;continuous:boolean;interimResults:boolean;
 onstart:()=>void;onend:()=>void;onerror:(e:{error:string})=>void;
 onresult:(e:{resultIndex:number;results:ArrayLike<Result>})=>void;
 onaudiostart?:()=>void;onsoundstart?:()=>void;onspeechstart?:()=>void;onspeechend?:()=>void;
 start:()=>void;stop:()=>void;abort:()=>void;
};
export function createPatientRecognition(Ctor:new()=>Recognizer,locale:string,separator:string,
 onDraft:(text:string)=>void,onStage:(stage:Stage)=>void,onDone:(text:string,ok:boolean,notice?:string)=>void){
 const final=new Map<number,string>(),pending=new Map<number,string>();
 let carried:string[]=[],r:Recognizer|null=null,closed=false,finishing=false,untranscribed=false,lastActivity=0,restarts=0;
 let pause:number|undefined,restart:number|undefined,limit:number|undefined,watchdog:number|undefined;
 const join=(parts:string[])=>parts.map(x=>x.trim()).filter(Boolean).join(separator).slice(0,12000);
 const ordered=(m:Map<number,string>)=>[...m.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const confirmed=()=>join([...carried,...ordered(final)]);
 const draft=()=>join([...carried,...ordered(new Map([...pending,...final]))]);
 const clearPause=()=>{window.clearTimeout(pause);pause=undefined;};
 const clearRestart=()=>{window.clearTimeout(restart);restart=undefined;};
 const clearAll=()=>{clearPause();clearRestart();window.clearTimeout(limit);window.clearTimeout(watchdog);};
 const cancel=()=>{if(closed)return;closed=true;clearAll();const old=r;r=null;try{old?.abort();}catch{}};
 const settle=(ok:boolean,notice?:string)=>{
  if(closed)return;
  const text=draft(),safe=ok&&!untranscribed&&!!confirmed()&&!join(ordered(pending));
  if(!notice&&!safe)notice=text?"unconfirmed":"noSpeech";
  cancel();onDone(safe?confirmed():text,safe,notice);
 };
 const finish=()=>{
  if(closed||finishing)return;
  finishing=true;clearPause();clearRestart();
  if(!r){settle(true);return;}
  try{r.stop();}catch{settle(false,"recognition");return;}
  if(!closed)watchdog=window.setTimeout(()=>settle(false,"recognitionTimeout"),1600);
 };
 // Some recognizers never emit speechend until stop() is called. A transcription
 // change itself starts the inactivity timer; speech events refresh it as needed.
 const arm=(allowEmpty=false)=>{
  clearPause();
  if(closed||finishing||(!allowEmpty&&!draft()))return;
  pause=window.setTimeout(finish,Math.max(0,LIVE_VOICE_PAUSE_MS-(performance.now()-lastActivity)));
 };
 const errorCode=(error:string)=>error==="not-allowed"||error==="service-not-allowed"?"permission":error==="no-speech"?"noSpeech":error==="audio-capture"?"audioCapture":error==="network"?"recognitionNetwork":error==="language-not-supported"?"languageUnsupported":"recognition";
 const open=()=>{
  if(closed||finishing)return;
  let instance:Recognizer;try{instance=new Ctor();}catch{settle(false,"recognition");return;}
  r=instance;untranscribed=false;
  const active=()=>!closed&&r===instance;
  instance.lang=locale;instance.continuous=true;instance.interimResults=true;
  instance.onstart=()=>{if(active())onStage("ready");};
  instance.onaudiostart=()=>{if(active()&&!draft())onStage("audio");};
  instance.onsoundstart=()=>{if(active()&&!draft())onStage("audio");};
  instance.onspeechstart=()=>{if(!active()||finishing)return;untranscribed=true;lastActivity=performance.now();arm();onStage("speech");};
  instance.onspeechend=()=>{if(!active()||finishing)return;lastActivity=performance.now();arm(true);};
  instance.onresult=e=>{
   if(!active())return;
   const beforeDraft=draft(),beforeFinal=confirmed();
   for(const i of pending.keys())if(i>=e.results.length)pending.delete(i);
   for(let i=e.resultIndex;i<e.results.length;i++){
    const item=e.results[i];
    if(item.isFinal){final.set(i,item[0].transcript);pending.delete(i);}
    else if(!final.has(i))pending.set(i,item[0].transcript);
   }
   const text=draft(),done=confirmed();
   // Repeated identical interim results do not postpone the deadline forever.
   if(text!==beforeDraft||done!==beforeFinal){
    if(text)untranscribed=false;
    onDraft(text);onStage("text");lastActivity=performance.now();arm();
   }
  };
  instance.onerror=e=>{
   if(!active())return;
   // A reopened recognizer can report no-speech after the previous segment.
   // Keep the original silence deadline; never trigger an early reply.
   if(e.error==="no-speech"&&confirmed()&&!join(ordered(pending))&&!untranscribed){
    r=null;try{instance.abort();}catch{};if(finishing)settle(true);else arm();return;
   }
   settle(false,errorCode(e.error));
  };
  instance.onend=()=>{
   if(!active())return;
   r=null;
   if(finishing){settle(true);return;}
   if(join(ordered(pending))||untranscribed){settle(false,"unconfirmed");return;}
   const segment=join(ordered(final));
   if(segment){carried.push(segment);final.clear();pending.clear();}
   if(!confirmed()){settle(false,"noSpeech");return;}
   arm();
   // Some browsers terminate continuous recognition between words. Reopen the
   // microphone during the same explicitly authorized turn, not a new AI turn.
   if(segment&&restarts<8&&performance.now()-lastActivity<LIVE_VOICE_PAUSE_MS-120){
    restarts++;restart=window.setTimeout(open,120);
   }
  };
  onStage("starting");try{instance.start();}catch{settle(false,"recognition");}
 };
 return {start(){if(closed)return;limit=window.setTimeout(()=>settle(false,"recognitionTimeout"),60000);open();},finish,cancel};
}
