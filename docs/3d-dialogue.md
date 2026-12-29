# Wisdom AI — 3D dialogue studio

<!-- wisdom-ai-current-docs:start -->
## Current 3D features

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

[Current usage guide](current-usage.md)

[Voice conversation and troubleshooting](live-dialogue.md)
<!-- wisdom-ai-current-docs:end -->

Face your AI mentor in a reflection garden, quiet study or moonlit garden. Switch between **3D dialogue** and **Classic chat** without changing the conversation or model settings. The avatars highlight the active speaker; the room shows an excerpt of the actual message, and the complete response remains in the transcript.

Drag, use the arrow keys or camera controls to orbit, zoom or reset. Click either avatar's name to focus the question input. Customize both names, hair styles, skin, hair and clothing colors independently.

The low-poly XYZ room is rendered locally with Canvas. There are no extra dependencies, texture downloads or AI requests. Appearance and display names are browser preferences, not inputs to the AI, search services or backend. The existing chat text and provider behavior are unchanged. Voice input and local read-aloud are supported; this is not a human mentor, full-duplex call or immersive VR.

From `frontend`, run `npm run typecheck`, `npm run lint`, `node --test tests/stream.test.mjs tests/mentor_world.test.mjs tests/voice_dialogue.test.mjs`, and `npm run build`. To run the optional browser integration test, start the frontend on localhost:3001 and run `python tests/mentor_room_browser.py` in a Python Playwright environment. The test substitutes a synthetic backend and never accesses real LLM providers.
