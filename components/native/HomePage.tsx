import {Fragment} from 'react';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter} from '../site/SiteChrome';
import {inline,HeroTool,Section,Faq,Points,Closing} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
import {BlankCheck} from './BlankCheck';
function Comparison({head, rows, variant}:{head:string[],rows:string[][],variant?:'steps'|'draft'}) {
 return <div className="ss-scroll"><table className="paste-comparison" data-variant={variant}>
 <thead><tr>{head.map(label=><th scope="col" key={label}>{label}</th>)}</tr></thead>
 <tbody>{rows.map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody>
 </table></div>
}
export default function HomePage({config,route,content}:NativeRouteProps){
 const u=uiStringsFor(config.language);
 const multiple=route.path==='/blank-space-text/';
 const nickname=route.path==='/invisible-name/';
 const home=route.path==='/';
 const order=['check-paste','character-choice','manual-copy','paste-results','limits','wrap-test','blank-message','gap-without-space','middle-character',];
 const rank=(id:string)=>order.includes(id)?order.indexOf(id):order.length;
 const sections=home?[...content.sections].sort((a,b)=>rank(a.id)-rank(b.id)):content.sections;
 const back=<a className="ss-primary" href="#tool">{multiple ? "Choose a length" : u.copy}</a>;
 return <><SiteHeader config={config} route={route}/><main id="main" className={home?"display-title":undefined}>
 <HeroTool id="tool" title={content.h1} intro={content.heroText}><BlankCheck u={u} multiple={multiple} pasteId={nickname?'paste-to-check':undefined}/></HeroTool>
 {home&&<p className="alternatives"><a href="/blank-space-text/">Copy blank space text by length</a></p>}
 {sections.map((s,i)=>nickname && s.id==='check-another-draft'?
 <Closing key={s.id} id={s.id} title={s.title} line={s.body.split('[Paste to check]')[0].trim()}
 action={<a className="ss-primary" href="#paste-to-check">{u.paste}</a>}/>:
 multiple && s.id==='clipboard-faq'?
 <Fragment key={s.id}>
 {multiple&&<p className="alternatives"><a href="/">Copy a single invisible character</a>{content.ctas.map(({label,href})=><a className="ss-secondary" key={href} href={href}>{label}</a>)}</p>}
 <Section id={s.id} title="FAQ">
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>
 </Fragment>:
 home && i===content.sections.length-1?
 <Closing key={s.id} id={s.id} title={s.title} line={s.body} action={back}/>:
 home && s.id==='blank-message'?
 <Fragment key={s.id}>
 <Section id="hangul-filler-copy-and-paste">
 <Faq items={[{
   question:'Should I paste the character or the HTML code?',
   answer:`For plain text, paste the actual character. For a quick Hangul Filler copy and paste test, leave the default selected, choose “${u.copy}” and paste into “${u.paste}”. You’ll see “${u.match}” and “${u.actual}: 1 (U+3164)”.

Use &#x3164; only in HTML source. If you paste that code as plain text, the checker counts eight characters and shows “${u.wrong}”. The first character is an ampersand (&), so the result reads “${u.diff} 1: U+3164 / U+0026”.`
 }]}/>
 <Comparison head={['Paste','Count','First character']} rows={[['Hangul Filler','1','U+3164'],['&#x3164;','8','U+0026']]}/>
 </Section>
 <Section key={s.id} id={s.id} band>
 {sections.slice(i,i+3).map(example=>(
 <div key={example.id} id={example.id===s.id?undefined:example.id}>
 <Faq items={[{question:example.title,answer:example.body}]}/>
 </div>))}
 <Comparison head={['Between A and B','Code points']} rows={[['Space','U+0041 U+0020 U+0042'],['Hangul Filler','U+0041 U+3164 U+0042']]}/>
 </Section>
 </Fragment>:
 home && ['gap-without-space','middle-character'].includes(s.id)?null:
 home && s.id==='wrap-test'?
 <Section key={s.id} id={s.id} band>
 <Faq items={[{question:s.title,answer:s.body}]}/>
 </Section>:
 nickname && s.id!=='filler-or-space'?
 <Section key={s.id} id={s.id} band={i%2===1}>
 <div className="ss-switcher"><h2>{s.title}</h2><p>{inline(s.body)}</p></div>
 {s.items&&<Points items={s.items.map(({title,body})=>({title,text:body}))}/>}
 {s.steps&&<Points items={s.steps.map(({title,body})=>({title,text:body}))} ordered/>}
 </Section>:
 <Section key={s.id} id={s.id} title={s.title} lead={nickname?undefined:s.body} band={i%2===1}>
 {nickname && <div className="ss-switcher"><p>{inline(s.body)}</p>{s.id==='filler-or-space'&&<p><a href="https://www.unicode.org/charts/PDF/U3130.pdf">Unicode chart: Hangul Filler (U+3164)</a> · <a href="https://www.unicode.org/charts/PDF/U0000.pdf">Unicode chart: Space (U+0020)</a></p>}</div>}
 {home && s.id==='character-choice'&&<figure><img src="/images/gaps.png" width="1200" height="220" alt="Two blocks separated by a gap compared with two touching blocks"/></figure>}
 {home && s.id==='limits'&&<Comparison head={['Draft','If edge blanks are removed']} rows={[[ 'U+3164 + Alex','Alex'],['Alex + U+3164','Alex']]}/>}
 {home && s.id==='paste-results'&&<Comparison head={['Expected','Actual','Result']} rows={[['U+3164','U+3164','Match'],['U+3164','U+0020','No match']]}/>}
 {multiple && s.id==='equal-counts'&&<Comparison head={['First nine','Tenth','Result']} rows={[['9 × U+3164','U+3164','Match'],['9 × U+3164','U+0020','No match']]}/>}
 {s.items&&<Points items={s.items.map(({title,body})=>({
   title,
   text: home && s.id==='character-choice' && title.includes('U+3164')
     ? `${body} [Check an invisible name before saving](/invisible-name/).`
     : body
 }))}/>}
 {home && s.id==="manual-copy" && s.steps?
 <Comparison variant="steps" head={["Step","Desktop or phone"]} rows={s.steps.map(({title,body})=>[title,body])}/>:s.steps&&<Points items={s.steps.map(({title,body})=>({title,text:body}))} ordered/>}
 {multiple && s.id==='draft-check'&&<Comparison variant="draft" head={['Draft','Count','First difference']} rows={[['Ten fillers','10','None'],['Nine fillers + space','10','Position 10']]}/>}
 </Section>)}
 {multiple&&<Closing title="How many blank characters do you need?" action={back}/>}
 </main><SiteFooter config={config}/></>
}
