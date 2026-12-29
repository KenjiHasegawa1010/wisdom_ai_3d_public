"use client";
import {useEffect,useRef,useState} from "react";
import type {UILanguage,AnswerLanguage} from "./i18n";
import {createPatientRecognition} from "./patient-voice";

type SpeechAlt={transcript:string};
type Result={isFinal:boolean;0:SpeechAlt};
type RecognitionEvent={resultIndex:number;results:ArrayLike<Result>};
type Recognition={
 lang:string;continuous:boolean;interimResults:boolean;processLocally?:boolean;
 onstart:()=>void;onend:()=>void;onerror:(e:{error:string})=>void;onresult:(e:RecognitionEvent)=>void;
 start:()=>void;stop:()=>void;abort:()=>void;
};
type RecognitionWindow=Window&{SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
export type VoicePhase="idle"|"listening"|"speaking";
export function speechText(text:string){
 return text.replace(/\x60{3}[\s\S]*?\x60{3}/g," ").replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/https?:\/\/\S+/g," ").replace(/[*#_`~>|]/g,"").replace(/\s+/g," ").trim();
}
export const speechLocales:Record<UILanguage,string>={en:"en-US",ja:"ja-JP",es:"es-ES",fr:"fr-FR",de:"de-DE",zh:"zh-CN",pt:"pt-PT",ar:"ar-SA",ko:"ko-KR",vi:"vi-VN",id:"id-ID",th:"th-TH","zh-Hant":"zh-TW"};
export function dialogueLanguage(text:string,preferred:AnswerLanguage,ui:UILanguage):UILanguage{
 if(preferred!=="auto")return preferred;
 if(!text.trim())return ui;
 if(/[\u3040-\u30ff]/u.test(text))return "ja";
 if(/[\uac00-\ud7af\u1100-\u11ff]/u.test(text))return "ko";
 if(/[\u0600-\u06ff]/u.test(text))return "ar";
 if(/[\u0e00-\u0e7f]/u.test(text))return "th";
 if(/[\u3400-\u9fff]/u.test(text))return ui==="ja"?"ja":ui==="zh-Hant"?"zh-Hant":"zh";
 return (["es","fr","de","pt","vi","id"] as UILanguage[]).includes(ui)?ui:"en";
}
// Bound each browser utterance to avoid engines stalling on long text.
export function speechChunks(value:string){
 const text=speechText(value),chunks:string[]=[];
 let part="";
 for(const ch of Array.from(text)){
  part+=ch;
  if((/[。！？.!?]/u.test(ch)&&part.length>=35)||part.length>=200){chunks.push(part.trim());part="";}
 }
 if(part.trim())chunks.push(part.trim());
 return chunks;
}
export function useVoiceDialogue(onTranscript:(text:string)=>void){
 const [supported,setSupported]=useState(false),[voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [phase,setPhase]=useState<VoicePhase>("idle"),[notice,setNotice]=useState(""),[auto,setAuto]=useState(false);
 const [interim,setInterim]=useState("");
 const current=useRef<Recognition|null>(null),serial=useRef(0),utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const autoRef=useRef(false),transcript=useRef(onTranscript);
 const patient=useRef<ReturnType<typeof createPatientRecognition>|null>(null);
 const timer=useRef<number|null>(null);
 function clearTimer(){patient.current?.cancel();patient.current=null;if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null;}}
 useEffect(()=>{transcript.current=onTranscript},[onTranscript]);
 useEffect(()=>{
  let frame=requestAnimationFrame(()=>{
   const w=window as RecognitionWindow;setSupported(!!(w.SpeechRecognition||w.webkitSpeechRecognition));
   if("speechSynthesis" in w)setVoices(w.speechSynthesis.getVoices().filter(v=>v.localService));
  });
  const update=()=>setVoices(window.speechSynthesis.getVoices().filter(v=>v.localService));
  window.speechSynthesis?.addEventListener("voiceschanged",update);
  return ()=>{cancelAnimationFrame(frame);window.speechSynthesis?.removeEventListener("voiceschanged",update);
   serial.current++;clearTimer();current.current?.abort();current.current=null;if(utterance.current)window.speechSynthesis?.cancel();utterance.current=null;};
 },[]);
 function stop(){
  serial.current++;clearTimer();const r=current.current;current.current=null;
  try{r?.abort();}catch{}
  if(utterance.current){window.speechSynthesis?.cancel();utterance.current=null;}
  setInterim("");setPhase("idle");
 }
 function listen(language:UILanguage,completed?:(text:string,ok:boolean)=>void){
  // A deliberate click starts a dictation or an explicitly enabled live session.
  stop();setNotice("");
  const w=window as RecognitionWindow;const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
  if(!Ctor){setNotice("unsupported");completed?.("",false);return;}
  // WISDOM_PATIENT_LIVE_VOICE: manual dictation keeps its existing behavior.
  if(completed){
   const id=++serial.current;
   const turn=createPatientRecognition(Ctor,speechLocales[language],["ja","zh","zh-Hant","th"].includes(language)?"":" ",
    text=>{if(serial.current===id)setInterim(text);},
    stage=>{if(serial.current===id){setPhase("listening");void stage;}},
    (text,ok,error)=>{if(serial.current!==id)return;serial.current++;clearTimer();setInterim("");setPhase("idle");if(error)setNotice(error);completed(text,ok);});
   patient.current=turn;setPhase("listening");turn.start();return;
  }
  const id=++serial.current;const r=new Ctor();current.current=r;
  const final=new Map<number,string>();
  const settle=(ok:boolean,error?:string)=>{
   if(serial.current!==id)return;
   serial.current++;clearTimer();current.current=null;setInterim("");setPhase("idle");
   if(error)setNotice(error);
   const done=[...final.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1].trim()).filter(Boolean).join(["ja","zh","zh-Hant","th"].includes(language)?"":" ").trim().slice(0,12000);
   if(ok&&done)transcript.current(done);
  };
  r.lang=speechLocales[language];r.continuous=false;r.interimResults=true;
  r.onstart=()=>{if(serial.current===id)setPhase("listening");};
  r.onresult=e=>{
   if(serial.current!==id)return;
   let pending="";
   for(let i=e.resultIndex;i<e.results.length;i++){const item=e.results[i];if(item.isFinal)final.set(i,item[0].transcript);else pending+=item[0].transcript;}
   setInterim([...final.values(),pending].filter(Boolean).join(" "));
  };
  r.onerror=e=>settle(false,e.error==="not-allowed"||e.error==="service-not-allowed"?"permission":"recognition");
  r.onend=()=>settle(true);
  setPhase("listening");
  timer.current=window.setTimeout(()=>{if(serial.current===id){settle(false,"recognition");try{r.abort();}catch{}}},60000);
  try{r.start();}catch{settle(false,"recognition");}
 }
 function finishListening(){
  if(patient.current){patient.current.finish();return;}
  if(current.current)try{current.current.stop();}catch{stop();}
 }
 function speak(text:string,language:UILanguage,completed?:(ok:boolean)=>void){
  stop();setNotice("");
  if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){setNotice("unsupported");completed?.(false);return;}
  const localVoices=window.speechSynthesis.getVoices().filter(v=>v.localService);const tag=speechLocales[language].toLowerCase();
  const voice=localVoices.find(v=>v.lang.toLowerCase()===tag)||(language==="zh"||language==="zh-Hant"?localVoices.find(v=>v.lang.toLowerCase().startsWith(language==="zh"?"zh-hans":"zh-hant")):localVoices.find(v=>v.lang.toLowerCase().split("-")[0]===language));
  if(!voice){setNotice("noVoice");completed?.(false);return;}
  const chunks=speechChunks(text);if(!chunks.length){completed?.(false);return;}
  const id=++serial.current;
  const sayNext=(index:number)=>{
   if(serial.current!==id)return;
   if(index>=chunks.length){clearTimer();utterance.current=null;setPhase("idle");completed?.(true);return;}
   const u=new SpeechSynthesisUtterance(chunks[index]);u.voice=voice;u.lang=voice.lang;u.rate=.95;
   utterance.current=u;
   u.onstart=()=>{if(serial.current===id)setPhase("speaking");};
   const fail=()=>{if(serial.current===id){serial.current++;clearTimer();utterance.current=null;setPhase("idle");setNotice("playback");window.speechSynthesis.cancel();completed?.(false);}};
   u.onend=()=>{if(serial.current===id){clearTimer();sayNext(index+1);}};
   u.onerror=fail;
   timer.current=window.setTimeout(fail,60000);
   try{window.speechSynthesis.speak(u);}catch{fail();}
  };
  setPhase("speaking");sayNext(0);
 }
 function changeAuto(next:boolean){autoRef.current=next;setAuto(next);if(!next&&utterance.current)stop();}
 function autoRead(text:string,language:UILanguage){if(autoRef.current)speak(text,language);}
 return {supported,voices,phase,interim,notice,auto,changeAuto,listen,finishListening,speak,stop,autoRead};
}
