'use client';
import {useRef,useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
import {track} from '@/lib/shipsite-events';
import {ToolFrame,PrimaryAction} from '../Layout';
export function Cleaner({u}:{u:UiStrings}){
 const [text,edit]=useState(''),[result,set]=useState<{value:string,count:number,first:number}>(),[note,say]=useState('');
 const input=useRef<HTMLTextAreaElement>(null),output=useRef<HTMLTextAreaElement>(null),tries=useRef(0);
 function change(text:string){
 edit(text);say('');
 if(!text){set(undefined);return}
 track('task_start',{retry:tries.current++>0});say('');
 const value=text.replace(/\u200b/g,'');let first=1;
 for(const c of text){if(c==='\u200b')break;first++}
 set({value,count:text.length-value.length,first});track('task_complete');
 }
 async function copy(){if(!result?.value){input.current?.focus();if(!result)say(u.needText);return}const field=output.current;
 try{await navigator.clipboard.writeText(result.value);if(field===output.current)say(u.copied);track('export',{format:'clipboard'})}
 catch{if(field===output.current){field?.focus();field?.select();say(u.fallback)}}}
 return <div data-tool="remove" data-capability="remove" data-operation="remove" data-shipsite-manual-tasks data-state={result?'success':'idle'}><ToolFrame label={u.remove} className="mint"><div className="loop cleaner">
 <div className="pasteLabel"><label htmlFor="original">{u.original}</label></div>
 <textarea id="original" rows={5} ref={input} data-tool-input="source" value={text} onChange={e=>change(e.target.value)} spellCheck={false}/>
 <PrimaryAction data-tool-run aria-disabled={!result?.value} onClick={copy}>{result?.value?u.copyClean:u.needText}</PrimaryAction>
 {text&&<button className="clearText" onClick={()=>{change("");input.current?.focus()}}>{u.clear}</button>}
 <div data-tool-output role="status">{result&&<div className="verdict" data-state="result"><strong>{u.removed}: {result.count}</strong> <span>{u.keptCount}: {Array.from(result.value).length}</span>{result.count>0&&<p>{u.firstRemoved} {result.first}</p>}
 {result.value?<><label htmlFor="cleaned">{u.cleaned}</label><textarea id="cleaned" rows={3} ref={output} aria-label={u.cleaned} readOnly value={result.value}/><div className="alternatives"><a download="cleaned.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(result.value)}>{u.downloadClean}</a></div></>:<p>{u.emptyClean}</p>}</div>}{note}</div>
 </div></ToolFrame></div>
}
