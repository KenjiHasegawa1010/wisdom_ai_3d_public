"""Exercise the real provider adapter and app endpoints with synthetic HTTP."""
import json
import httpx
import pytest
from fastapi.testclient import TestClient
from app import main
from app.gateway import PROVIDERS, MAX_OUTPUT_TOKENS

MODEL = "openai/gpt-oss-20b"

@pytest.fixture
def harness(tmp_path, monkeypatch):
    monkeypatch.setattr(main, "DB", tmp_path / "test.db")
    for p in PROVIDERS.values():
        if p.key_env:
            monkeypatch.delenv(p.key_env, raising=False)
    monkeypatch.setenv("GROQ_API_KEY", "groq-test-secret")
    calls = []
    state = {"status": 200, "finish": "stop"}
    def handle(request):
        if request.url.host == "127.0.0.1":
            return httpx.Response(200, json={"models":[]})
        assert request.url.host == "api.groq.com"
        assert request.headers["Authorization"] == "Bearer groq-test-secret"
        if state["status"] != 200:
            return httpx.Response(state["status"], text="groq-test-secret")
        if request.method == "GET":
            assert request.url.path == "/openai/v1/models"
            return httpx.Response(200, json={"data":[
                {"id": MODEL, "active": True, "context_window":131072},
                {"id":"openai/gpt-oss-120b", "active":False},
                {"id":"whisper-large-v3"}, {"id":"openai/gpt-oss-safeguard-20b"},
                {"id":"llama-3.3-70b-versatile"}]})
        assert request.url.path == "/openai/v1/chat/completions"
        body = json.loads(request.content); calls.append(body)
        assert body["stream"] and body["model"] == MODEL
        assert body["max_completion_tokens"] == MAX_OUTPUT_TOKENS
        assert body["include_reasoning"] is False
        assert "max_tokens" not in body and "tools" not in body
        chunks = [
            {"choices":[{"delta":{"reasoning":"not displayed"}}]},
            {"choices":[{"delta":{"content":"Test answer"}}]},
            {"choices":[{"delta":{},"finish_reason":state["finish"]}],
             "x_groq":{"usage":{"prompt_tokens":30,"completion_tokens":7}}}
        ]
        return httpx.Response(200, text="".join("data: "+json.dumps(c)+"\n\n" for c in chunks)+"data: [DONE]\n\n")
    original = httpx.AsyncClient
    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: original(transport=httpx.MockTransport(handle), **kwargs))
    with TestClient(main.app) as client:
        yield client,calls,state

def test_groq_list_settings_and_chat(harness):
    client,calls,_ = harness
    response = client.get("/providers")
    assert "groq-test-secret" not in response.text
    row = next(x for x in response.json() if x["id"]=="groq")
    assert row["status"]=="Connected" and row["setup_key"]=="GROQ_API_KEY"
    assert [m["id"] for m in row["models"]] == [MODEL, "llama-3.3-70b-versatile"]
    assert not any(m.get("free") for m in row["models"])
    assert client.post("/settings", json={"provider":"groq","model":MODEL}).status_code == 200
    assert client.get("/settings").json()["provider"]=="groq"
    r=client.post("/chat", json={"provider":"groq","model":MODEL,"content":"Hello"})
    frames=[json.loads(line[6:]) for line in r.text.splitlines() if line.startswith("data: ")]
    assert frames[-1]["done"] and len(calls)==1 and calls[0]["reasoning_effort"]=="low"
    assert "not displayed" not in r.text
    history=client.get("/conversations/"+frames[0]["conversation_id"]).json()
    assert history[-1]["provider"]=="groq" and history[-1]["content"]=="Test answer"
    usage=client.get("/usage").json()[0]
    assert usage["provider"]=="groq" and usage["input"]==30 and usage["output"]==7 and usage["cost"] is None
    assert client.post("/chat", json={"provider":"groq","model":"whisper-large-v3","content":"Hello"}).status_code==422

def test_groq_deep_and_truncation(harness):
    client,calls,state=harness
    r=client.post("/chat", json={"provider":"groq","model":MODEL,"content":"Hello","mode":"deep"})
    assert '"done": true' in r.text and len(calls)==2
    assert all(c["reasoning_effort"]=="medium" for c in calls)
    state["finish"]="length"
    r=client.post("/chat", json={"provider":"groq","model":MODEL,"content":"Hello"})
    assert '"truncated": true' in r.text
    assert len(client.get("/usage").json())==3

def test_groq_missing_key_and_api_errors(harness, monkeypatch):
    client,calls,state=harness
    for status,issue in [(401,"auth"),(429,"rate_limit")]:
        state["status"]=status
        r=client.get("/providers")
        row=next(x for x in r.json() if x["id"]=="groq")
        assert row["issue"]==issue and "groq-test-secret" not in r.text
        reply=client.post("/chat", json={"provider":"groq","model":MODEL,"content":"Hi"})
        assert '"error"' in reply.text and "groq-test-secret" not in reply.text
    monkeypatch.delenv("GROQ_API_KEY")
    row=next(x for x in client.get("/providers").json() if x["id"]=="groq")
    assert row["issue"]=="missing_key" and row["setup_key"]=="GROQ_API_KEY"
    assert client.post("/chat",json={"provider":"groq","model":MODEL,"content":"Hi"}).status_code==400
    assert not calls
