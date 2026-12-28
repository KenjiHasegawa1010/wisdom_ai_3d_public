import {test} from "node:test";
import assert from "node:assert/strict";
import {speechText,speechChunks,dialogueLanguage} from "../app/voice-dialogue.ts";
test("speech rendering omits raw links, markdown and code blocks",()=>{
 assert.equal(speechText("# Hello **world** [ref](https://example.com) https://example.com"),"Hello world ref");
 assert.equal(speechText("Speak ```python\nsecret\n``` now"),"Speak now");
});
test("language selection and bounded utterances",()=>{
 assert.equal(dialogueLanguage("こんにちは","auto","en"),"ja");
 assert.equal(dialogueLanguage("hello","auto","ja"),"en");
 assert.equal(dialogueLanguage("hello","ja","en"),"ja");
 const v="あ".repeat(501);const chunks=speechChunks(v);
 assert.equal(chunks.join(""),v);assert.ok(chunks.every(c=>c.length<=200));
});
