"""Test long pauses, early engine end, explicit submit and cancellation with synthetic speech."""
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
        frames=[{"conversation_id":"patient-test"},{"text":"Thank you."},{"done":True,"elapsed_seconds":0.2}]
        r.fulfill(status=200,headers={**h,"Content-Type":"text/event-stream"},body="".join("data: "+json.dumps(x)+"\n\n" for x in frames));return
    data={"language":"en","answer_language":"en","provider":"ollama","model":"gpt-oss:latest"} if path=="settings" else ([{"id":"ollama","status":"Connected","models":[{"id":"gpt-oss:latest"}]}] if path=="providers" else ({"models":["gpt-oss:latest"]} if path=="ollama/catalog" else []))
    r.fulfill(status=200,headers={**h,"Content-Type":"application/json"},body=json.dumps(data))
with sync_playwright() as pw:
    opts={"headless":True}
    if os.environ.get("WISDOM_CHROME_PATH"):opts["executable_path"]=os.environ["WISDOM_CHROME_PATH"]
    if os.environ.get("WISDOM_CHROME_ARGS"):opts["args"]=json.loads(Path(os.environ["WISDOM_CHROME_ARGS"]).read_text())
    b=pw.chromium.launch(**opts);p=b.new_page(viewport={"width":1366,"height":768},reduced_motion="reduce")
    errors=[];p.on("pageerror",lambda e:errors.append(str(e)))
    p.add_init_script("""
      window.instances=[];window.holdEnd=false;
      class R{
        start(){window.rec=this;window.instances.push(this);this.onstart()}
        stop(){if(!window.holdEnd)this.onend()}
        abort(){this.onend()}
      }
      window.SpeechRecognition=R;
      window.emit=(segments,i=0)=>window.rec.onresult({resultIndex:i,results:segments.map(([transcript,isFinal])=>({isFinal,0:{transcript}}))})
      const s=window.speechSynthesis;Object.defineProperty(s,'getVoices',{value:()=>[{name:'en',lang:'en-US',localService:true}]});
      Object.defineProperty(s,'speak',{value:u=>u.onstart?.()});Object.defineProperty(s,'cancel',{value:()=>{}});
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
    """)
    p.route("http://127.0.0.1:"+port+"/**",fulfill)
    p.goto(url,wait_until="domcontentloaded")
    start=p.locator(".natural-voice-start")
    p.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
    def live():
        p.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
        p.once("dialog",lambda d:d.accept());start.click()
        p.wait_for_function("window.rec?.continuous===true && document.querySelector('.natural-voice-start').getAttribute('aria-pressed')==='true'")
    def received(expected,n):
        p.wait_for_function("document.querySelectorAll('.answer-card .content').length>0 && [...document.querySelectorAll('.user-bubble')].some(e=>e.textContent==="+json.dumps(expected)+")")
        assert len(requests)==n and requests[-1]["content"]==expected, requests
        p.wait_for_function("document.querySelector('.answer-card:last-of-type .content')?.textContent.includes('Thank you')")
        start.click()
    live()
    p.evaluate("rec.onspeechstart();emit([['I wonder',true]]);rec.onspeechend()")
    p.wait_for_timeout(650);assert not requests
    p.evaluate("rec.onspeechstart()")
    p.wait_for_timeout(1200);assert not requests # speech resumes before original deadline, stays open
    p.evaluate("emit([['I wonder',true],['about happiness',true]],1);rec.onspeechend()")
    p.wait_for_timeout(1100);assert not requests
    received("I wonder about happiness",1)
    print("PASS: multiple phrases within one pause window")
    p.locator(".dialogue-toggle button").last.click()
    live()
    previous=p.evaluate("instances.length")
    p.evaluate("emit([['Tell me',true]]);rec.onend()")
    p.wait_for_function("(n)=>instances.length>n",arg=previous)
    p.wait_for_timeout(650);assert len(requests)==1
    p.evaluate("emit([['about meaning',true]])")
    p.wait_for_timeout(1200);assert len(requests)==1
    received("Tell me about meaning",2)
    print("PASS: early engine end restarts inside a single turn in Classic Chat")
    live();p.evaluate("emit([['Finish now',true]])")
    p.get_by_role("button",name="Finish speaking",exact=True).click()
    received("Finish now",3)
    live();p.evaluate("emit([['Do not send',true]])")
    start.click();p.wait_for_timeout(2200);assert len(requests)==3
    print("PASS: manual finish and cancellation")
    live()
    p.evaluate("rec.onspeechstart();emit([['No speech end event',true]])")
    p.wait_for_timeout(950);assert len(requests)==3
    received("No speech end event",4)
    print("PASS: final result sends without a speechend event")
    live()
    p.evaluate("""rec.onspeechstart();emit([['Interim then final',false]]);
      rec.stop=()=>{emit([['Interim then final',true]]);rec.onend()};
      setTimeout(()=>emit([['Interim then final',false]]),500);
      setTimeout(()=>emit([['Interim then final',false]]),1200);
    """)
    p.wait_for_timeout(1000);assert len(requests)==4
    received("Interim then final",5)
    print("PASS: unchanged interim results do not stall finalization")
    live();p.evaluate("emit([['Unconfirmed draft',false]]);rec.onend()")
    p.wait_for_function("document.querySelector('.natural-voice-start').getAttribute('aria-pressed')==='false'")
    assert p.locator("textarea").input_value()=="Unconfirmed draft" and len(requests)==5
    assert not errors,errors
    print("PASS: unconfirmed recognition remains an editable draft")
    b.close()
