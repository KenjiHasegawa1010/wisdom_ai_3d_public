"""Browser motion regression using synthetic speech and model responses, no API usage."""
import asyncio, json, os
from pathlib import Path
from playwright.async_api import async_playwright
url=os.environ.get("WISDOM_TEST_URL","http://127.0.0.1:3001")
port=os.environ.get("WISDOM_API_PORT","8001")
async def main():
    async with async_playwright() as pw:
        kwargs={"headless":True}
        if os.environ.get("WISDOM_CHROME_PATH"):kwargs["executable_path"]=os.environ["WISDOM_CHROME_PATH"]
        if os.environ.get("WISDOM_CHROME_ARGS"):kwargs["args"]=json.loads(Path(os.environ["WISDOM_CHROME_ARGS"]).read_text())
        b=await pw.chromium.launch(**kwargs)
        p=await b.new_page(viewport={"width":1366,"height":768},device_scale_factor=1)
        errors=[];requests=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        await p.add_init_script("""
        class MockRecognition{
         start(){this.onstart()}
         stop(){this.onend()}
         abort(){this.onend()}
        }
        window.SpeechRecognition=MockRecognition;
        const synth=window.speechSynthesis;
        Object.defineProperty(synth,'getVoices',{value:()=>[{name:'Local English',lang:'en-US',localService:true}]});
        Object.defineProperty(synth,'speak',{value:u=>{u.onstart?.()}});
        Object.defineProperty(synth,'cancel',{value:()=>{}});
        window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};
        """)
        async def fulfill(r):
            path=r.request.url.split("/",3)[-1].split("?")[0]
            headers={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"}
            if r.request.method=="OPTIONS":
                await r.fulfill(status=204,headers=headers);return
            if path=="chat":
                requests.append(r.request.post_data_json)
                await asyncio.sleep(2.2)
                events=[{"conversation_id":"motion-fixture"},{"text":"Consider what matters most to you."},{"done":True,"elapsed_seconds":2.2}]
                await r.fulfill(status=200,headers={**headers,"Content-Type":"text/event-stream"},body="".join("data: "+json.dumps(e)+"\n\n" for e in events));return
            data={"language":"en","answer_language":"en","provider":"ollama","model":"gpt-oss:latest"} if path=="settings" else ([{"id":"ollama","status":"Connected","models":[{"id":"gpt-oss:latest"}]}] if path=="providers" else ({"models":["gpt-oss:latest"]} if path=="ollama/catalog" else []))
            await r.fulfill(status=200,headers={**headers,"Content-Type":"application/json"},body=json.dumps(data))
        await p.route("http://127.0.0.1:"+port+"/**",fulfill)
        await p.goto(url,wait_until="domcontentloaded")
        await p.locator(".room-stage").wait_for()
        await p.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
        canvas=p.locator(".room-stage canvas")
        async def phase(name):
            await p.wait_for_function("(m)=>document.querySelector('.room-stage')?.dataset.motion===m",arg=name)
        async def moves():
            first=await canvas.evaluate("c=>c.toDataURL()")
            await p.wait_for_function("(v)=>document.querySelector('.room-stage canvas').toDataURL()!==v",arg=first,timeout=10000)
        await p.locator(".voice-mic").click()
        await phase("listening");await moves()
        await p.get_by_role("button",name="Stop audio",exact=False).click()
        await phase("idle")
        assert len(requests)==0
        await p.locator("textarea").fill("What matters most?")
        await p.locator("button.send").click()
        await phase("thinking");await moves()
        await p.get_by_text("Consider what matters most to you.",exact=True).last.wait_for()
        await p.wait_for_function("!document.querySelector('.natural-voice-start').disabled")
        assert len(requests)==1
        await p.get_by_role("button",name="Listen to reply",exact=True).click()
        await phase("speaking");await moves()
        await p.get_by_role("button",name="Stop audio",exact=False).click();await phase("idle")
        await p.emulate_media(reduced_motion="reduce")
        await p.locator(".voice-mic").click();await phase("listening")
        first=await canvas.evaluate("c=>c.toDataURL()")
        await p.wait_for_timeout(400)
        assert first==await canvas.evaluate("c=>c.toDataURL()")
        await p.get_by_role("button",name="Stop audio",exact=False).click()
        await p.get_by_role("button",name="Classic chat",exact=True).click()
        assert await p.locator(".room-stage").count()==0 and len(requests)==1
        assert not errors,errors
        await b.close()
    print("PASS: canvas moves for voice listening, text thinking and speech playback; reduced motion and Classic Chat preserved")
if __name__=="__main__":asyncio.run(main())
