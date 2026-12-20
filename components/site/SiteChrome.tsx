'use client';
import {contactEmail} from '@/lib/contact';
export function ContactEmail(){return <a href={"mailto:"+contactEmail} style={{overflowWrap:'anywhere'}}>{contactEmail}</a>}
import {usePathname} from 'next/navigation';
import {Header, Footer} from '@/components/Layout';
import type {NativeRouteProps} from '../native/registry';
import {uiStringsFor} from '@/lib/ui-strings';
type Props=Pick<NativeRouteProps,'config'>& {currentPath?:string;route?:NativeRouteProps['route']};
export function SiteHeader({config,currentPath}:Props){const here=usePathname()||currentPath;
 const u=uiStringsFor(config.language);
 return <><a className="skip" href="#main">{u.skip}</a><Header menuLabel={u.menu} brand={<a className="wordmark" href="/" aria-current={here==='/'?'page':undefined}><img src={config.brandLogo ?? undefined} width="34" height="34" alt=""/>{config.nav[0].label}</a>} links={config.nav.slice(1).map(link=><a key={link.href} href={link.href} aria-current={link.href===here?'page':undefined}>{link.label}</a>)}/></>
}
export function SiteFooter({config}:Pick<Props,'config'>){
 return <Footer smallprint={<>{config.footerNote} <ContactEmail/> <a href="https://shipsite.ai">{uiStringsFor(config.language).credit}</a></>}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>
}
