import {Fragment} from 'react';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {HeroTool,Section,Faq,Points,Closing} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import {BlankCheck} from './BlankCheck';
export default function HomePage({config,route,content}:NativeRouteProps){
 const u=uiStringsFor(config.language);
 const multiple=route.path==='/blank-space-text/';
 const nickname=route.path==='/invisible-name/';
 const home=route.path==='/';
 const back=<a className="ss-primary" href="#tool">{multiple ? "Choose a length" : u.copy}</a>;
 return <><SiteHeader config={config} route={route}/><main id="main">
 <HeroTool id="tool" title={content.h1} intro={content.heroText}><BlankCheck u={u} multiple={multiple} pasteId={nickname?'paste-to-check':undefined}/></HeroTool>
 {home&&<p className="alternatives"><a href="/blank-space-text/">Copy blank space text by length</a></p>}
 {content.sections.map((s,i)=>nickname && s.id==='check-another-draft'?
 <Closing key={s.id} id={s.id} title={s.title} line={s.body.split('[Paste to check]')[0].trim()}
 action={<a className="ss-primary" href="#paste-to-check">{u.paste}</a>}/>:
 multiple && s.id==='clipboard-faq'?
 <Section key={s.id} id={s.id} title="FAQ">
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>:
 home && i===content.sections.length-1?
 <Fragment key={s.id}>
 <Section id="hangul-filler-copy-and-paste">
 <Faq items={[{
   question:'Should I paste the character or the HTML code?',
   answer:`For plain text, paste the actual character. For a quick Hangul Filler copy and paste test, leave the default selected, choose “${u.copy}” and paste into “${u.paste}”. You’ll see “${u.match}” and “${u.actual}: 1 (U+3164)”.

Use &#x3164; only in HTML source. If you paste that code as plain text, the checker counts eight characters and shows “${u.wrong}”. The first character is an ampersand (&), so the result reads “${u.diff} 1: U+3164 / U+0026”.`
 }]}/>
 </Section>
 <Closing id={s.id} title={s.title} line={s.body} action={back}/>
 </Fragment>:
 home && s.id==='blank-message'?
 <Section key={s.id} id={s.id} band>
 {content.sections.slice(i,i+3).map(example=>(
 <div key={example.id} id={example.id===s.id?undefined:example.id}>
 <Faq items={[{question:example.title,answer:example.body}]}/>
 </div>))}
 </Section>:
 home && ['gap-without-space','middle-character'].includes(s.id)?null:
 home && s.id==='wrap-test'?
 <Section key={s.id} id={s.id} band>
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>:
 <Section key={s.id} id={s.id} title={s.title} lead={s.body} band={i%2===1}>
 {s.items&&<Points items={s.items.map(({title,body})=>({title,text:body}))}/>}
 {s.steps&&<Points items={s.steps.map(({title,body})=>({title,text:body}))} ordered/>}
 </Section>)}
 {multiple&&<p className="alternatives"><a href="/">Copy a single invisible character</a>{content.ctas.map(({label,href})=><a className="ss-secondary" key={href} href={href}>{label}</a>)}</p>}
 {multiple&&<Closing title="How many blank characters do you need?" action={back}/>}
 </main><SiteFooter config={config}/></>
}
