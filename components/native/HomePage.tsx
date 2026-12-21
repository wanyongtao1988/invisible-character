import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {HeroTool,Section,Faq,Points,Closing} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import {BlankCheck} from './BlankCheck';
export default function HomePage({config,route,content}:NativeRouteProps){
 const u=uiStringsFor(config.language);
 const multiple=route.path==='/blank-space-text/';
 const back=<a className="ss-primary" href="#tool">{u.copy}</a>;
 return <><SiteHeader config={config} route={route}/><main id="main">
 <HeroTool id="tool" title={content.h1} intro={content.heroText}><BlankCheck u={u} multiple={multiple}/></HeroTool>
 {!multiple&&<p className="alternatives"><a href="/blank-space-text/">Copy blank space text by length</a></p>}
 {content.sections.map((s,i)=>multiple && s.id==='clipboard-faq'?
 <Section key={s.id} id={s.id} title="FAQ">
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>:
 !multiple && i===content.sections.length-1?
 <Closing key={s.id} id={s.id} title={s.title} line={s.body} action={back}/>:
 !multiple && s.id==='blank-message'?
 <Section key={s.id} id={s.id} band>
 {content.sections.slice(i,i+3).map(example=>(
 <div key={example.id} id={example.id===s.id?undefined:example.id}>
 <Faq items={[{question:example.title,answer:example.body}]}/>
 </div>))}
 </Section>:
 !multiple && ['gap-without-space','middle-character'].includes(s.id)?null:
 !multiple && s.id==='wrap-test'?
 <Section key={s.id} id={s.id} band>
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>:
 <Section key={s.id} id={s.id} title={s.title} lead={s.body} band={i%2===1}>
 {s.items&&<Points items={s.items.map(({title,body})=>({title,text:body}))}/>}
 {s.steps&&<Points items={s.steps.map(({title,body})=>({title,text:body}))} ordered/>}
 </Section>)}
 {multiple&&<p className="alternatives"><a href="#length">Back to length</a><a href="/">Copy a single invisible character</a></p>}
 </main><SiteFooter config={config}/></>
}
