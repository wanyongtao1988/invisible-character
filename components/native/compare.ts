export const character = (hex:string) => String.fromCodePoint(parseInt(hex,16));
export const notation = (point:number) => `U+${point.toString(16).toUpperCase().padStart(4,'0')}`;

/** Preserve the exact sequence and count scalars, not UTF-16 code units. */
export async function inspectBlank(text:string, target:string, signal:AbortSignal, progress:(units:number,seconds?:number)=>void){
  const points:string[]=[];
  let count=0, units=0, next=65536;
  const start=performance.now();
  while(units<text.length){
    const cp=text.codePointAt(units)!;
    if(count<32) points.push(notation(cp));
    count++;
    units+=cp>65535?2:1;
    if(units>=next && units<text.length){
      const elapsed=performance.now()-start;
      progress(units,elapsed>=200?Math.ceil(elapsed*(text.length-units)/units/1000):undefined);
      await new Promise<void>(resolve=>setTimeout(resolve,0));
      signal.throwIfAborted();
      next=units+65536;
    }
  }
  const expected='U+'+target;
  const difference=points[0]!==expected?1:count>1?2:0;
  return {points,count,expected,difference,extras:Math.max(0,count-1)};
}
export type Inspection=Awaited<ReturnType<typeof inspectBlank>>;
