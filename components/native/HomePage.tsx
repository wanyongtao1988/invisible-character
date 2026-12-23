import {Cleaner} from "./Cleaner";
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
 const guide=route.routeArchetype==='article_guide'&&!nickname;
 const home=route.path==='/';
 const sections=content.sections.map((s,i)=>s.id==='return'?<Fragment key={s.id}>
 {content.faq?.length?<Section title="FAQ" id="faq"><Faq items={content.faq}/></Section>:null}
 <Closing id={s.id} title={s.title} action={<a href="#tool" className="ss-primary">{s.body.split(']')[0].slice(1)}</a>}/></Fragment>:
 <Section key={s.id} id={s.id==='tool'?'instructions':s.id} title={s.title} lead={s.id==='export' && route.path==='/remove-invisible-characters/' ? <span className="block md:px-3xl">{inline(s.body)}</span> : s.body} band={i%2===1 || (home && Boolean(s.steps))}>
 {s.table&&<figure><Comparison head={[...s.table.columns]} rows={s.table.rows.map(r=>[...r.cells])}/><figcaption>{s.table.caption} <time>{s.table.lastCheckedAt}</time></figcaption></figure>}
 {home&&s.id==='manual-copy'&&s.items?<Comparison variant="steps" head={['Method','Selection']} rows={s.items.map(x=>[x.title,x.body])}/>:s.items&&<Points items={s.items.map(x=>({title:x.title,text:x.body}))}/>}
 {s.steps&&<Points ordered={!home} items={s.steps.map((x,index)=>({title:home?`${index+1}. ${x.title}`:x.title,text:x.body}))}/>}
 </Section>);
 return <><SiteHeader config={config} route={route}/><main id="main" className={home?"display-title":route.path==='/remove-invisible-characters/'?'[&_.ss-hero-intro>p]:max-w-prose [&_.ss-head>p]:max-w-prose':undefined}>
 <HeroTool id={guide?'guide':'tool'} title={content.h1} intro={content.heroText}>{guide?
 <a className="ss-primary" href={content.ctas[0].href}>{content.ctas[0].label}</a>:
 route.path==="/remove-invisible-characters/"?<Cleaner u={u}/>:<BlankCheck u={u} multiple={multiple} pasteId={nickname?'paste-to-check':undefined}/>}</HeroTool>
 {sections}
 </main><SiteFooter config={config}/></>
}