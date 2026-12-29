"""Check the 3D spoken-language scenario: Japanese UI, English answers, independent mic."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=os.environ.get("WISDOM_TEST_URL","http://127.0.0.1:3001")
port=os.environ.get("WISDOM_API_PORT","8001")
requests=[]
def fulfill(r):
    path=r.request.url.split("/",3)[-1].split("?")[0]
    h={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"}
    if r.request.method=="OPTIONS":r.fulfill(status=204,headers=h);return
    if path=="chat":
        requests.append(r.request.post_data_json)
        frames=[{"conversation_id":"language-test"},{"text":"Thank you."},{"done":True,"elapsed_seconds":0.2}]
        r.fulfill(status=200,headers={**h,"Content-Type":"text/event-stream"},body="".join("data: "+json.dumps(x)+"\n\n" for x in frames));return
    data={"language":"ja","answer_language":"en","provider":"ollama","model":"gpt-oss:latest"} if path=="settings" else ([{"id":"ollama","status":"Connected","models":[{"id":"gpt-oss:latest"}]}] if path=="providers" else ({"models":["gpt-oss:latest"]} if path=="ollama/catalog" else []))
    r.fulfill(status=200,headers={**h,"Content-Type":"application/json"},body=json.dumps(data))
with sync_playwright() as pw:
    opts={"headless":True}
    if os.environ.get("WISDOM_CHROME_PATH"):opts["executable_path"]=os.environ["WISDOM_CHROME_PATH"]
    if os.environ.get("WISDOM_CHROME_ARGS"):opts["args"]=json.loads(Path(os.environ["WISDOM_CHROME_ARGS"]).read_text())
    b=pw.chromium.launch(**opts);p=b.new_page(viewport={"width":1366,"height":768},reduced_motion="reduce")
    p.add_init_script("""
      class R{start(){window.rec=this;this.onstart()}stop(){this.onend()}abort(){this.onend()}}
      window.SpeechRecognition=R;
      const s=window.speechSynthesis;Object.defineProperty(s,'getVoices',{value:()=>[{name:'en',lang:'en-US',localService:true}]});
      Object.defineProperty(s,'speak',{value:u=>u.onstart?.()});Object.defineProperty(s,'cancel',{value:()=>{}});
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    """)
    p.route("http://127.0.0.1:"+port+"/**",fulfill)
    p.goto(url,wait_until="domcontentloaded")
    p.wait_for_function("!document.querySelector('.natural-voice-start').disabled && document.querySelector('#ui-language-select').value==='ja'")
    start=p.locator(".natural-voice-start");sel=p.locator(".natural-voice-language select")
    assert sel.input_value()=="follow" and "日本語" in sel.locator("option[value=follow]").inner_text()
    assert p.locator("#answer-language-select").input_value()=="en"
    assert p.locator("#answer-language-select option").last.get_attribute("value")=="ja"
    p.once("dialog",lambda d:d.accept());start.click()
    p.wait_for_function("window.rec?.lang==='ja-JP'")
    p.evaluate("window.rec.onresult({resultIndex:0,results:[{isFinal:true,0:{transcript:'こんにちは'}}]})")
    p.wait_for_function("document.querySelector('.answer-card .content')?.innerText.includes('Thank you')")
    assert requests[0]["content"]=="こんにちは" and requests[0]["answer_language"]=="en"
    start.click()
    p.wait_for_function("!document.querySelector('.natural-voice-language select').disabled")
    sel.select_option("es");assert "日本語" in sel.locator("option[value=follow]").inner_text()
    p.reload()
    p.wait_for_function("document.querySelector('.natural-voice-language select').value==='es'")
    p.locator(".voice-mic").click();p.wait_for_function("window.rec?.lang==='es-ES'")
    p.get_by_role("button",name="音声停止",exact=False).click()
    print("PASS Japanese UI -> ja-JP mic, English answer preserved; explicit Spanish survives reload")
    b.close()
