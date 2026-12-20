// Bundle the pinned Mozilla PDF.js browser distribution from npm, not a third-party CDN.
import {cp,copyFile,mkdir} from 'node:fs/promises';
const source = new URL('../node_modules/pdfjs-dist/',import.meta.url);
const destination = new URL('../progetti/odisseo-philosophorum/sette-sassolini/leggi/vendor/',import.meta.url);
await mkdir(destination,{recursive:true});
for (const name of ['pdf','pdf.worker']) {
  await copyFile(new URL(`legacy/build/${name}.min.mjs`,source),new URL(`${name}.mjs`,destination));
}
await copyFile(new URL('LICENSE',source),new URL('LICENSE.txt',destination));
for (const dir of ['cmaps','standard_fonts','wasm']) {
  await cp(new URL(dir,source),new URL(dir,destination),{recursive:true});
}

import {open,rename,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {chunkSize,chunkPath,downloadURL,editions} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/editions.mjs';
const web = new URL('../progetti/odisseo-philosophorum/sette-sassolini/leggi/',import.meta.url);
await Promise.all(Object.entries(editions).map(async ([lang,edition])=>{
  const folder = new URL('./',new URL(chunkPath(lang,0),web));
  const pending = new URL(folder.href.replace(/\/$/,'-partial/'));
  const local = process.env[`ODISSEO_${lang.toUpperCase()}_PDF`];
  await rm(pending,{force:true,recursive:true});
  await mkdir(pending,{recursive:true});
  try {
    let source;
    if(local) source=createReadStream(local);
    else {
      const response=await fetch(downloadURL(lang),{signal:AbortSignal.timeout(120000)});
      if(!response.ok||!response.body) throw new Error(`Odisseo PDF ${lang}: HTTP ${response.status}`);
      source=response.body;
    }
    const hash=createHash('sha256');
    let index=0, size=0, used=0;
    const block=Buffer.alloc(chunkSize);
    const save=async()=>{
      const file=await open(new URL(index+'.bin',pending),'w');
      try{await file.writeFile(block.subarray(0,used));}finally{await file.close();}
      index++; used=0;
    };
    for await(const input of source){
      const bytes=Buffer.from(input);
      hash.update(bytes); size+=bytes.length;
      if(size>edition.size) throw new Error('Odisseo PDF: dimensione inattesa');
      for(let offset=0;offset<bytes.length;){
        const copy=Math.min(chunkSize-used,bytes.length-offset);
        bytes.copy(block,used,offset,offset+copy);
        offset+=copy; used+=copy;
        if(used===chunkSize) await save();
      }
    }
    if(used) await save();
    if(size!==edition.size||hash.digest('hex')!==edition.sha) throw new Error(`Odisseo PDF ${lang}: copia non identica all’edizione approvata`);
    await rm(folder,{force:true,recursive:true});
    await rename(pending,folder);
    console.log(`Odisseo: edizione ${lang}, ${index} blocchi statici verificati`);
  }catch(e){await rm(pending,{force:true,recursive:true});throw e;}
}));
