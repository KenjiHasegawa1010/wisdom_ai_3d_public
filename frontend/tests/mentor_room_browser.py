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
    page=browser.new_page(viewport={"width":1680,"height":1000},device_scale_factor=1)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    # Real Chromium UI exercising synthetic browser speech API events; no microphone or actual recording.
    page.add_init_script("""
    window.voiceEvents=[]; window.liveFixture=false; window.micCount=0; window.voiceReplyEnds=false;
    class TestRecognition {
      start(){window.voiceEvents.push('mic-start');window.voiceEvents.push('locale:'+this.lang);this.onstart();if(window.liveFixture){const n=++window.micCount;if(n>2){setTimeout(()=>this.onend(),120);return;}setTimeout(()=>{this.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:n===1?'Hola':'Gracias'}}]});},120);return;}setTimeout(()=>{this.onresult({resultIndex:0,results:[{isFinal:false,0:{transcript:'仕事'}}]});},70);window.manualFinish=()=>{this.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'仕事をする目的は何でしょう？'}}]});this.onend();}}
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
    page.goto(url)
    page.get_by_role("button",name="3D対話",exact=True).wait_for()
    page.wait_for_function("document.querySelector('.room-stage canvas').getContext('2d').getImageData(0,0,document.querySelector('.room-stage canvas').width,document.querySelector('.room-stage canvas').height).data.some((v,i)=>i%4===3&&v>0)")
    page.wait_for_function("document.querySelector('.answer-settings select').value === 'ollama'")
    # Canvas geometry, orbit, selectable rooms, and local-only appearance.
    canvas=page.locator(".room-stage canvas")
    garden=canvas.evaluate("c=>c.toDataURL()")
    page.get_by_role("button",name="右に回転").click()
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=garden)
    page.get_by_role("button",name="視点リセット").click()
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()===v",arg=garden)
    page.get_by_role("button",name="近づく").click()
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=garden)
    zoomed=canvas.evaluate("c=>c.toDataURL()")
    assert page.get_by_role("button",name="全体",exact=True).get_attribute("aria-pressed")=="true"
    page.get_by_role("button",name="視点リセット").click()
    page.get_by_role("button",name="近づく",exact=True).wait_for()
    assert page.get_by_role("button",name="近づく",exact=True).get_attribute("aria-pressed")=="false"
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=zoomed)
    page.get_by_role("button",name="知の書斎").click()
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=garden)
    page.get_by_role("button",name="月明かりの庭").click()
    assert page.locator(".scene-night").is_visible()
    page.get_by_role("button",name="静かな庭").click()
    page.get_by_role("button",name="アバター設定").click()
    page.get_by_role("textbox",name="メンターの名前").fill("Khalid")
    page.get_by_role("textbox",name="メンターの名前").blur()
    page.get_by_role("textbox",name="あなたの名前").fill("Kenji")
    page.get_by_role("textbox",name="あなたの名前").blur()
    assert "Khalid" in page.locator(".mentor-person").inner_text()
    assert "Kenji" in page.locator(".user-person").inner_text()
    page.locator("#room-appearance fieldset").first.locator("select").select_option("long")
    page.get_by_role("button",name="アバター設定").click()
    page.locator(".mentor-person").click()
    assert page.locator("textarea").evaluate("el=>document.activeElement===el")
    # Groq is selectable without changing the 3D conversation workflow.
    page.locator(".answer-settings select").nth(0).select_option("groq")
    page.locator(".answer-settings select").nth(1).select_option("openai/gpt-oss-20b")
    assert page.get_by_text("Groqへ直接接続します。",exact=False).is_visible()
    assert page.evaluate("window.voiceEvents.length") == 0
    assert page.locator(".mentor-room textarea").is_visible()
    page.get_by_role("button",name="音声入力",exact=False).click()
    page.wait_for_function("document.querySelector('.room-stage').dataset.motion === 'listening'")
    page.evaluate("window.manualFinish()")
    page.wait_for_function("document.querySelector('textarea').value.includes('仕事をする目的')")
    assert len(requests)==0  # user explicitly confirms the recognized draft
    page.get_by_role("button",name="自動読み上げ OFF",exact=False).click()
    # WISDOM_3D_ANSWER_STYLE_V1
    modes=page.locator(".live-mode button")
    assert modes.count()==2
    assert modes.nth(0).inner_text()=="詳しく"
    assert modes.nth(1).inner_text()=="対話"
    assert modes.nth(0).get_attribute("aria-pressed")=="true"
    modes.nth(1).click()
    assert modes.nth(1).get_attribute("aria-pressed")=="true"
    # One real submit and one synthetic model reply; conversation style is explicit.

    page.locator("button.send").click()
    page.get_by_text("自分が大切にしたいことを、日々の行動に結びつけてみましょう。",exact=True).last.wait_for()
    assert len(requests)==1
    assert set(requests[0]) - {"personal_knowledge"} =={"conversation_id","content","provider","model","mode","tone","answer_language","web_search","continue_response","dialogue_style"}
    assert not requests[0].get("personal_knowledge",False)
    assert requests[0]["provider"]=="groq" and requests[0]["model"]=="openai/gpt-oss-20b"
    assert requests[0]["dialogue_style"]=="conversation"
    assert requests[0]["content"]=="仕事をする目的は何でしょう？"
    assert "自分が大切" in page.locator(".room-speech").inner_text()
    assert page.locator(".mentor-person").get_attribute("class").endswith("speaking")
    assert "Khalid" in page.locator(".answer-meta").inner_text()
    page.wait_for_function("document.querySelector('.room-stage').dataset.motion === 'speaking'")
    assert page.evaluate("window.voiceEvents.includes('speak:local')") and not page.evaluate("window.voiceEvents.includes('speak:remote')")
    a=canvas.evaluate("c=>c.toDataURL()")
    page.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=a)
    page.get_by_role("button",name="音声停止",exact=False).click()
    assert page.evaluate("window.voiceEvents.includes('cancel')")
    page.wait_for_function("document.querySelector('.room-stage').dataset.motion === 'idle'")
    # Traditional chat uses the same conversation without sending again.
    page.get_by_role("button",name="通常チャット",exact=True).click()
    assert page.locator(".mentor-room").count()==0
    assert page.locator(".answer-card").is_visible()
    page.get_by_role("button",name="3D対話",exact=True).click()
    assert page.locator(".mentor-room").is_visible()
    assert len(requests)==1
    # Display names are never sent to backend settings or chat.
    assert not any("Kenji" in json.dumps(x) or "Khalid" in json.dumps(x) for x in requests+saved)
    shot=os.environ.get("WISDOM_SCREENSHOT")
    if shot:
        page.screenshot(path=shot)
    page.reload()
    page.get_by_role("button",name="3D対話",exact=True).wait_for()
    page.wait_for_function("document.querySelector('.mentor-person').innerText.includes('Khalid')")
    assert "Kenji" in page.locator(".user-person").inner_text()
    page.wait_for_function("document.querySelector('.answer-settings select').value === 'groq'")
    # Mobile: panel, buttons and canvas stay in the viewport.
    page.set_viewport_size({"width":390,"height":844})
    page.wait_for_timeout(200)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
    assert page.locator(".mentor-room").is_visible()
    assert page.locator(".room-stage").evaluate("el=>el.getBoundingClientRect().right<=innerWidth+1")
    # Live mode: explicit opt-in, independent input language, automatic consecutive turns,
    # no overlap between recognition and playback, auto-stop on empty result and navigation.
    page.emulate_media(reduced_motion="reduce")
    page.set_viewport_size({"width":1366,"height":768})
    page.locator(".natural-voice-language select").select_option("es")
    page.evaluate("window.liveFixture=true;window.voiceReplyEnds=true;window.micCount=0;window.voiceEvents=[]")
    page.once("dialog",lambda d:d.dismiss())
    page.locator(".natural-voice-start").click()
    assert page.evaluate("window.voiceEvents.length")==0
    page.once("dialog",lambda d:d.accept())
    page.locator(".natural-voice-start").click()
    page.wait_for_function("window.micCount===3 && document.querySelector('.natural-voice-start').getAttribute('aria-pressed')==='false'",timeout=60000)
    assert len(requests)==3,requests
    assert [r["content"] for r in requests[-2:]]==["Hola","Gracias"]
    assert all(r["answer_language"]=="es" and r["dialogue_style"]=="conversation" for r in requests[-2:])
    events=page.evaluate("window.voiceEvents")
    assert events.count("mic-start")==3 and events.count("locale:es-ES")==3
    spoken=[i for i,e in enumerate(events) if e=="speak:local-es"]
    micros=[i for i,e in enumerate(events) if e=="mic-start"]
    assert len(spoken)>=2 and micros[0]<spoken[0]<micros[1]<spoken[-1]<micros[2],events
    assert page.locator(".live-mode button").first.get_attribute("aria-pressed")=="true"
    page.evaluate("window.micCount=0;window.voiceEvents=[]")
    page.once("dialog",lambda d:d.accept())
    page.locator(".natural-voice-start").click()
    page.keyboard.press("Escape")
    page.wait_for_timeout(500)
    assert len(requests)==3
    assert page.locator(".natural-voice-start").get_attribute("aria-pressed")=="false"
    assert page.locator(".natural-voice-start").is_visible()
    assert page.locator(".mentor-room").evaluate("el=>el.getBoundingClientRect().bottom<=innerHeight+1")
    assert not errors,errors
    browser.close()
print("PASS: real Chromium UI — 3D geometry, synthetic microphone draft, explicit send, Groq SSE reply, local-only speech, animation, stop, history, mobile")
