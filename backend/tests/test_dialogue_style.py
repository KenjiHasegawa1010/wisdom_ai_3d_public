import json
from fastapi.testclient import TestClient
from app import main
from app.gateway import PROVIDERS

def test_interactive_dialogue_is_opt_in_and_keeps_user_content(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB", tmp_path / "test.db")
    prompts=[]
    async def fake(self, model, messages, *, mode=None, web_context=None):
        prompts.append(messages)
        yield "A helpful reply.", {"input":15,"output":5}
    monkeypatch.setattr(type(PROVIDERS["ollama"]), "stream", fake)
    with TestClient(main.app) as client:
        for style in [None,"conversation","detailed"]:
            payload={"provider":"ollama","model":"test","content":"What matters?"}
            if style:payload["dialogue_style"]=style
            response=client.post("/chat",json=payload)
            frames=[json.loads(line[6:]) for line in response.text.splitlines() if line.startswith("data: ")]
            assert frames[-1]["done"]
            history=client.get("/conversations/"+frames[0]["conversation_id"]).json()
            assert history[0]["content"]=="What matters?"
        assert "across a table" not in prompts[0][0]["content"]
        assert "across a table" in prompts[1][0]["content"]
        assert "across a table" not in prompts[2][0]["content"]
        assert all(m[-1]["content"]=="What matters?" for m in prompts)
        assert client.post("/chat",json={**payload,"dialogue_style":"invalid"}).status_code==422
