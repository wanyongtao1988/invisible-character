
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter,ContactEmail} from '../site/SiteChrome';
import {Section} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function PrivacyPage({config,content}:NativeRouteProps){
const u=uiStringsFor(config.language);

return <><SiteHeader config={config}/><main id="main">
<Section level={1} title={content.h1} lead={content.heroText} band >

</Section>
{content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} lead={s.body} band={i===1}>{i===content.sections.length-1&&<p><a href="/contact/">{u.contact}</a> · <ContactEmail/></p>}</Section>)}
</main><SiteFooter config={config}/></>}