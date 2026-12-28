import labels from "./labels.json";
import dictionaries from "./locale-strings.json";

export const LANGUAGE_OPTIONS = [
  ["en","English"],["ja","日本語"],["es","Español"],["fr","Français"],
  ["de","Deutsch"],["zh","简体中文"],["pt","Português"],["ar","العربية"],
  ["ko","한국어"],["vi","Tiếng Việt"],["id","Bahasa Indonesia"],
  ["th","ไทย"],["zh-Hant","繁體中文"]
] as const;
export type UILanguage=typeof LANGUAGE_OPTIONS[number][0];
export type AnswerLanguage=UILanguage|"auto";
export function isLanguage(value:unknown):value is UILanguage{
 return typeof value==="string"&&LANGUAGE_OPTIONS.some(([id])=>id===value);
}
export function isAnswerLanguage(value:unknown):value is AnswerLanguage{
 return value==="auto"||isLanguage(value);
}
const extra=dictionaries as Record<string,Record<string,string>>;
export function translateUI(lang:UILanguage,ja:string,en:string):string{
 return lang==="ja"?ja:lang==="en"?en:extra[lang]?.[en]||en;
}
export function fillTemplate(template:string,values:Record<string,string|number>){
 return template.replace(/\{(\w+)\}/g,(match,key)=>Object.hasOwn(values,key)?String(values[key]):match);
}
type Labels=typeof labels.en;
export function getLabels(lang:UILanguage):Labels{
 if(lang==="en"||lang==="ja")return labels[lang];
 const value={...labels.en} as Labels;
 for(const key of Object.keys(labels.en) as (keyof Labels)[]){
  if(key==="statuses")continue;
  const en=labels.en[key],ja=labels.ja[key];
  if(typeof en==="string"&&typeof ja==="string")value[key]=translateUI(lang,ja,en);
 }
 value.statuses={...labels.en.statuses};
 for(const key of Object.keys(value.statuses) as (keyof Labels["statuses"])[]){
  value.statuses[key]=translateUI(lang,labels.ja.statuses[key],labels.en.statuses[key]);
 }
 return value;
}
// Source content is never machine-translated or rewritten; use an available original language.
export function knowledgeText(value:unknown,lang:UILanguage):string{
 if(typeof value==="string")return value;
 if(!value||typeof value!=="object")return "";
 const v=value as Record<string,unknown>;
 for(const id of [lang,"en","ja"])if(typeof v[id]==="string"&&v[id])return String(v[id]);
 return "";
}
