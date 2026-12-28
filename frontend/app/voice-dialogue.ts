"use client";
import {useEffect,useRef,useState} from "react";
import type {UILanguage,AnswerLanguage} from "./i18n";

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
const speechLocales:Record<UILanguage,string>={en:"en-US",ja:"ja-JP",es:"es-ES",fr:"fr-FR",de:"de-DE",zh:"zh-CN",pt:"pt-PT",ar:"ar-SA",ko:"ko-KR",vi:"vi-VN",id:"id-ID",th:"th-TH","zh-Hant":"zh-TW"};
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
 useEffect(()=>{transcript.current=onTranscript},[onTranscript]);
 useEffect(()=>{
  let frame=requestAnimationFrame(()=>{
   const w=window as RecognitionWindow;setSupported(!!(w.SpeechRecognition||w.webkitSpeechRecognition));
   if("speechSynthesis" in w)setVoices(w.speechSynthesis.getVoices().filter(v=>v.localService));
  });
  const update=()=>setVoices(window.speechSynthesis.getVoices().filter(v=>v.localService));
  window.speechSynthesis?.addEventListener("voiceschanged",update);
  return ()=>{cancelAnimationFrame(frame);window.speechSynthesis?.removeEventListener("voiceschanged",update);
   serial.current++;current.current?.abort();current.current=null;if(utterance.current)window.speechSynthesis?.cancel();utterance.current=null;};
 },[]);
 function stop(){
  serial.current++;const r=current.current;current.current=null;
  try{r?.abort();}catch{}
  if(utterance.current){window.speechSynthesis?.cancel();utterance.current=null;}
  setInterim("");setPhase("idle");
 }
 function listen(language:UILanguage){
  // Invoked only by a deliberate user click. No always-on microphone.
  stop();setNotice("");
  const w=window as RecognitionWindow;const Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
  if(!Ctor){setNotice("unsupported");return;}
  const id=++serial.current;const r=new Ctor();current.current=r;
  r.lang=speechLocales[language];r.continuous=false;r.interimResults=true;
  r.onstart=()=>{if(serial.current===id)setPhase("listening");};
  r.onresult=e=>{
   if(serial.current!==id)return;
   let done="",pending="";
   for(let i=e.resultIndex;i<e.results.length;i++){const item=e.results[i];if(item.isFinal)done+=item[0].transcript;else pending+=item[0].transcript;}
   setInterim(pending);
   if(done.trim())transcript.current(done.trim());
  };
  r.onerror=e=>{if(serial.current!==id)return;setNotice(e.error==="not-allowed"||e.error==="service-not-allowed"?"permission":"recognition");current.current=null;setInterim("");setPhase("idle");};
  r.onend=()=>{if(serial.current===id){current.current=null;setInterim("");setPhase("idle");}};
  setPhase("listening");
  try{r.start();}catch{current.current=null;setPhase("idle");setNotice("recognition");}
 }
 function finishListening(){
  if(current.current)try{current.current.stop();}catch{stop();}
 }
 function speak(text:string,language:UILanguage){
  stop();setNotice("");
  if(!("speechSynthesis" in window)||typeof SpeechSynthesisUtterance==="undefined"){setNotice("unsupported");return;}
  const localVoices=window.speechSynthesis.getVoices().filter(v=>v.localService);const tag=speechLocales[language].toLowerCase();
  const voice=localVoices.find(v=>v.lang.toLowerCase()===tag)||(language==="zh"||language==="zh-Hant"?localVoices.find(v=>v.lang.toLowerCase().startsWith(language==="zh"?"zh-hans":"zh-hant")):localVoices.find(v=>v.lang.toLowerCase().split("-")[0]===language));
  if(!voice){setNotice("noVoice");return;}
  const chunks=speechChunks(text);if(!chunks.length)return;
  const id=++serial.current;
  const sayNext=(index:number)=>{
   if(serial.current!==id)return;
   if(index>=chunks.length){utterance.current=null;setPhase("idle");return;}
   const u=new SpeechSynthesisUtterance(chunks[index]);u.voice=voice;u.lang=voice.lang;u.rate=.95;
   utterance.current=u;
   u.onstart=()=>{if(serial.current===id)setPhase("speaking");};
   u.onend=()=>{if(serial.current===id)sayNext(index+1);};
   u.onerror=()=>{if(serial.current===id){utterance.current=null;setPhase("idle");setNotice("playback");}};
   try{window.speechSynthesis.speak(u);}catch{utterance.current=null;setPhase("idle");setNotice("playback");}
  };
  setPhase("speaking");sayNext(0);
 }
 function changeAuto(next:boolean){autoRef.current=next;setAuto(next);if(!next&&utterance.current)stop();}
 function autoRead(text:string,language:UILanguage){if(autoRef.current)speak(text,language);}
 return {supported,voices,phase,interim,notice,auto,changeAuto,listen,finishListening,speak,stop,autoRead};
}
