# Changelog

<!-- wisdom-ai-current-docs:start -->
## 2026-12-29 Documentation refresh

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

Earlier history remains below; this is a documentation update, not a claim of a new code release.

The entries above reflect individually detected source features. Undetected features are not claimed to be installed. This is not a GitHub release date.
<!-- wisdom-ai-current-docs:end -->

## Unreleased


- Expand the bilingual knowledge library to 150 records; refine summaries, definitions, provenance, retrieval terms and validation documentation.
- Bound web excerpts and recent history and configure the Ollama web context window.

- Add bilingual setup guidance for missing models, API keys, and connection issues.
- Allow a generating conversation to be stopped and deleted after confirmation.
- Refresh the header and launcher with the geometric Wisdom AI mark.
- Improve model selection, keyboard submission, copy feedback, and panel controls.
- Document local usage, cloud costs, privacy, and reference review.

- Make answers easier to scan with a direct takeaway, relevant perspectives and practical next steps.
- Raise the Ollama generation limit and set GPT-OSS thinking effort by answer mode.

### Natural voice conversation
- Explicit, opt-in 3D turn-by-turn spoken sessions; independent input language selection; concise answer and local read-aloud followed by next listening turn. Stops on user action, hidden page, navigation, silence or failure; manual dictation retained.
- Move the voice toolbar to the top of both 3D dialogue and Classic Chat; extend the natural voice session and manual voice controls to the Classic view within the 3D edition.
- Place Classic Chat voice controls above the bottom composer; retain the top toolbar in 3D dialogue.
- Animate both avatars during conversation: neck-pivot head nods, independent arm gestures, listener feedback, speaking-mouth movement and brief text-reply finishing motion.
