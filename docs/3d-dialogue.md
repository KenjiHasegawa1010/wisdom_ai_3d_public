# Wisdom AI — 3D dialogue studio

<!-- wisdom-ai-current-docs:start -->
## Current 3D features

- **Edition:** Wisdom AI Public 3D (public edition / 3D dialogue and classic chat).
- **Display language:** 13 languages; English initially, saved choice restored.
- **Answer language:** Auto plus 13 languages, independent of display language.
- **AI connections:** Ollama, OpenRouter, Groq, OpenAI, Anthropic, Google Gemini, Sakana AI. Groq is a direct API connection.
- **Local addresses:** http://127.0.0.1:3001 / API http://127.0.0.1:8001
- **Knowledge:** 150 reference records across 19 domains. Existing bilingual material and conversations remain unchanged.
- **3D:** Reflection garden, quiet study and moonlit garden; customizable avatar names/appearance and camera. Shares conversation and model settings with classic chat.
- **Live dialogue:** Selectable answer style, explicit microphone input, reviewable draft, optional local-device read-aloud.
- **Viewport layout:** Scene, input and send controls stay in view; long answers scroll inside the transcript.
- **Starter topics:** Six enlarged cards fill the question draft.
- **My Knowledge:** Add/search/edit/delete original notes or UTF-8 TXT/Markdown in any language. Separate local storage; explicitly opt into chat retrieval.
- **Answer style:** Detailed (left) / Dialogue (right). Initial selection: Detailed. Wider buttons emphasize the selected style. Answer style is independent of Standard/Deep Thinking.
- **Settings:** Additional spacing between tone and My Knowledge controls.

[Current usage guide](current-usage.md)
<!-- wisdom-ai-current-docs:end -->

Face your AI mentor in a reflection garden, quiet study or moonlit garden. Switch between **3D dialogue** and **Classic chat** without changing the conversation or model settings. The avatars highlight the active speaker; the room shows an excerpt of the actual message, and the complete response remains in the transcript.

Drag, use the arrow keys or camera controls to orbit, zoom or reset. Click either avatar's name to focus the question input. Customize both names, hair styles, skin, hair and clothing colors independently.

The low-poly XYZ room is rendered locally with Canvas. There are no extra dependencies, texture downloads or AI requests. Appearance and display names are browser preferences, not inputs to the AI, search services or backend. The existing chat text and provider behavior are unchanged. Voice input and local read-aloud are supported; this is not a human mentor, full-duplex call or immersive VR.

From `frontend`, run `npm run typecheck`, `npm run lint`, `node --test tests/stream.test.mjs tests/mentor_world.test.mjs tests/voice_dialogue.test.mjs`, and `npm run build`. To run the optional browser integration test, start the frontend on localhost:3001 and run `python tests/mentor_room_browser.py` in a Python Playwright environment. The test substitutes a synthetic backend and never accesses real LLM providers.
