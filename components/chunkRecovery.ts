// A stale deploy may recover automatically only while the page is untouched.
export const CHUNK_RELOAD_SCRIPT = String.raw`(function(){
  var key='shipsite-chunk-reload:'+location.pathname, touched=false, notice;
  function protect(){ touched=true; }
  ['input','change','paste','drop','submit'].forEach(function(type){
    addEventListener(type,protect,true);
  });
  ['pointerdown','click','keydown'].forEach(function(type){
    addEventListener(type,function(e){
      if(e.target.closest && e.target.closest('.ss-tool,[data-operation],[data-tool-action],button')) protect();
    },true);
  });
  var pending=new Map();
  function show(){
    if(!document.body){ addEventListener('DOMContentLoaded',show,{once:true}); return; }
    if(notice) return;
    var tool=document.querySelector('.ss-tool');
    notice=document.createElement('div');
    notice.setAttribute('role','alert');
    notice.textContent='Part of the page failed to load. Your work is still here. ';
    var retry=document.createElement('button');
    retry.type='button';
    retry.textContent='Retry';
    retry.onclick=function(){
      protect();
      notice.remove(); notice=null;
      if(!pending.size){
        var control=tool && tool.querySelector('button:not(:disabled),textarea,input');
        if(control) control.focus();
        return;
      }
      pending.forEach(function(asset){
        var next=document.createElement(asset.localName);
        Array.from(asset.attributes).forEach(function(attr){
          if(!/^on/i.test(attr.name)) next.setAttribute(attr.name,attr.value);
        });
        next.async=false;
        document.head.appendChild(next);
      });
      pending.clear();
    };
    notice.appendChild(retry);
    (tool || document.body).prepend(notice);
  }
  function recover(asset){
    if(!touched){
      try{
        if(!sessionStorage.getItem(key)){
          sessionStorage.setItem(key,'1');
          location.reload(); return;
        }
      }catch(_){}
    }
    if(asset) pending.set(asset.src || asset.href,asset);
    show();
  }
  addEventListener('error',function(e){
    var t=e.target;
    if(t && (t.tagName==='SCRIPT'||t.tagName==='LINK') &&
       String(t.src||t.href||'').startsWith(location.origin+'/_next/static/')) recover(t);
  },true);
  addEventListener('unhandledrejection',function(e){
    var r=e.reason;
    if(!r || !(r.name==='ChunkLoadError'||/ChunkLoadError|Loading (CSS )?chunk .+ failed/i.test(String(r.message||r)))) return;
    var asset;
    try{
      var url=new URL(r.request,location.href);
      if(url.origin===location.origin && /^\/_next\/static\/.+\.(js|css)$/.test(url.pathname) && !pending.has(url.href)){
        if(url.pathname.endsWith('.css')){
          asset=document.createElement('link'); asset.rel='stylesheet'; asset.href=url.href;
        }else{
          asset=document.createElement('script'); asset.src=url.href;
        }
      }
    }catch(_){}
    recover(asset);
  },true);
})();`;
