/** Low-poly, actual XYZ geometry; no GPU, external textures, API calls or packages. */
export type Vec3=[number,number,number];
export type Theme="garden"|"study"|"night";
export type AvatarLook={skin:string;hair:string;outfit:string;hairStyle:"short"|"bob"|"long"|"bun"};
export type RoomPreferences={theme:Theme;mentorName:string;userName:string;mentor:AvatarLook;user:AvatarLook;presentation:"room"|"chat"};
type Face={points:Vec3[];color:string};
type Palette={base:string;floor:string;edge:string;wood:string;leaf:string;leafLight:string;water:string;wall:string;metal:string;cushion:string;light:string;sky:string};
const skinColors=["#f1cdb3","#d9aa87","#bc8864","#a56e51","#80523d","#57372f"];
const hairColors=["#2c343c","#644333","#af8250","#a8b2b7","#c7c1b1","#70392e"];
const outfitColors=["#527865","#465f78","#9c7161","#5e5375","#b9a475","#415f61"];
export const appearanceOptions={skin:skinColors,hair:hairColors,outfit:outfitColors};
export const defaultPrefs:RoomPreferences={theme:"garden",mentorName:"",userName:"",presentation:"room",mentor:{skin:skinColors[1],hair:hairColors[3],outfit:outfitColors[0],hairStyle:"short"},user:{skin:skinColors[2],hair:hairColors[0],outfit:outfitColors[1],hairStyle:"short"}};
export function normalizePreferences(raw:unknown):RoomPreferences {
 const obj=raw&&typeof raw==="object"?raw as Record<string,unknown>:{};
 const name=(x:unknown)=>typeof x==="string"?x.replace(/[\u0000-\u001f\u007f\uD800-\uDFFF]/gu,"").trim().slice(0,28).replace(/[\uD800-\uDBFF]$/,""):"";
 const look=(x:unknown,d:AvatarLook):AvatarLook=>{
  const o=x&&typeof x==="object"?x as Record<string,unknown>:{};
  return {skin:skinColors.includes(String(o.skin))?String(o.skin):d.skin,hair:hairColors.includes(String(o.hair))?String(o.hair):d.hair,outfit:outfitColors.includes(String(o.outfit))?String(o.outfit):d.outfit,hairStyle:["short","bob","long","bun"].includes(String(o.hairStyle))?o.hairStyle as AvatarLook["hairStyle"]:d.hairStyle};
 };
 return {theme:["garden","study","night"].includes(String(obj.theme))?obj.theme as Theme:defaultPrefs.theme,mentorName:name(obj.mentorName),userName:name(obj.userName),presentation:obj.presentation==="chat"?"chat":"room",mentor:look(obj.mentor,defaultPrefs.mentor),user:look(obj.user,defaultPrefs.user)};
}
export const themes:Record<Theme,Palette>={
 garden:{base:"#a4b7a0",floor:"#e3d5b8",edge:"#8c9d84",wood:"#9b7852",leaf:"#426e56",leafLight:"#78a17b",water:"#8ab9b2",wall:"#bdc9b0",metal:"#748677",cushion:"#b4c19d",light:"#f0d99b",sky:"#233f39"},
 study:{base:"#baa68c",floor:"#cbb69a",edge:"#9b8063",wood:"#6e5340",leaf:"#416e55",leafLight:"#70936f",water:"#8aa4a6",wall:"#cbbfa8",metal:"#8b795a",cushion:"#a4b6a6",light:"#f4d29a",sky:"#2b4039"},
 night:{base:"#667e81",floor:"#a8b7a9",edge:"#415f65",wood:"#766c58",leaf:"#335d55",leafLight:"#6a9290",water:"#527e93",wall:"#829a99",metal:"#526d78",cushion:"#879ba7",light:"#ffcd85",sky:"#152a39"}
};
export const avatarSpots={user:[-1.65,0,0.55] as Vec3,mentor:[1.65,0,0.55] as Vec3};
export const avatarAnchor=(who:"user"|"mentor"):Vec3=>[avatarSpots[who][0],2.36,avatarSpots[who][2]];
const add=(a:Vec3,b:Vec3):Vec3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(v:Vec3):Vec3=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n) as Vec3;};
const shade=(hex:string,f:number)=>"#"+hex.slice(1).match(/../g)!.map(x=>Math.max(0,Math.min(255,Math.round(parseInt(x,16)*f))).toString(16).padStart(2,"0")).join("");
function addFace(faces:Face[],points:Vec3[],color:string){
 const n=norm(cross(sub(points[1],points[0]),sub(points[2],points[0])));
 const light=norm([-.35,.88,.50]);
 faces.push({points,color:shade(color,.76+.27*Math.abs(dot(n,light))+.13*Math.max(0,n[1]))});
}
function cuboid(faces:Face[],center:Vec3,size:Vec3,color:string){
 const [x,y,z]=center,[w,h,d]=size;const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
 const v:Vec3[]=[[a,c,f],[b,c,f],[b,c,g],[a,c,g],[a,e,f],[b,e,f],[b,e,g],[a,e,g]];
 for(const ids of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]])addFace(faces,ids.map(i=>v[i]),color);
}
function ellipse(faces:Face[],c:Vec3,r:Vec3,color:string,lat=6,lon=10,min=-Math.PI/2,max=Math.PI/2,rotate=0){
 const co=Math.cos(rotate),si=Math.sin(rotate);
 const v=(p:number,t:number):Vec3=>{const xx=r[0]*Math.cos(p)*Math.cos(t),zz=r[2]*Math.cos(p)*Math.sin(t);return [c[0]+xx*co+zz*si,c[1]+r[1]*Math.sin(p),c[2]-xx*si+zz*co];};
 for(let j=0;j<lat;j++)for(let i=0;i<lon;i++){
  const p=min+(max-min)*j/lat,q=min+(max-min)*(j+1)/lat,t=i*2*Math.PI/lon,u=(i+1)*2*Math.PI/lon;
  addFace(faces,[v(p,t),v(p,u),v(q,u),v(q,t)],color);
 }
}
function cylinder(faces:Face[],x:number,z:number,bottom:number,top:number,r:number,color:string,sides=16,rTop=r){
 const v=(i:number,y:number,rad:number):Vec3=>[x+Math.cos(i*2*Math.PI/sides)*rad,y,z+Math.sin(i*2*Math.PI/sides)*rad];
 for(let i=0;i<sides;i++)addFace(faces,[v(i,bottom,r),v(i+1,bottom,r),v(i+1,top,rTop),v(i,top,rTop)],color);
 addFace(faces,Array.from({length:sides},(_,i)=>v(sides-i,top,rTop)),color);
}
function limb(faces:Face[],a:Vec3,b:Vec3,r:number,color:string,sides=8){
 const u=norm(sub(b,a)),v=norm(cross(u,Math.abs(u[1])>.9?[1,0,0]:[0,1,0])),w=cross(u,v);
 const ring=(c:Vec3,i:number):Vec3=>add(c,add(v.map(x=>x*r*Math.cos(i*Math.PI*2/sides)) as Vec3,w.map(x=>x*r*Math.sin(i*Math.PI*2/sides)) as Vec3));
 for(let i=0;i<sides;i++)addFace(faces,[ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i)],color);
 addFace(faces,Array.from({length:sides},(_,i)=>ring(b,i)),color);
}
function tree(f:Face[],x:number,z:number,p:Palette,scale=1){
 cylinder(f,x,z,0,.17*scale,.30*scale,p.wood,10,.25*scale);
 cylinder(f,x,z,.17*scale,1.25*scale,.065*scale,p.wood,8,.05*scale);
 for(const [dx,dy,dz,rad] of [[0,1.68,0,.61],[-.35,1.27,.04,.42],[.35,1.47,.08,.48],[.03,1.89,-.08,.35]])
  ellipse(f,[x+dx*scale,dy*scale,z+dz*scale],[rad*scale,rad*.85*scale,rad*scale],dy>1.7?p.leafLight:p.leaf,4,7);
}
function lamp(f:Face[],x:number,z:number,p:Palette){
 cylinder(f,x,z,0,.11,.25,p.metal,12);cylinder(f,x,z,.11,.84,.04,p.metal,8);
 cuboid(f,[x,1,z],[.30,.35,.30],p.light);cuboid(f,[x,1.24,z],[.42,.11,.42],p.wood);
 for(const dx of [-.18,.18])for(const dz of [-.18,.18])limb(f,[x+dx,.80,z+dz],[x+dx,1.22,z+dz],.027,p.wood,4);
}
function books(f:Face[],x:number,z:number,p:Palette){
 cuboid(f,[x,1.02,z],[1.62,2.04,.42],p.wood);
 for(let row=0;row<3;row++){
  const y=.31+row*.59;cuboid(f,[x,y,z+.25],[1.53,.055,.50],p.floor);
  for(let i=0;i<6;i++){const h=.24+(i%3)*.07;const cols=["#587e70","#9e785e","#c7b989","#738ba2","#6b625a","#9b696d"];
   cuboid(f,[x-.58+i*.225,y+.03+h/2,z+.29],[.18,h,.21],cols[(row+i)%cols.length]);
  }
 }
}
export type MotionPhase="idle"|"listening"|"thinking"|"responding"|"speaking";
// WISDOM_AVATAR_DIALOGUE_MOTION: seated speakers and attentive listeners.
type Pose={nod:number;gesture:number;mouth:number;otherGesture:number;lean:number;breath:number;tilt:number};
const rest:Pose={nod:0,gesture:0,mouth:0,otherGesture:0,lean:0,breath:0,tilt:0};
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
export function avatarMotion(phase:MotionPhase,t:number):{user:Pose;mentor:Pose}{
 const time=Math.max(0,Number.isFinite(t)?t:0);
 const wave=(speed:number,offset=0)=>Math.sin(time*speed+offset);
 const pulse=(speed:number,offset=0)=>Math.pow(Math.max(0,wave(speed,offset)),2);
 const soften=(p:Pose,amount:number):Pose=>({nod:p.nod*amount,gesture:p.gesture*amount,mouth:p.mouth*amount,otherGesture:p.otherGesture*amount,lean:p.lean*amount,breath:p.breath*amount,tilt:p.tilt*amount});
 const listener=(offset:number):Pose=>({
  nod:.14*pulse(1.9,offset)+.055*pulse(3.8,offset+.5),gesture:.035*pulse(1.15,offset),
  otherGesture:.022*pulse(1.7,offset),lean:.065+.025*wave(1.1,offset),
  breath:.009*wave(2,offset),tilt:.045*wave(.85,offset),mouth:0
 });
 const speaker=(offset:number,voiced:boolean):Pose=>({
  nod:.065*wave(2.9,offset)+.04*pulse(4.1,offset),
  gesture:.13+.25*pulse(2.0,offset)+.035*wave(4.5,offset),
  otherGesture:.045+.19*pulse(1.7,offset+1.8),
  lean:.08+.035*wave(1.5,offset),breath:.012*wave(2.2,offset),
  tilt:.055*wave(1.4,offset),mouth:voiced?.020+.055*Math.abs(wave(16.5,offset)):.014+.031*Math.abs(wave(12,offset))
 });
 const thinking:Pose={...listener(.8),nod:.095+.055*wave(1.3),gesture:.065*pulse(1.4),otherGesture:.012,lean:.03,tilt:.075*wave(.7),mouth:0};
 if(phase==="idle")return {user:rest,mentor:rest};
 // Text submission initially shows the user's question, then both settle into reflection.
 // Audio recognition and read-aloud are driven by actual browser voice phase, not phoneme detection.
 let user:Pose,mentor:Pose;
 if(phase==="listening"){user=speaker(.4,true);mentor=listener(1.2);}
 else if(phase==="thinking"){
  const asking=clamp01((1.65-time)/.55);user=asking>0?soften(speaker(.55,false),asking):listener(.2);mentor=thinking;
 }else{user=listener(.65);mentor=speaker(1.15,phase==="speaking");}
 const ease=clamp01(time/.24);const gain=ease*ease*(3-2*ease);
 return {user:soften(user,gain),mentor:soften(mentor,gain)};
}
function person(f:Face[],spot:Vec3,look:AvatarLook,turn:number,pose:Pose=rest){
 const co=Math.cos(turn),si=Math.sin(turn);
 const at=(x:number,y:number,z:number):Vec3=>{
  const weight=Math.max(0,Math.min(1,(y-.43)/.8)),forward=z+pose.lean*weight;
  return [spot[0]+x*co+forward*si,spot[1]+y+pose.breath*weight,spot[2]-x*si+forward*co];
 };
 const e=(x:number,y:number,z:number,rx:number,ry:number,rz:number,col:string,lat=6,lon=9)=>ellipse(f,at(x,y,z),[rx,ry,rz],col,lat,lon,-Math.PI/2,Math.PI/2,turn);
 const l=(a:Vec3,b:Vec3,r:number,col:string)=>limb(f,at(...a),at(...b),r,col);
 const pants=shade(look.outfit,.56),shoe="#38463f";
 // Seated avatar: knees and feet point towards the center table, hands rest on thighs.
 cylinder(f,spot[0],spot[2],.045,.29,.68,"#c0bb9f",14,.62);
 e(0,.36,0,.39,.18,.29,pants);
 for(const side of [-1,1]){
  l([side*.17,.43,.06],[side*.22,.36,.43],.14,pants);
  e(side*.23,.28,.50,.16,.13,.20,pants);
  e(side*.22,.11,.59,.16,.09,.24,shoe);
 }
 e(0,.80,0,.36,.52,.24,look.outfit,7,12);
 e(0,1.09,.08,.20,.17,.14,shade(look.outfit,1.19));
 l([0,1.08,0],[0,1.31,0],.115,look.skin);
 const headStart=f.length;
 e(0,1.57,0,.27,.34,.255,look.skin,8,12);
 // Hair is a partial cap, with independent length choices.
 ellipse(f,at(0,1.62,-.025),[.295,.34,.28],look.hair,5,12,.05,Math.PI/2,turn);
 if(look.hairStyle==="bob"||look.hairStyle==="long"){
  const len=look.hairStyle==="long"?.36:.22;
  for(const side of [-1,1])e(side*.24,1.53-len*.4,-.04,.095,len,.19,look.hair,5,7);
  e(0,1.51-len*.4,-.18,.25,len,.12,look.hair,5,8);
 }
 if(look.hairStyle==="bun")e(0,1.87,-.17,.14,.13,.13,look.hair,5,8);
 for(const side of [-1,1]){
  e(side*.082,1.59,.239,.027,.025,.02,"#303933",4,6);
  e(side*.278,1.52,0,.05,.07,.045,look.skin,4,6);
 }
 e(0,1.46,.247,.045,.016+pose.mouth,.012,"#916b5a",3,6);
 // Rotate all head polygons (including eyes, hair and mouth) at the neck rather than
 // bobbing the head vertically. Positive pitch bows toward the conversation partner.
 if(pose.nod||pose.tilt){
  const pivot=at(0,1.29,0),cp=Math.cos(pose.nod),sp=Math.sin(pose.nod),ct=Math.cos(pose.tilt),st=Math.sin(pose.tilt);
  for(let i=headStart;i<f.length;i++)f[i].points=f[i].points.map(v=>{
   const dx=v[0]-pivot[0],dy=v[1]-pivot[1],dz=v[2]-pivot[2],x=dx*co-dz*si,z=dx*si+dz*co;
   const yp=dy*cp-z*sp,zp=dy*sp+z*cp;
   const xt=x*ct-yp*st,yt=x*st+yp*ct;
   return [pivot[0]+xt*co+zp*si,pivot[1]+yt,pivot[2]-xt*si+zp*co];
  });
 }
 // Two independent arm gestures with connected elbow, wrist and hand positions.
 for(const side of [-1,1]){
  const lift=side===1?pose.gesture:pose.otherGesture;
  const elbow:Vec3=[side*(.38+lift*.13),.73+lift*.32,.13+lift*.18];
  const wrist:Vec3=[side*(.25+lift*.20),.49+lift,.34+lift*.68];
  l([side*.28,1.06,.01],elbow,.11,look.outfit);
  l(elbow,wrist,.09,look.outfit);
  e(wrist[0],wrist[1]-.02,wrist[2]+.04,.092,.073,.10,look.skin,5,7);
 }
}
export function makeWorld(prefs:RoomPreferences):{faces:Face[];groundCount:number;avatarStart:number}{
 const p=themes[prefs.theme],f:Face[]=[];
 // A floating plinth framed in pale stone or wood; a cutaway space stays visible from every angle.
 cuboid(f,[0,-.25,0],[8.8,.40,6.3],p.edge);
 cuboid(f,[0,-.04,0],[8.6,.10,6.10],p.base);
 if(prefs.theme!=="study"){
  cuboid(f,[0,.00,-2.10],[7.90,.055,1.50],p.water);
  for(let i=0;i<5;i++)ellipse(f,[-2.80+i*1.4,.06,-2.08],[.34,.08,.27],p.floor,3,9);
 }
 // Central floor/deck, board grooves, low mat and table.
 cuboid(f,[0,.03,.35],[6.8,.08,4.2],p.floor);
 for(let i=0;i<13;i++)cuboid(f,[-3.2+i*.52,.076,.35],[.018,.009,4.1],shade(p.wood,1.25));
 cuboid(f,[0,.10,.52],[4.65,.05,2.65],p.cushion);
 const groundCount=f.length;
 cylinder(f,0,.48,.13,.60,.24,p.wood,14,.18);
 cylinder(f,0,.48,.56,.68,.91,p.wood,24);
 cylinder(f,-.32,.56,.69,.79,.10,p.light,12,.13);
 cylinder(f,.32,.47,.69,.79,.10,p.light,12,.13);
 cuboid(f,[.05,.69,.21],[.29,.024,.40],"#eee4cf");
 // Backdrops and landscape are different geometry instead of just color changes.
 if(prefs.theme==="study"){
  books(f,-2.77,-2.30,p);books(f,2.77,-2.30,p);
  cuboid(f,[0,.54,-2.45],[2.3,1.08,.21],p.wall);
  cuboid(f,[0,1.12,-2.40],[2.4,.08,.40],p.wood);
  cuboid(f,[0,1.48,-2.42],[1.35,.76,.09],p.edge);
  cuboid(f,[0,1.48,-2.35],[1.15,.57,.05],p.water);
  tree(f,-3.65,1.65,p,.76);tree(f,3.65,1.65,p,.76);
 }else{
  tree(f,-3.45,-2.23,p,1.16);tree(f,3.45,-2.23,p,1.16);
  tree(f,-3.7,1.85,p,.64);tree(f,3.7,1.85,p,.64);
  for(const x of [-2.0,0,2.0])cuboid(f,[x,.26,-2.85],[1.65,.48,.15],p.wall);
 }
 lamp(f,-3.05,-.95,p);lamp(f,3.05,-.95,p);
 const avatarStart=f.length;
 person(f,avatarSpots.user,prefs.user,.80);person(f,avatarSpots.mentor,prefs.mentor,-.80);
 return {faces:f,groundCount,avatarStart};
}
export function animateWorld(world:ReturnType<typeof makeWorld>,prefs:RoomPreferences,phase:MotionPhase,seconds:number){
 if(phase==="idle")return world;
 const faces=world.faces.slice(0,world.avatarStart),poses=avatarMotion(phase,seconds);
 person(faces,avatarSpots.user,prefs.user,.80,poses.user);
 person(faces,avatarSpots.mentor,prefs.mentor,-.80,poses.mentor);
 return {...world,faces};
}
export type Camera={yaw:number;cx:number;cy:number;scale:number};
export function camera(width:number,height:number,yaw=-.54):Camera{
 return {yaw,cx:width*.5,cy:height*.57,scale:Math.min(width/11.8,height/7.90)};
}
export function project(v:Vec3,c:Camera){
 const co=Math.cos(c.yaw),si=Math.sin(c.yaw),x=v[0]*co-v[2]*si,z=v[0]*si+v[2]*co;
 return {x:c.cx+x*c.scale,y:c.cy+(z*.53-v[1]*.85)*c.scale,depth:z*.85+v[1]*.53};
}
export function projectWorld(world:ReturnType<typeof makeWorld>,c:Camera){
 const rows=world.faces.map(f=>{const pts=f.points.map(v=>project(v,c));return {points:pts,color:f.color,depth:pts.reduce((n,p)=>n+p.depth,0)/pts.length};});
 return [...rows.slice(0,world.groundCount),...rows.slice(world.groundCount).sort((a,b)=>a.depth-b.depth)];
}
export function paintRoom(ctx:CanvasRenderingContext2D,world:ReturnType<typeof makeWorld>,c:Camera,width:number,height:number){
 ctx.clearRect(0,0,width,height);
 for(const face of projectWorld(world,c)){
  ctx.beginPath();face.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=face.color;ctx.fill();
 }
}
