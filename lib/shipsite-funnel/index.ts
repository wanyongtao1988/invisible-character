// Directory resolution fallback for kit distributions with the declaration but no JS sibling.
export const eventAliases:Readonly<Record<string,string>>={};
let installed=false;
export function installShipsiteFunnel(track:(name:string,props:Record<string,string>)=>void,mayReport=()=>true){
 if(installed)return;installed=true;
 const tags=(el:HTMLElement)=>({moment:el.dataset.shipsiteMoment||'',offer:el.dataset.shipsiteOffer||'',product:el.dataset.product||'',variant:el.dataset.variant||'',experiment:el.dataset.experiment||''});
 document.addEventListener('click',event=>{const el=event.target instanceof Element&&event.target.closest<HTMLElement>('[data-shipsite-cta]');if(el&&mayReport())track('cta_click',tags(el))},true);
 const seen=new WeakSet();
 const observer=new IntersectionObserver(entries=>{for(const {target,isIntersecting} of entries)if(target instanceof HTMLElement&&isIntersecting&&mayReport()&&!seen.has(target)){seen.add(target);track('paywall_shown',{...tags(target),where:target.dataset.shipsiteMoment||target.dataset.shipsitePaywall||''})}});
 function refresh(){document.querySelectorAll('[data-shipsite-paywall]').forEach(el=>observer.observe(el))}
 new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true});refresh();
}
