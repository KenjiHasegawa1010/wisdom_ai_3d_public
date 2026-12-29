# Security and privacy

<!-- wisdom-ai-current-docs:start -->
## Current data handling

Keep .env, logs and conversation DB private. UI localization is local; selected cloud AI and optional web search send data externally. Direct Groq sends conversation content to Groq.

Avatar preferences remain in the browser. Microphone input is explicitly initiated; browser recognition may send audio to its external service. Manual dictation requires review before sending. Where supported, an explicitly enabled voice conversation automatically submits finalized turns. Read-aloud uses local voices only.

My Knowledge uses a separate unencrypted local database per OS user and edition. Chat retrieval is OFF initially and resets on provider change. Enabling it sends relevant excerpts to the selected model. Deletion cannot retract cloud submissions or erase previous replies. Do not publish private notes.
<!-- wisdom-ai-current-docs:end -->

This app is intended for a personal PC. It has no user authentication or spending cap. Keep the API and interface bound to 127.0.0.1. Do not expose them to shared networks or the internet.

Keep API keys in a private .env file. Conversations are stored unencrypted locally. Cloud AI and optional web search receive data as described in the README. Revoke exposed keys. Report vulnerabilities privately to the repository maintainer when a contact is available.
