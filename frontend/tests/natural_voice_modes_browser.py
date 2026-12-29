"""Optional browser integration test: synthetic backend, no real model or API usage."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright
import time

url=os.environ.get("WISDOM_TEST_URL","http://127.0.0.1:3001")
requests=[]
saved=[]
history=[]
prefs={"language":"ja","answer_language":"auto","tone":"balanced","provider":"ollama","model":"gpt-oss:latest"}
def fulfill(route):
    req=route.request
    path=req.url.split("/",3)[-1];path="/"+path.split("?",1)[0]
    headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, POST, DELETE, OPTIONS","Access-Control-Allow-Headers":"content-type"}
    if req.method=="OPTIONS":
        route.fulfill(status=204,headers=headers);return
    if path=="/settings":
        if req.method=="POST":
            saved.append(req.post_data_json);prefs.update(req.post_data_json)
        data=prefs
    elif path=="/providers":
        data=[{"id":"ollama","status":"Connected","models":[{"id":"gpt-oss:latest","name":"GPT-OSS local demo"}]},{"id":"openrouter","status":"Configured","models":[{"id":"openrouter/free","free":True}]},{"id":"groq","status":"Connected","setup_key":"GROQ_API_KEY","models":[{"id":"openai/gpt-oss-20b"},{"id":"openai/gpt-oss-120b"}]}]
    elif path=="/ollama/catalog":data={"models":["gpt-oss:latest"]}
    elif path=="/web-search/status":data={"configured":False}
    elif path=="/conversations":data=history
    elif path=="/conversations/test-room":
        data=[{"role":"user","content":"仕事をする目的は何でしょう？"},{"role":"assistant","content":"自分が大切にしたいことを、日々の行動に結びつけてみましょう。","complete":True}]
    elif path=="/chat":
        body=req.post_data_json;requests.append(body)
        history[:]=[{"id":"test-room","title":"仕事をする目的"}]
        events=[{"conversation_id":"test-room"},{"text":"自分が大切にしたいことを、日々の行動に結びつけてみましょう。"},{"done":True,"elapsed_seconds":0.3}]
        route.fulfill(status=200,headers={**headers,"Content-Type":"text/event-stream; charset=utf-8"},body="".join("data: "+json.dumps(e,ensure_ascii=False)+"\n\n" for e in events));return
    else:data=[]
    route.fulfill(status=200,headers={**headers,"Content-Type":"application/json; charset=utf-8"},body=json.dumps(data,ensure_ascii=False))
with sync_playwright() as p:
    kwargs={"headless":True}
    if os.environ.get("WISDOM_CHROME_PATH"):
        kwargs["executable_path"]=os.environ["WISDOM_CHROME_PATH"]
    if os.environ.get("WISDOM_CHROME_ARGS"):
        kwargs["args"]=json.loads(Path(os.environ["WISDOM_CHROME_ARGS"]).read_text())
    browser=p.chromium.launch(**kwargs)
    page=browser.new_page(viewport={"width":1680,"height":1000},device_scale_factor=1,reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    # Real Chromium UI exercising synthetic browser speech API events; no microphone or actual recording.
    page.add_init_script("""
    window.voiceEvents=[]; window.liveFixture=false; window.micCount=0; window.voiceReplyEnds=false;
    class TestRecognition {
      start(){window.voiceEvents.push('mic-start');window.voiceEvents.push('locale:'+this.lang);this.onstart();if(window.liveFixture){const n=++window.micCount;if(window.holdLive){window.finishHeld=()=>{this.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'Do not send'}}]});this.onend();};return;}if(n>2){setTimeout(()=>this.onend(),120);return;}setTimeout(()=>{this.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:n===1?'Hola':'Gracias'}}]});},120);return;}setTimeout(()=>{this.onresult({resultIndex:0,results:[{isFinal:false,0:{transcript:'仕事'}}]});},70);window.manualFinish=()=>{this.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'仕事をする目的は何でしょう？'}}]});this.onend();}}
      stop(){this.onend()} abort(){window.voiceEvents.push('abort');this.onend()}
    }
    window.SpeechRecognition=TestRecognition;
    const synth=window.speechSynthesis;
    Object.defineProperty(synth,'getVoices',{value:()=>[{name:'remote',lang:'ja-JP',localService:false},{name:'local',lang:'ja-JP',localService:true},{name:'local-es',lang:'es-ES',localService:true}]});
    Object.defineProperty(synth,'speak',{value:u=>{window.voiceEvents.push('speak:'+u.voice.name);setTimeout(()=>{u.onstart?.();if(window.voiceReplyEnds)setTimeout(()=>u.onend?.(),80);},10)}});
    Object.defineProperty(synth,'cancel',{value:()=>window.voiceEvents.push('cancel')});
    window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
    """)
    page.route("http://127.0.0.1:"+os.environ.get("WISDOM_API_PORT","8001")+"/**",fulfill)

    page.set_default_timeout(30000)
    page.goto(url,wait_until="domcontentloaded")
    page.locator(".voice-hub").wait_for()
    page.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
    page.locator("#ui-language-select").select_option("en")
    page.locator(".natural-voice-language select").select_option("es")
    assert page.locator(".natural-voice-start").count()==1
    assert page.locator(".voice-hub").bounding_box()["y"]<page.locator(".room-stage").bounding_box()["y"]
    print("3D voice hub in top position",flush=True)
    if os.environ.get("WISDOM_VOICE_PREVIEW"):page.screenshot(path=os.environ["WISDOM_VOICE_PREVIEW"])
    def run_session():
        count=len(requests)
        page.evaluate("window.liveFixture=true;window.voiceReplyEnds=true;window.holdLive=false;window.micCount=0;window.voiceEvents=[]")
        page.once("dialog",lambda d:d.dismiss())
        page.locator(".natural-voice-start").click()
        assert page.evaluate("window.voiceEvents.length")==0
        page.once("dialog",lambda d:d.accept())
        page.locator(".natural-voice-start").click()
        page.wait_for_function("window.micCount===3 && document.querySelector('.natural-voice-start').getAttribute('aria-pressed')==='false'",timeout=60000)
        assert len(requests)==count+2,requests
        assert [r["content"] for r in requests[-2:]]==["Hola","Gracias"]
        assert all(r["answer_language"]=="es" and r["dialogue_style"]=="conversation" for r in requests[-2:])
        events=page.evaluate("window.voiceEvents")
        spoken=[i for i,e in enumerate(events) if e=="speak:local-es"]
        mics=[i for i,e in enumerate(events) if e=="mic-start"]
        assert len(mics)==3 and len(spoken)>=2 and mics[0]<spoken[0]<mics[1]<spoken[-1]<mics[2],events
    run_session()
    assert page.locator(".live-mode button").first.get_attribute("aria-pressed")=="true"
    print("3D voice session PASS",flush=True)
    page.get_by_role("button",name="Classic chat",exact=True).click()
    assert page.locator(".mentor-room").count()==0
    assert page.locator(".voice-hub").is_visible() and page.locator(".natural-voice-start").count()==1
    assert page.locator(".dialogue-column>.voice-hub + .composer").count()==1
    assert page.locator(".voice-hub").bounding_box()["y"]>page.locator(".dialogue-scroll").bounding_box()["y"]
    assert page.locator(".voice-hub").bounding_box()["y"]<page.locator(".composer").bounding_box()["y"]
    assert page.locator(".natural-voice-language select").input_value()=="es"
    run_session()
    assert requests[-1]["conversation_id"]=="test-room"
    print("Classic voice session PASS",flush=True)
    # Manual dictation remains review-before-send in Classic; text uses Detailed.
    page.evaluate("window.liveFixture=false;window.voiceEvents=[]")
    before=len(requests)
    page.locator(".voice-mic").click()
    page.wait_for_function("typeof window.manualFinish==='function'")
    page.evaluate("window.manualFinish()")
    page.wait_for_function("document.querySelector('textarea').value.length>0")
    assert len(requests)==before
    page.locator("button.send").click()
    page.wait_for_function("document.querySelector('button.send').disabled===true")
    page.get_by_text("自分が大切にしたいことを、日々の行動に結びつけてみましょう。",exact=True).last.wait_for()
    assert len(requests)==before+1 and requests[-1]["dialogue_style"]=="detailed"
    page.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
    print("Classic manual dictation PASS",flush=True)
    # Switching either view ends session and rejects delayed recognition callbacks.
    for mode in ("3D dialogue","Classic chat"):
        before=len(requests)
        page.evaluate("window.liveFixture=true;window.holdLive=true;window.micCount=0;window.voiceEvents=[];window.finishHeld=undefined")
        page.once("dialog",lambda d:d.accept())
        page.locator(".natural-voice-start").click()
        page.wait_for_function("window.micCount===1&&typeof window.finishHeld==='function'")
        page.get_by_role("button",name=mode,exact=True).click()
        page.evaluate("window.finishHeld()")
        page.wait_for_timeout(200)
        assert len(requests)==before
        assert page.locator(".natural-voice-start").get_attribute("aria-pressed")=="false"
    print("Both view switches stop the session PASS",flush=True)
    for w,h in [(1920,950),(1366,768),(390,844)]:
        page.set_viewport_size({"width":w,"height":h})
        for presentation in ("3D dialogue","Classic chat"):
            page.get_by_role("button",name=presentation,exact=True).click()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            for selector in (".natural-voice-start",".voice-mic","button.send"):
                box=page.locator(selector).bounding_box()
                assert box and box["y"]>=0 and box["y"]+box["height"]<=h+1,(w,h,presentation,selector,box)
            if presentation=="3D dialogue":
                box=page.locator(".room-stage").bounding_box()
                assert box and box["height"]>60,(w,h,box)
        print(f"Layout PASS {w}x{h}",flush=True)
    assert not errors,errors
    browser.close()
print("PASS: view-specific voice hub, automatic voice conversation in both 3D and Classic Chat, manual dictation, view change safety, responsive layout",flush=True)
