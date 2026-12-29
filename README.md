# Wisdom AI 3D Public

A local-first AI conversation app for thinking through questions about work and life. Explore perspectives from philosophy, ethics, and the human sciences, check references, and consider a practical next step.

[日本語版](README.ja.md)


**3D dialogue studio** — meet your AI mentor in a reflection garden, quiet study, or moonlit garden, personalize both avatars, and switch back to classic chat without losing the conversation. [3D dialogue guide](docs/3d-dialogue.md)

<!-- wisdom-ai-current-docs:start -->
## Current installed features

Documentation refresh: 2026-12-29

- **Edition:** Wisdom AI 3D Public (public edition / 3D dialogue and classic chat).
- **Display language:** 13 languages; English initially, saved choice restored.
- **Answer language:** Auto plus 13 languages, independent of display language.
- **AI connections:** Ollama, OpenRouter, Groq, OpenAI, Anthropic, Google Gemini, Sakana AI. Groq is a direct API connection.
- **Local addresses:** http://127.0.0.1:3001 / API http://127.0.0.1:8001
- **Knowledge:** 150 reference records across 19 domains. Existing bilingual material and conversations remain unchanged.
- **3D:** Reflection garden, quiet study and moonlit garden; customizable avatar names/appearance and camera. Shares conversation and model settings with classic chat.
- **Viewport layout:** Scene, input and send controls stay in view; long answers scroll inside the transcript.
- **Starter topics:** Six enlarged cards fill the question draft.
- **My Knowledge:** Add/search/edit/delete original notes or UTF-8 TXT/Markdown in any language. Separate local storage; explicitly opt into chat retrieval.
- **Answer style:** Detailed (left) / Dialogue (right). Initial selection: Detailed. Wider buttons emphasize the selected style. Answer style is independent of Standard/Deep Thinking.
- **Settings:** Additional spacing between tone and My Knowledge controls.
- **Voice input:** Review and edit transcribed text before manual sending; read aloud using supported local voices.
- **Voice conversation:** Explicit opt-in, finalized-turn auto-submit, concise replies, read-aloud and resumed listening.
- **Thinking pause:** About 2 seconds. Failed or unconfirmed recognition remains an editable draft.
- **Spoken language:** Defaults to the interface language, independently of answer language.
- Explicit spoken-language choices persist in the browser.
- Japanese appears last in all three language menus.
- Arabic options use RTL direction.
- **Voice UI:** Above the 3D workspace and immediately above the Classic Chat composer.
- Room heading and description sit inline.
- Six starter cards align with the scene top on wide screens.
- **Avatars:** State-driven conversational gestures and nods; not phoneme-level lip sync.

This section reflects feature-by-feature source inspection for this edition. Undetected features require runtime confirmation. Earlier notes are retained as reference/history.

[Current usage guide](docs/current-usage.md)

[My Knowledge guide](docs/personal-knowledge.md)

[Voice controls guide](docs/live-dialogue.md)

