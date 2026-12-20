'use client';
import {useState} from 'react';
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter,ContactEmail} from '../site/SiteChrome';
import {Section} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function ContactPage({config,content}:NativeRouteProps){
const u=uiStringsFor(config.language);
const [status,set]=useState('');
return <><SiteHeader config={config}/><main id="main">
<Section level={1} title={content.h1} lead={content.heroText} band >
<form data-shipsite-contact onSubmit={async e=>{
e.preventDefault();const f=e.currentTarget;set(u.pending);
try{const r=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
if(r.ok&&(await r.json()).ok){set(u.stored);f.reset()}else set(r.status===429?u.limit:u.failed)}catch{set(u.failed)}
}}>
<label>{u.message}<textarea name="message" required maxLength={4000} rows={5}/></label>
<label>{u.email}<input type="email" name="email" maxLength={254}/></label>
<button type="submit" className="ss-primary" disabled={status===u.pending}>{status===u.pending?u.pending:u.submit}</button>
<p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
<p><ContactEmail/></p>
</Section>
{content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} lead={s.body} band={i%2===1}>{i===content.sections.length-1&&<a href="/">{config.nav[0].label}</a>}</Section>)}
</main><SiteFooter config={config}/></>}