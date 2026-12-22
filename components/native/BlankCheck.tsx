'use client';
import {useRef,useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
import {track} from '@/lib/shipsite-events';
import {ToolFrame,PrimaryAction} from '../Layout';
import {character,inspectBlank,notation,type Inspection} from './compare';

export function BlankCheck({u,multiple=false,pasteId='paste'}:{u:UiStrings;multiple?:boolean;pasteId?:string}){
 const [size,setSize]=useState(multiple?'10':'1');
 function validLength(raw:string){
   const n=Number(raw);
   return /^[0-9]+$/.test(raw)&&n>=1&&n<=10000?n:0;
 }
 const length=validLength(size);
 const [target,setTarget]=useState('3164'),[text,setText]=useState(''),[notice,setNotice]=useState('');
 const [report,result]=useState<Inspection>(),[progress,setProgress]=useState<[number,number?]>(),[failed,fail]=useState(false);
 const source=useRef<HTMLInputElement>(null),field=useRef<HTMLTextAreaElement>(null),job=useRef<AbortController|null>(null), attempts=useRef(0);
 const choices=[['3164',u.hangul],['2800',u.braille],['200B',u.zero]];
 const blanks=character(target).repeat(length);
 const fallback=multiple?'Automatic copy was blocked. Use Copy on the selected text, or press Ctrl+C (⌘C on Mac).':u.fallback;
 function manual(message:string){source.current?.focus();source.current?.select();setNotice(message)}
 function start(){track('task_start',{retry:attempts.current++>0})}
 async function copy(){
 if(!length||notice===u.copying)return;
 start();setNotice(u.copying);
 try{await navigator.clipboard.writeText(blanks);setNotice(u.copied);track('task_complete');track('export',{format:'clipboard'})}
 catch{manual(fallback);track('task_error',{reason:'clipboard'})}
 }
 async function check(value:string,hex:string,n=length){
 job.current?.abort();const token=new AbortController();job.current=token;
 setText(value);result(undefined);setProgress(undefined);fail(false);if(!value||!n)return;
 start();try{
 const r=await inspectBlank(value,hex,token.signal,(done,time)=>setProgress([done,time]),n);
 if(token.signal.aborted)return;
 result(r);setProgress(undefined);track('task_complete');
 }catch{if(!token.signal.aborted){fail(true);setProgress(undefined);track('task_error',{reason:'compare'})}}
 }
 return <div data-tool={multiple?"repeat":"copy-one"} data-capability={multiple?"repeat":"copy-one"} data-operation={multiple?"repeat":"copy-one"} data-shipsite-manual-tasks data-error={failed?"compare":notice===fallback?"clipboard":undefined} data-state={failed?"error":progress?"working":report?"success":notice===u.copying?"working":notice===u.copied?"success":notice===fallback?"error":"idle"}><ToolFrame label={u.copy} className="mint">
 <div className="loop">
 {multiple&&<>
 <label htmlFor="length"><strong>Length (1–10,000)</strong></label>
 <input data-tool-input="count" id="length" inputMode="numeric" value={size} disabled={notice===u.copying} aria-invalid={!length} onChange={e=>{
   const raw=e.target.value;
   setNotice('');setSize(raw);check(text,target,validLength(raw));
 }}/>
 {!length&&<strong role="alert">Enter a whole number from 1 to 10,000.</strong>}
 </>}
 <div className="selection"><input ref={source} aria-label={u.manual} value={blanks} onClick={e=>e.currentTarget.select()} readOnly/></div>
 <strong className="readout">{choices.find(([id])=>id===target)?.[1]} <code>U+{target}</code></strong>
 <PrimaryAction disabled={!length} data-tool-run aria-busy={notice===u.copying} onClick={copy}>{notice===u.copying||notice===u.copied?notice:multiple?`Copy blank text${length?` (${length})`:""}`:u.copy}</PrimaryAction>
 <div className="alternatives"><button type="button" disabled={!length} onClick={()=>manual(multiple?"Use Copy on the selected text.":u.select)}>{u.manual}</button>
 <details><summary>{u.change}</summary><select data-tool-input="character" aria-label={u.change} value={target} disabled={notice===u.copying} onChange={e=>{setNotice('');setTarget(e.target.value);check(text,e.target.value)}}>{choices.map(([hex,name])=><option key={hex} value={hex}>{name} · U+{hex}</option>)}</select></details></div>
 <div role="status">{notice!==u.copying&&notice!==u.copied&&notice}</div>
 <div className="pasteLabel"><label htmlFor={pasteId}>{u.paste}</label>{text&&<button onClick={()=>{check('',target);field.current?.focus()}}>{u.clear}</button>}</div>
 <textarea id={pasteId} ref={field} rows={2} data-tool-input="paste" spellCheck={false} value={text} onChange={e=>check(e.target.value,target)} onPaste={e=>{const raw=e.clipboardData.getData('text/plain');if(raw){e.preventDefault();check(raw,target)}}}/>
 <div data-tool-output role="status">
 {!text&&!!length&&<>{u.expected}: {length} ({notation(character(target).codePointAt(0)!)})</>}
 {progress&&<>{u.checking} <progress max={text.length} value={progress[0]}/>{progress[1]&&` ${progress[1]} ${u.seconds}`}</>}
 {failed&&u.again}
 {report&&<div className="verdict" data-state="result">
 <h2>{report.difference?u.wrong:multiple?u.exact:u.match}</h2>
 {multiple?<>
 <p>{u.expected}: {length} ({report.expected}), {u.actual}: {report.count}</p>
 {!!report.difference&&<p><b>{u.diff} {report.difference}</b>: expected {report.difference>length?'end of text':report.expected}, got {report.found??'end of text'}.</p>}
 </>:<><p>{u.expected}: 1 ({report.expected})</p><p>{u.actual}: {report.count} ({report.points.join(' ')})</p>
 {report.count>report.points.length&&<p>{u.preview}</p>}
 <p>{u.extra}: {report.extras}</p>
 {!!report.difference&&<p><b>{u.diff} {report.difference}</b>: {report.difference===2?u.end:report.expected} / {report.points[report.difference-1]}</p>}
 <p>{report.difference?u.retryCopy:u.returnApp}</p></>}</div>}
 </div>
 {!multiple&&!text&&<div className="alternatives"><button type="button" data-shipsite-example onClick={()=>check(character(target)+' ',target)}>{u.exampleSpace}</button><small data-shipsite-example-credit>{u.exampleCredit}</small></div>}
 </div></ToolFrame></div>
}
