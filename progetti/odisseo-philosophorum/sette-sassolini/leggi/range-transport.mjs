import {chunkPath,chunkSize,editions} from './editions.mjs';

export function makeBookSource(pdfjs,language) {
  const size=editions[language].size;
  const controller=new AbortController();
  const inFlight=new Map();
  let failed;
  const failure=new Promise((_,reject)=>{failed=reject;});
  // Failures are handled both while opening the document and in each page render.
  failure.catch(()=>{});
  function chunk(index) {
    if(inFlight.has(index)) return inFlight.get(index);
    const pending=fetch(new URL(chunkPath(language,index),import.meta.url),{signal:controller.signal})
      .then(async r=>{
        if(!r.ok) throw new Error('Book chunk unavailable: '+r.status);
        const data=new Uint8Array(await r.arrayBuffer());
        if (data.length!==Math.min(chunkSize,size-index*chunkSize)) throw new Error('Invalid book chunk size');
        return data;
      }).finally(()=>inFlight.delete(index));
    inFlight.set(index,pending);
    return pending;
  }
  class Transport extends pdfjs.PDFDataRangeTransport {
    requestDataRange(begin,end) {
      if(controller.signal.aborted) return;
      const first=Math.floor(begin/chunkSize), last=Math.floor((end-1)/chunkSize);
      if (first < 0 || last*chunkSize >= size || end > size || begin >= end) {
        failed(new Error('Invalid book range')); return;
      }
      void (async()=>{
        // Keep memory bounded for even unusually large range requests by filling one block at a time.
        const result=new Uint8Array(end-begin);
        for(let index=first;index<=last;index++){
          const base=index*chunkSize, data=await chunk(index), start=Math.max(base,begin);
          result.set(data.subarray(start-base,Math.min(end-base,data.length)),start-begin);
        }
        if(!controller.signal.aborted)this.onDataRange(begin,result);
      })().catch(error=>{if(!controller.signal.aborted) failed(error);});
    }
    abort() { controller.abort(); }
  }
  return {range:new Transport(size,new Uint8Array(),true),failure};
}
