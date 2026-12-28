import {test} from "node:test";
import assert from "node:assert/strict";
import {avatarAnchor,camera,defaultPrefs,makeWorld,normalizePreferences,paintRoom,project,projectWorld} from "../app/mentor-world.ts";
test("local room preference validation and independent avatars",()=>{
 const p=normalizePreferences({theme:"night",mentorName:"  Khalid ",userName:"Kenji",mentor:{outfit:"#9c7161",hairStyle:"long"},user:{outfit:"bad",skin:"#57372f"},presentation:"chat"});
 assert.equal(p.theme,"night");assert.equal(p.mentorName,"Khalid");assert.equal(p.userName,"Kenji");assert.equal(p.mentor.hairStyle,"long");assert.equal(p.user.outfit,defaultPrefs.user.outfit);assert.equal(p.user.skin,"#57372f");assert.equal(p.presentation,"chat");
 assert.deepEqual(normalizePreferences(null),defaultPrefs);
 assert.equal(normalizePreferences({mentorName:"a".repeat(100)}).mentorName.length,28);
});
test("three different 3D environments and independently customizable geometry",()=>{
 const garden=makeWorld(defaultPrefs),study=makeWorld({...defaultPrefs,theme:"study"}),night=makeWorld({...defaultPrefs,theme:"night"});
 assert.ok(garden.faces.length>1000);
 assert.notDeepEqual(garden.faces,study.faces);assert.notDeepEqual(garden.faces,night.faces);
 assert.notDeepEqual(garden.faces,makeWorld({...defaultPrefs,user:{...defaultPrefs.user,hairStyle:"long"}}).faces);
 for(const world of [garden,study,night])for(const face of world.faces){
  assert.match(face.color,/^#[0-9a-f]{6}$/);
  assert.ok(face.points.length>=3&&face.points.every(p=>p.length===3&&p.every(Number.isFinite)));
 }
});
test("real camera projection, orbit and paint calls, including small viewport",()=>{
 const world=makeWorld(defaultPrefs),a=camera(800,650),b=camera(800,650,0.75);
 assert.notDeepEqual(project(avatarAnchor("mentor"),a),project(avatarAnchor("mentor"),b));
 assert.ok(project(avatarAnchor("mentor"),a).x>project(avatarAnchor("user"),a).x);
 assert.equal(projectWorld(world,a).length,world.faces.length);
 let count=0;const ctx={clearRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){count++}};
 paintRoom(ctx,world,camera(340,280),340,280);assert.equal(count,world.faces.length);
});

test("interactive poses move actual avatar geometry only, not the stage",async()=>{
 const {animateWorld,avatarMotion}=await import("../app/mentor-world.ts");
 const base=makeWorld(defaultPrefs);
 assert.equal(animateWorld(base,defaultPrefs,"idle",1),base);
 for(const phase of ["listening","thinking","responding","speaking"]){
  const a=animateWorld(base,defaultPrefs,phase,.1),b=animateWorld(base,defaultPrefs,phase,.5);
  assert.deepEqual(a.faces.slice(0,base.avatarStart),base.faces.slice(0,base.avatarStart));
  assert.notDeepEqual(a.faces,b.faces);
  assert.equal(a.faces.length,base.faces.length);
 }
 assert.equal(avatarMotion("thinking",1).mentor.mouth,0);
 assert.ok(avatarMotion("speaking",1).mentor.mouth>0);
});
