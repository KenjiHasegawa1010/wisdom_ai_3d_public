# 3D live dialogue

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

Type or use the microphone directly from the scene. Dialogue style requests concise natural turns and at most one relevant follow-up question; Detailed mode preserves the prior reply format. Classic chat remains detailed. Voice input is explicitly initiated and its transcript remains a draft until sent. The browser may use an online speech recognition service. Read-aloud, including opt-in session auto-read, uses on-device voices only and can be stopped. Input language follows selected answer language, or UI language in Auto. Voice availability varies by browser and installed OS voice packs. Avatar movement is state-driven (listening, reflecting, responding, speaking), not phoneme-level lip sync or synchronous full-duplex calls. The existing LLM, history, Knowledge, avatar settings and privacy behavior are preserved; microphone audio is not stored by Wisdom AI.

<!-- WISDOM_3D_ANSWER_STYLE_V1 -->
Detailed appears on the left and Dialogue on the right. Detailed is selected by default when the app starts.
