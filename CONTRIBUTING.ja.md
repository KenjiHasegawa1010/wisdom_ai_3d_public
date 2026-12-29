# 開発への参加

<!-- wisdom-ai-current-docs:start -->
## 検証・開発
合成応答で検証し、実AIのAPIキーを使わないでください。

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

任意のPlaywright検証は、WISDOM_TEST_URL / WISDOM_API_PORT に対象版の値を設定し、frontendから python tests/mentor_room_browser.py を実行します。合成応答で検証します。

追加の合成ブラウザー検証（frontendから実行、実マイク・音声・実LLM APIは不要）：

    $env:WISDOM_TEST_URL='http://127.0.0.1:3001'
    $env:WISDOM_API_PORT='8001'
    py -3 tests/mentor_room_browser.py
    py -3 tests/natural_voice_modes_browser.py
    py -3 tests/avatar_dialogue_browser.py
    py -3 tests/spoken_language_independence_browser.py
    py -3 tests/patient_voice_browser.py
<!-- wisdom-ai-current-docs:end -->

テストには模擬 AI 応答を使い、README の検証を実行してください。キー、DB、ログは含めないでください。資料を追加するときは原典、出典 URL、版、権利確認の根拠を記録し、独自の説明を書いてください。

回答の指示を変更するときは、短い質問、複雑な判断、繊細な相談、資料に基づく質問を日英で確認してください。要点が先に出ること、根拠と解釈が区別されること、架空の出典がないことを確認します。