Public 3D: [GitHub](https://github.com/KenjiHasegawa1010/wisdom_ai_3d_public). [Wisdom AI Classic](https://github.com/KenjiHasegawa1010/wisdom_ai) remains separate. Local updates are not necessarily published to GitHub yet.
<!-- wisdom-ai-current-docs:end -->

## What you can do

- Choose display and answer languages independently; continue conversations from local history.
- Explore relevant classical and Japanese thought through automatically retrieved reference explanations.
- Choose a local Ollama model or a supported cloud provider. Standard answers use one generation request. Deep Thinking adds an analysis request before the final answer.
- Optionally search OpenAlex and Wikipedia for web excerpts. Review the linked sources and check important claims yourself.
- Stop generation and delete a conversation after confirmation. You can also copy answers, request a continuation for a truncated answer, and collapse the side panels.

## Start on Windows

1. Install Python 3.12 or newer and Node.js 24. For local AI, install and start [Ollama](https://ollama.com/download/windows).
2. Open PowerShell in this folder and run

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-WisdomAI.ps1
```

The launcher prepares dependencies on first run and opens the browser at http://127.0.0.1:3001. The API runs on port 8001. Keep the launcher window open. Press Enter in that window to stop the services it started.

## Choose an AI service

Open **AI and answer settings**, select a service and model, and use **Check connections** if needed. The chat page explains missing settings, connection errors, and model preparation.

- **Ollama** runs models on your PC without cloud API fees. Choose an installed model, or select a catalog model and use **Download model**. Downloads need disk space; inference uses RAM or GPU memory and electricity. The catalog is curated and does not automatically track the whole Ollama library.
- **Cloud providers** require your own API key and account access. Open `.env` in the project folder (copy `.env.example` only if it does not exist), set the relevant key, and restart Wisdom AI. Examples include `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, and `SAKANA_API_KEY`. Check provider pricing and limits. Sakana AI key validity is checked when a request is made.
- **Groq** connects directly to GroqCloud (not through OpenRouter). Create your own [API key](https://console.groq.com/keys), add `GROQ_API_KEY=...` to the existing `.env`, restart and select Groq. Select a text chat model from the live catalog, such as GPT-OSS 20B or 120B if available. See [Groq models and pricing](https://console.groq.com/docs/models). Quotas and costs depend on your account; Wisdom AI does not label Groq models as free or fabricate costs. Standard and Deep Thinking work in either 3D or traditional chat.

Local models can take time, especially on smaller PCs. Deep Thinking makes an additional generation request and can take longer or cost more with cloud services. AI answers may contain errors or bias.

### Ollama generation and thinking

Ollama requests use a default generation limit of 16,384 tokens per call. To change it, set `OLLAMA_MAX_OUTPUT_TOKENS` in the project’s `.env` file and restart Wisdom AI. Values are bounded to 1,024–65,536. Larger limits may take longer and need more memory. Cloud provider limits are unchanged.

For models named `gpt-oss` (including tags and namespaced variants), Standard requests low thinking effort and Deep Thinking requests medium. Deep Thinking still makes two generation calls. Other Ollama models retain their default thinking behavior. Custom aliases without the GPT-OSS name also retain the default. Use a recent Ollama version that supports named thinking levels. See [Ollama thinking controls](https://docs.ollama.com/capabilities/thinking).

## How answers are presented

Wisdom AI aims to start with a direct takeaway. Simple questions may receive a short answer. More complex consultations may include a few relevant perspectives, the reasons behind a suggestion, important trade-offs, and one to three practical steps. The structure varies with the question.

Relevant classical ideas are connected to present-day situations when useful. Historical teachings, modern applications, research findings, and value judgments may differ. Check the cited work and links when a claim matters. Sources and interpretations can be incomplete or mistaken.

Try asking “How can I give constructive feedback to a colleague?” and then add a constraint such as “We have only ten minutes.” Compare how the suggestions change. For sensitive decisions, seek qualified advice where appropriate.

## Learning and trade-offs

| Strength | What to consider |
| --- | --- |
| Local models can be used without cloud API fees. | Your PC needs enough memory and storage, and uses electricity. Larger models may respond slowly. |
| Comparing models, context, and answer modes can make LLM behavior easier to explore. | Outputs can vary even for the same question. Record the model and settings when comparing results. |
| Classical references can surface different ways to frame a decision. | Check the linked sources and their historical context. AI answers may contain errors or bias. |

Try the same question in Standard and Deep Thinking, then add one constraint such as a limited budget. Compare the suggestions and waiting times. Use nonconfidential examples when trying cloud services or web search.

## Privacy and safe use

Conversations are stored locally without encryption. There is no user login or enforced spending cap. Keep the app on your own PC and do not expose it to a network. Never share `.env`, local databases, or logs.

Cloud requests send conversation content to the selected provider. Optional web search sends up to 300 characters of the question to OpenAlex and Wikipedia. Avoid entering personal or confidential information when using external services.

## Reference library and logo

[The reference library](knowledge/README.md) contains 150 bilingual explanations. Interpretations and suggested applications are distinguished from source passages. Linked editions and translations have their own terms.

The header logo and launcher icon use the same geometric design. Run `python scripts/generate_icon.py` to regenerate the PNG and ICO assets.

## Development and publication

See [contributing](CONTRIBUTING.md) for development commands and [the publication checklist](docs/publication.md) before pushing. GitHub Actions is configured to check the backend and frontend on Windows.

See [security](SECURITY.md) and [licensing and provenance](THIRD_PARTY_NOTICES.md). Project-authored materials are offered under [MIT](LICENSE) to the extent of the contributors' rights. Dependencies and linked editions retain their own terms.

[Changelog](CHANGELOG.md)

### Web search context

When Web search is enabled, Wisdom AI sends up to four 800-character excerpts, two local references and up to eight recent messages (12,000 characters total). For Ollama, the web-request context window defaults to 32,768 tokens. Set OLLAMA_WEB_CONTEXT_TOKENS in .env to 8,192–131,072 and restart Wisdom AI to change it. The output budget for these calls is at most half the context window. Larger windows use more memory. Actual limits depend on the model and Ollama; very long questions can still exceed the window.

<!-- wisdom-ai-knowledge-2026-12:start -->
### Current reference library

- knowledge/records.json: 150 reference records across 19 domains.
- Bilingual descriptions, evidence, definitions, interpretations and applications are distinguished. Source review, publication rights, specialist review and live LLM evaluation are separate.
- UI language changes never translate or rewrite the reference file.
- My Knowledge stores arbitrary-language user notes in a separate local database. It does not modify records.json.
<!-- wisdom-ai-knowledge-2026-12:end -->

<!-- WISDOM_PERSONAL_KNOWLEDGE_V1 -->
## My Knowledge

Add and manage your own notes in any language, and optionally use them in conversations. See the [personal Knowledge guide](docs/personal-knowledge.md).

<!-- WISDOM_PUBLIC_3D_REPOSITORY -->
## Wisdom AI 3D public edition
This is the public 3D edition (`wisdom_ai_3d_public`). See [Wisdom AI Classic](https://github.com/KenjiHasegawa1010/wisdom_ai) for the classic edition. Cloud API keys are configured by each user; never publish personal Knowledge, conversation databases or API keys.

### Natural voice conversation in 3D dialogue and Classic Chat

Choose a spoken language independently, then start a voice conversation with explicit consent. The mentor collects speech with about 2 seconds of waiting, responds in concise dialogue and reads the answer using local voices; the next turn opens after playback. Stop at any time with End voice conversation or Esc. See [live dialogue and privacy](docs/live-dialogue.md). The classic chat and manual dictation remain available.

The 3D edition places voice conversation controls at the top of **3D dialogue** and directly above the text composer in **Classic Chat**. Switching views ends the active voice session; start again explicitly in the new view. [Voice guide](docs/live-dialogue.md).

In 3D dialogue, both avatars gesture, nod and respond to the conversation state, during typed and spoken interaction (procedural animation, not exact lip sync).
