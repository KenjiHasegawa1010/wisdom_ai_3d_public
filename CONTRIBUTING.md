# Contributing

<!-- wisdom-ai-current-docs:start -->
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

Use simulated AI responses in tests. Run the checks in the README. Keep credentials, databases and logs out of changes. For reference additions, record the passage, source URL, edition and rights basis. Write independent explanations and review source terms before contributing.

When changing answer instructions, review examples of short questions, complex decisions, sensitive topics and source-based questions in both languages. Check that answers lead with the takeaway, distinguish evidence from interpretation, and avoid invented citations.
