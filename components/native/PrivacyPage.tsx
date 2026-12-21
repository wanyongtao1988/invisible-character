
import type {NativeRouteProps} from './registry';
import {SiteHeader,SiteFooter,ContactEmail} from '../site/SiteChrome';
import {PolicyTable} from './PolicyTable';
import {Section} from '../Layout';
import {uiStringsFor} from '@/lib/ui-strings';
export default function PrivacyPage({config,content}:NativeRouteProps){
const u=uiStringsFor(config.language);

return <><SiteHeader config={config}/><main id="main" className="display-title">
<Section level={1} title={content.h1} lead={content.heroText} band >

</Section>
<PolicyTable content={content}><p><a href="/contact/">{u.contact}</a> · <ContactEmail/></p></PolicyTable>
</main><SiteFooter config={config}/></>}