# My Knowledge

<!-- wisdom-ai-current-docs:start -->
## Current installed functionality

Add/search/edit/delete original notes or UTF-8 TXT/Markdown in any language. Separate local storage; explicitly opt into chat retrieval.

See the steps below and the [current usage guide](current-usage.md).

The My Knowledge option is spaced below the tone setting.
<!-- wisdom-ai-current-docs:end -->

My Knowledge complements the built-in references. It does not replace or modify `knowledge/records.json`.

1. Select **My Knowledge** from the left sidebar or AI & answer settings.
2. Select **Add knowledge**. Enter a title, the original text, and optionally a language, keywords and source. You can also import a UTF-8 TXT or Markdown file. Review the text before saving. PDF, Word, scanned images and URLs are not imported or fetched automatically.
3. Save, search, edit or delete a note. Disable **Use in answers** to keep a note without retrieving it.
4. In AI & answer settings, switch on **Use my Knowledge in chat**. It is off by default and resets when changing AI providers. Relevant excerpts (up to three, 1,000 characters each) augment the existing references in both chat modes.
5. The local keyword matcher supports Unicode text in any language; add keywords in the language you ask questions in for cross-language matching. This is lexical retrieval, not multilingual semantic search or automatic translation.

Up to 250 notes, 50,000 characters per note. Data is stored separately for each installed folder and operating-system account, in `~/.wisdom-ai/personal-knowledge/<installation>/records.sqlite3` (Windows: under your user profile). This is a local single-user library, not a multi-tenant service. The database is outside the Git repository and is not encrypted by this application. Back it up with your usual local backup method. Moving or renaming an installed folder changes its installation identifier; keep the old database and migrate deliberately.

Saving, importing and searching notes locally does not call an AI API. If you enable the chat option, relevant excerpts are sent to the selected AI model (including cloud models). Do not include sensitive data unless authorized for that provider. Turning the setting off does not erase past conversation content or data already sent. User-provided notes are unverified and treated as untrusted reference data; the model may still make mistakes. Deleting a note does not delete previous replies.

Created by Kenji Hasegawa.
