"use client";
import {useEffect,useMemo,useRef,useState,type ReactNode} from "react";
import {animateWorld,appearanceOptions,avatarAnchor,camera,defaultPrefs,makeWorld,normalizePreferences,paintRoom,project,type AvatarLook,type RoomPreferences,type Theme,type MotionPhase} from "./mentor-world";

import {translateUI,fillTemplate,type UILanguage} from "./i18n";

const KEY="wisdom-ai-mentor-room-v1";
type Lang=UILanguage;
export function useRoomPreferences(){
 const [prefs,setPrefs]=useState<RoomPreferences>(defaultPrefs);
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>{try{const raw=localStorage.getItem(KEY);if(raw)setPrefs(normalizePreferences(JSON.parse(raw)));}catch{/* default room is always available */}});
  return ()=>cancelAnimationFrame(frame);
 },[]);
 function change(next:RoomPreferences){
  const checked=normalizePreferences(next);setPrefs(checked);
  try{localStorage.setItem(KEY,JSON.stringify(checked));}catch{/* session-only preference */}
 }
 return {prefs,change};
}
type Props={lang:Lang;prefs:RoomPreferences;onChange:(p:RoomPreferences)=>void;busy:boolean;lastSpeaker:"user"|"assistant"|null;lastText:string;onQuestion:()=>void;voicePhase:"idle"|"listening"|"speaking";dialogueStyle:"conversation"|"detailed";onDialogueStyle:(style:"conversation"|"detailed")=>void;children:ReactNode};
const themeLabels:Record<Theme,[string,string]>={garden:["静かな庭","Reflection garden"],study:["知の書斎","Quiet study"],night:["月明かりの庭","Moonlit garden"]};
const lookKeys=["skin","hair","outfit"] as const;
const lookLabels={skin:["肌の色","Skin tone"],hair:["髪の色","Hair color"],outfit:["服装の色","Clothing color"]};
const hairLabels={short:["ショート","Short"],bob:["ボブ","Bob"],long:["ロング","Long"],bun:["まとめ髪","Bun"]};
export function MentorRoom({lang,prefs,onChange,busy,lastSpeaker,lastText,onQuestion,voicePhase,dialogueStyle,onDialogueStyle,children}:Props){
 const tr=(ja:string,en:string)=>translateUI(lang,ja,en);
 const canvas=useRef<HTMLCanvasElement>(null),userLabel=useRef<HTMLButtonElement>(null),mentorLabel=useRef<HTMLButtonElement>(null);
 const [angle,setAngle]=useState(-.54);
 const [zoom,setZoom]=useState(false);
 const [appearance,setAppearance]=useState(false);
 const drag=useRef<{x:number;angle:number;id:number}|null>(null);
 const world=useMemo(()=>makeWorld(prefs),[prefs]);
 const mentor=prefs.mentorName||tr("メンター","Mentor"),user=prefs.userName||tr("あなた","You");
 const previousMotion=useRef<MotionPhase>("idle");
 const motion:MotionPhase=voicePhase==="listening"?"listening":voicePhase==="speaking"?"speaking":busy?(lastText.trim()?"responding":"thinking"):"idle";
 const focused=motion==="listening"?"user":motion==="speaking"||busy?"mentor":lastSpeaker==="assistant"?"mentor":lastSpeaker==="user"?"user":null;
 useEffect(()=>{
  const el=canvas.current;if(!el)return;
  const ctx=el.getContext("2d");if(!ctx)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const oldMotion=previousMotion.current;previousMotion.current=motion;
  const finishText=motion==="idle"&&(oldMotion==="responding"||oldMotion==="thinking")&&lastSpeaker==="assistant"&&!!lastText.trim();
  const started=performance.now();
  const draw=()=>{
   if(document.visibilityState!=="visible")return;
   const rect=el.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<2||h<2)return;
   const ratio=Math.min(window.devicePixelRatio||1,2);
   const width=Math.round(w*ratio),height=Math.round(h*ratio);
   if(el.width!==width||el.height!==height){el.width=width;el.height=height;}
   ctx.setTransform(ratio,0,0,ratio,0,0);const cam=camera(w,h,angle);if(zoom){cam.scale*=1.37;cam.cy=h*.59;}const elapsed=(performance.now()-started)/1000;
   // A short finishing gesture keeps quick text replies from snapping immediately to idle.
   const visualMotion=finishText&&elapsed<1.25?"responding":motion;
   paintRoom(ctx,reduced?world:animateWorld(world,prefs,visualMotion,elapsed),cam,w,h);
   for(const [who,ref] of [["user",userLabel],["mentor",mentorLabel]] as const){
    const point=project(avatarAnchor(who),cam);if(ref.current){ref.current.style.left=Math.max(13,Math.min(87,point.x/w*100))+"%";ref.current.style.top=Math.max(9,Math.min(88,point.y/h*100))+"%";}
   }
  };
  draw();let timer:number|undefined;
  if((motion!=="idle"||finishText)&&!reduced)timer=window.setInterval(()=>{
   draw();if(finishText&&performance.now()-started>=1250&&timer!==undefined){window.clearInterval(timer);timer=undefined;}
  },83);
  const observer=typeof ResizeObserver==="undefined"?null:new ResizeObserver(draw);observer?.observe(el);
  window.addEventListener("resize",draw);return ()=>{if(timer!==undefined)window.clearInterval(timer);observer?.disconnect();window.removeEventListener("resize",draw);};
 // Keep time continuous during streamed text rather than restarting each token.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[angle,world,zoom,prefs,motion]);
 function adjust(who:"mentor"|"user",key:keyof AvatarLook,val:string){
  onChange({...prefs,[who]:{...prefs[who],[key]:val}});
 }
 const status=motion==="listening"?tr("あなたの声を聞いています","Listening to you"):motion==="speaking"?tr("メンターが話しています","Mentor is speaking"):busy?(lastText.trim()?tr("メンターが回答中です","Mentor is responding"):tr("メンターが考えています","Mentor is reflecting")):lastSpeaker==="assistant"?tr("メンターからの回答が届きました","Mentor has replied"):lastSpeaker==="user"?tr("あなたの問い","Your question"):tr("あなたの問いをお待ちしています","Ready for your question");
 const bubble=motion==="listening"?tr("音声を聞き取っています…","Listening to your words…"):lastText.trim()?lastText.trim().replace(/[*#_]/g,"").replace(/\s+/g," ").slice(0,120)+(lastText.trim().length>120?"…":""):busy?tr("考えを整理しています…","Reflecting on your question…"):"";

 return <section className="mentor-room" aria-label={tr("3D対話空間","3D dialogue space")}>
  <div className="room-heading">
   <div><span className="room-eyebrow"><span aria-hidden="true">✦</span> WISDOM / VIRTUAL SPACE</span><h2>{tr(...themeLabels[prefs.theme])}</h2><p>{tr("ゆっくりと、自分の問いに向き合う場所。","A quiet place to think things through.")}</p></div>
   <button type="button" className="room-appearance-toggle" aria-expanded={appearance} aria-controls="room-appearance" onClick={()=>setAppearance(v=>!v)}>{tr("アバター設定","Avatars")} <span aria-hidden="true">{appearance?"−":"＋"}</span></button>
  </div>
  <div className="room-themes" role="group" aria-label={tr("空間の選択","Choose a space")}>
   {(["garden","study","night"] as const).map((theme,i)=><button type="button" key={theme} aria-pressed={prefs.theme===theme} onClick={()=>onChange({...prefs,theme})}><span aria-hidden="true">{["✿","▤","☾"][i]}</span>{tr(...themeLabels[theme])}</button>)}
  </div>
  {appearance&&<div id="room-appearance" className="room-appearance">
   {(["user","mentor"] as const).map(who=><fieldset key={who}><legend>{who==="user"?tr("あなたのアバター","Your avatar"):tr("メンターのアバター","Mentor avatar")}</legend>
    <label>{tr("表示名","Display name")}<input aria-label={tr(who==="user"?"あなたの名前":"メンターの名前",who==="user"?"Your name":"Mentor name")} maxLength={28} key={who==="user"?prefs.userName:prefs.mentorName} defaultValue={who==="user"?prefs.userName:prefs.mentorName} onBlur={e=>onChange({...prefs,[who==="user"?"userName":"mentorName"]:e.target.value})} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.blur();}}} placeholder={who==="user"?tr("あなた","You"):tr("メンター","Mentor")}/></label>
    <label>{tr("髪型","Hair style")}<select value={prefs[who].hairStyle} onChange={e=>adjust(who,"hairStyle",e.target.value)}>{(Object.keys(hairLabels) as AvatarLook["hairStyle"][]).map(k=><option key={k} value={k}>{tr(...hairLabels[k] as [string,string])}</option>)}</select></label>
    {lookKeys.map(k=><div className="room-palette-row" key={k}><span>{tr(...lookLabels[k] as [string,string])}</span><div role="group" aria-label={tr(...lookLabels[k] as [string,string])}>{appearanceOptions[k].map((color,i)=><button key={color} type="button" style={{background:color}} aria-label={fillTemplate(tr("色 {number}","Color {number}"),{number:i+1})} aria-pressed={color===prefs[who][k]} onClick={()=>adjust(who,k,color)}/>)}</div></div>)}
   </fieldset>)}
   <div className="room-pref-foot"><small>{tr("名前と外見はこのブラウザに保存されます。AIには送信しません。","Names and appearance stay in this browser and are not sent to AI.")}</small><button type="button" onClick={()=>onChange({...defaultPrefs,presentation:prefs.presentation,theme:prefs.theme})}>{tr("初期設定に戻す","Reset avatars")}</button></div>
  </div>}
  <div className="live-dialogue-bar">
   <div className={"live-indicator phase-"+motion} role="status" aria-live="polite"><span className="room-status-dot"/><strong>{status}</strong></div>
   <div className="live-mode" role="group" aria-label={tr("回答スタイル","Answer style")}>
    <button type="button" disabled={busy} aria-pressed={dialogueStyle==="detailed"} onClick={()=>onDialogueStyle("detailed")}>{tr("詳しく","Detailed")}</button>
    <button type="button" disabled={busy} aria-pressed={dialogueStyle==="conversation"} onClick={()=>onDialogueStyle("conversation")}>{tr("対話","Dialogue")}</button>
   </div>
  </div>
  <div className={"room-stage scene-"+prefs.theme} data-motion={motion}>
   <canvas ref={canvas} aria-label={tr("立体的な仮想空間。二人のアバターが向かい合っています。矢印キーで視点を回転できます。","Three-dimensional room with two seated avatars. Use arrow keys to rotate.")} tabIndex={0}
    onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();setAngle(a=>a+(e.key==="ArrowLeft"?-.23:.23));}}}
    onPointerDown={e=>{drag.current={x:e.clientX,angle,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);}}
    onPointerMove={e=>{const d=drag.current;if(d&&d.id===e.pointerId)setAngle(d.angle+(e.clientX-d.x)*.008);}}
    onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}}/>
   <button type="button" ref={userLabel} onClick={onQuestion} className={"room-person user-person"+(focused==="user"?" speaking":"")} title={tr("質問欄へ","Focus question input")}><span className="person-role">{tr("あなた","YOU")}</span><strong>{user}</strong></button>
   <button type="button" ref={mentorLabel} onClick={onQuestion} className={"room-person mentor-person"+(focused==="mentor"?" speaking":"")} title={tr("メンターに質問","Ask the mentor")}><span className="person-role">AI MENTOR</span><strong>{mentor}</strong></button>
   <div className="room-stage-tag"><i aria-hidden="true"/> {tr("3D 仮想空間","3D VIRTUAL SPACE")}</div>
   {bubble&&<div className={"room-speech"+(focused==="mentor"?" mentor-speech":" user-speech")} aria-hidden="true"><span>{focused==="mentor"?mentor:user}</span><p>{bubble}</p></div>}
  </div>
  <div className="room-camera"><span>{tr("ドラッグ・矢印キーで視点移動","Drag or use arrow keys to orbit")}</span><div><button type="button" aria-label={tr("左に回転","Rotate left")} onClick={()=>setAngle(a=>a-.35)}>↶</button><button type="button" aria-label={tr("右に回転","Rotate right")} onClick={()=>setAngle(a=>a+.35)}>↷</button><button type="button" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}>{zoom?tr("全体","Wide"):tr("近づく","Zoom in")}</button><button type="button" onClick={()=>{setAngle(-.54);setZoom(false);}}>{tr("視点リセット","Reset view")}</button></div></div>
  <div className="live-conversation-dock"><div className="dock-heading"><strong>{tr("ここからメンターと対話","Talk to your mentor")}</strong><span>{tr("文字・音声","Text or voice")}</span></div>{children}</div>
  <p className="room-note">{tr("仮想空間は端末内で描画されます。会話は従来のAIモデルを使用します。","The scene renders on your device. Dialogue uses your existing AI model.")}</p>
 </section>;
}
