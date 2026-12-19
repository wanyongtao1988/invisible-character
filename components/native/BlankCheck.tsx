'use client';
import {useRef,useState} from 'react';
import type {UiStrings} from '@/lib/ui-strings';
import {track} from '@/lib/shipsite-events';
import {ToolFrame,PrimaryAction} from '../Layout';
import {character,inspectBlank,notation,type Inspection} from './compare';

export function BlankCheck({u}:{u:UiStrings}){
 const [target,setTarget]=useState('3164'),[text,setText]=useState(''),[notice,setNotice]=useState('');
 const [report,result]=useState<Inspection>(),[progress,setProgress]=useState<[number,number?]>(),[failed,fail]=useState(false);
 const source=useRef<HTMLInputElement>(null),field=useRef<HTMLTextAreaElement>(null),job=useRef<AbortController|null>(null), attempts=useRef(0);
 const choices=[['3164',u.hangul],['2800',u.braille],['200B',u.zero]];
 function manual(message:string){source.current?.focus();source.current?.select();setNotice(message)}
 function start(){track('task_start',{retry:attempts.current++>0})}
 async function copy(){
 if(notice===u.copying)return;
 start();setNotice(u.copying);
 try{await navigator.clipboard.writeText(character(target));setNotice(u.copied);track('task_complete');track('export',{format:'clipboard'})}
 catch{manual(u.fallback);track('task_error',{reason:'clipboard'})}
 }
 async function check(value:string,hex:string){
 job.current?.abort();const token=new AbortController();job.current=token;
 setText(value);result(undefined);setProgress(undefined);fail(false);if(!value)return;
 start();try{
 const r=await inspectBlank(value,hex,token.signal,(done,time)=>setProgress([done,time]));
 if(token.signal.aborted)return;
 result(r);setProgress(undefined);track('task_complete');
 }catch{if(!token.signal.aborted){fail(true);setProgress(undefined);track('task_error',{reason:'compare'})}}
 }
 return <div data-tool="blank-check" data-capability="blank-check" data-operation="blank-check" data-shipsite-manual-tasks data-error={failed?"compare":notice===u.fallback?"clipboard":undefined} data-state={failed?"error":progress?"working":report?"success":notice===u.copying?"working":notice===u.copied?"success":notice===u.fallback?"error":"idle"}><ToolFrame label={u.copy} className="mint">
 <div className="loop">
 <div className="selection"><input ref={source} aria-label={u.manual} value={character(target)} onClick={e=>e.currentTarget.select()} readOnly/></div>
 <strong className="readout">{choices.find(([id])=>id===target)?.[1]} <code>U+{target}</code></strong>
 <PrimaryAction data-tool-run aria-busy={notice===u.copying} onClick={copy}>{notice===u.copying||notice===u.copied?notice:u.copy}</PrimaryAction>
 <div className="alternatives"><button type="button" onClick={()=>manual(u.select)}>{u.manual}</button>
 <details><summary>{u.change}</summary><select data-tool-input="target" aria-label={u.change} value={target} disabled={notice===u.copying} onChange={e=>{setNotice('');setTarget(e.target.value);check(text,e.target.value)}}>{choices.map(([hex,name])=><option key={hex} value={hex}>{name} · U+{hex}</option>)}</select></details></div>
 <div role="status">{notice!==u.copying&&notice!==u.copied&&notice}</div>
 <div className="pasteLabel"><label htmlFor="paste">{u.paste}</label>{text&&<button onClick={()=>{check('',target);field.current?.focus()}}>{u.clear}</button>}</div>
 <textarea id="paste" ref={field} rows={2} data-tool-input="paste" spellCheck={false} value={text} onChange={e=>check(e.target.value,target)} onPaste={e=>{const raw=e.clipboardData.getData('text/plain');if(raw){e.preventDefault();check(raw,target)}}}/>
 <div data-tool-output role="status">
 {!text&&<>{u.expected}: 1 ({notation(character(target).codePointAt(0)!)})</>}
 {progress&&<>{u.checking} <progress max={text.length} value={progress[0]}/>{progress[1]&&` ${progress[1]} ${u.seconds}`}</>}
 {failed&&u.again}
 {report&&<div className="verdict" data-state="result">
 <h2>{report.difference?u.wrong:u.match}</h2>
 <p>{u.expected}: 1 ({report.expected})</p><p>{u.actual}: {report.count} ({report.points.join(' ')})</p>
 {report.count>report.points.length&&<p>{u.preview}</p>}
 <p>{u.extra}: {report.extras}</p>
 {!!report.difference&&<p><b>{u.diff} {report.difference}</b>: {report.difference===2?u.end:report.expected} / {report.points[report.difference-1]}</p>}
 <p>{report.difference?u.retryCopy:u.returnApp}</p></div>}
 </div>
 {!text&&<div className="alternatives"><button type="button" data-shipsite-example onClick={()=>check(character(target)+' ',target)}>{u.exampleSpace}</button><small data-shipsite-example-credit>{u.exampleCredit}</small></div>}
 </div></ToolFrame></div>
}
