<!-- wisdom-ai-current-docs:start -->
# Wisdom AI current usage guide

Documentation refresh: 2026-12-29 (detected installed functionality).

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

## Start or switch editions on Windows
Folder: wisdom_ai_3d_public. Desktop icon: Wisdom AI 3D Public.

Install Python 3.12 or later, Node.js 24 and Ollama if using local models. Open PowerShell in this edition's folder:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-WisdomAI.ps1

To create its own desktop shortcut, run the separately supplied Create_WisdomAI_Public_3D_DesktopShortcut.ps1 on Windows. It is not bundled in the project unless separately placed there. Classic and 3D editions share ports within each original/public family. Finish the active conversation and press Enter in the earlier launcher window to stop it before switching. Smart shortcuts prompt before stopping recognized Wisdom AI processes; unrelated applications are left running. Logs: %LOCALAPPDATA%\WisdomAI\logs.

## Choose a model
- Ollama: local inference with no cloud API charge; memory, disk, electricity and processing time are still required.
- OpenRouter: unified gateway for comparing many models/providers. Free model quotas, prices and availability vary.
- Groq: direct GroqCloud API, separate from OpenRouter. Set GROQ_API_KEY in the existing .env file and restart. Use an available chat model from the catalog (such as GPT-OSS 20B/120B if offered); check current account limits and pricing.
- Other cloud services: choose an available provider and model with your own API key and account access.

For cloud AI use, keep the existing .env; copy .env.example only if .env does not exist. Never put real keys into README, chat or GitHub. Restart and check connections after configuration changes. Standard normally makes one generation call; Deep Thinking additionally requests an analysis. Speed, cost, quotas and quality vary by model and use. Opt-in web search sends up to the first 300 characters of a question to OpenAlex and Wikipedia; avoid confidential data.

## Languages and Knowledge
The display language menu offers English, Spanish, French, German, Simplified Chinese, Portuguese, Arabic, Korean, Vietnamese, Indonesian, Thai, Traditional Chinese and Japanese. English is the initial default; a saved preference is restored. Bundled draft UI dictionaries require no translation API. Added languages have machine-based translations with adjusted core terminology; some untranslated UI can remain in English.

The independent answer-language menu offers Auto or 13 languages. Auto asks the model to follow the typed question's language; during voice conversation it follows voice settings. Actual output depends on the LLM.

Existing Knowledge and conversation text stay unchanged; the reference library remains bilingual. UI language selection does not translate original records. Web retrieval remains primarily English/Japanese under the existing search implementation.

## Connection checks
- Start Ollama locally and use `ollama list` to check installed models. The default local endpoint is http://127.0.0.1:11434. If disconnected, restart Ollama and Wisdom AI and refresh the connection check.
- OpenRouter, Groq and other cloud services are optional. No .env file or cloud key is required for Ollama-only use; Not Configured is expected for unused cloud providers.
- Each edition reads its own project-root .env and launch environment. Original keys are not automatically copied into public editions. Users who choose cloud services configure their own keys locally. Never publish .env in releases or GitHub.

## My Knowledge
Open My Knowledge in the left sidebar or AI and answer settings, then Add knowledge. Enter a title, original text, optional language, keywords and source, or import UTF-8 TXT/Markdown. Search, edit or delete saved entries; disable Use in answers to keep an entry out of retrieval. Up to 250 notes per installation and 50,000 characters per note. PDF, Word, images and URLs are not automatically imported or fetched.

Original text is not translated. Retrieval uses lexical Unicode words and character sequences, not cross-language semantic embeddings. Add keywords in the language you ask questions in. The UI supports 13 languages.

Use my Knowledge in chat starts OFF and resets when switching providers. Enable it to provide relevant excerpts (up to three excerpts, 1,000 characters each) to the selected model. Cloud providers receive those excerpts. Turning the option off or deleting a note does not erase prior replies or data already sent.

Saving, importing and searching notes does not call an AI API. A per-OS-user and per-installation database lives outside the Git project at `~/.wisdom-ai/personal-knowledge/<installation>/records.sqlite3` (under the Windows user profile). No app encryption or authentication is provided. Use your normal local backups. Editions do not automatically share or synchronize private notes. Keep the previous database if moving or renaming the installation; migrate deliberately. Built-in records.json, conversation history and personal Knowledge are separate.

[Personal Knowledge guide](personal-knowledge.md)

## 3D dialogue
Choose a reflection garden, quiet study or moonlit garden. Switch to Classic chat without changing conversation or AI settings. Click an avatar nameplate to focus the draft, customize names and appearance, and drag/use arrow keys or camera buttons to orbit and zoom. Canvas renders the scene on the device; avatar preferences remain local to the browser and are not sent to AI.
Viewport-aware layout keeps the scene and composer visible, with long replies scrolling inside the transcript. Very small or highly zoomed screens may still need scrolling.
The six enlarged starter cards populate the question draft; sending remains explicit.
Detailed (left) / Dialogue (right). Initial selection: Detailed. Wider buttons emphasize the selected style. Answer style is independent of Standard/Deep Thinking.

Manual microphone input creates a draft for review. See the current voice guide for the detected automatic conversation and playback features. See the [voice dialogue guide](live-dialogue.md) for controls, privacy and recovery.

## Voice controls



Use Speak to dictate a draft; review it before sending. Listen to reply plays an available local voice.

Choose Spoken language before starting. It defaults to the interface, independently of answer language.

Explicitly start voice conversation to submit finalized speech to the selected AI and listen again after playback. End the session or press Esc to stop; hiding the tab stops listening.

Wait approximately 2 seconds of silence or unchanged transcription. Finish speaking can finalize sooner. Early recognizer termination may reopen listening within the same turn; unconfirmed text remains a draft.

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


Check browser microphone permissions, input device, spoken language, output device and OS voice packs. Browser speech recognition may send audio to an external service. Avoid confidential material.

## Privacy and safe use
The local conversation DB is unencrypted. There is no authentication or enforced spending cap. Keep the app on localhost. Cloud services receive sent conversation content; check sources and seek qualified advice for medical, legal or financial decisions. Never publish .env, conversation databases, logs or private Knowledge.
This is a public edition; independently review files and rights before publishing.

## Development checks
Use synthetic responses in tests; do not use actual provider keys.

    cd backend
    .\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
    .\.venv\Scripts\python.exe -m pytest -q
    cd ..\frontend
    npm.cmd ci
    npm.cmd run typecheck
    npm.cmd run lint -- --quiet
    npm.cmd run build
    npm.cmd test
    node --test tests/mentor_world.test.mjs tests/voice_dialogue.test.mjs

Optional Chromium integration: set WISDOM_TEST_URL / WISDOM_API_PORT for this edition and run python tests/mentor_room_browser.py from frontend. It uses a simulated backend.

Additional synthetic browser tests (run from frontend; no physical mic, audio or real LLM API):

    $env:WISDOM_TEST_URL='http://127.0.0.1:3001'
    $env:WISDOM_API_PORT='8001'
    py -3 tests/mentor_room_browser.py
    py -3 tests/natural_voice_modes_browser.py
    py -3 tests/avatar_dialogue_browser.py
    py -3 tests/spoken_language_independence_browser.py
    py -3 tests/patient_voice_browser.py
<!-- wisdom-ai-current-docs:end -->
