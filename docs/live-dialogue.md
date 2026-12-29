# Wisdom AI 3D Voice Conversation Guide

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
