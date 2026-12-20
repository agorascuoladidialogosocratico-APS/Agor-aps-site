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

import {readFile,writeFile,rename,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName} from 'pdf-lib';
import {spreadPath,downloadURL,editions} from '../progetti/odisseo-philosophorum/sette-sassolini/leggi/editions.mjs';
const web = new URL('../progetti/odisseo-philosophorum/sette-sassolini/leggi/',import.meta.url);
for(const [lang,edition] of Object.entries(editions)){
  const folder=new URL('./',new URL(spreadPath(lang,1),web));
  const pending=new URL(folder.href.replace(/\/$/,'-partial/'));
  const local=process.env[`ODISSEO_${lang.toUpperCase()}_PDF`];
  await rm(pending,{force:true,recursive:true});
  await mkdir(pending,{recursive:true});
  try {
    let source;
    if(local) source=await readFile(local);
    else {
      const response=await fetch(downloadURL(lang),{signal:AbortSignal.timeout(120000)});
      if(!response.ok||!response.body) throw new Error(`Odisseo PDF ${lang}: HTTP ${response.status}`);
      source=Buffer.from(await response.arrayBuffer());
    }
    if(source.length!==edition.size||createHash('sha256').update(source).digest('hex')!==edition.sha)
      throw new Error(`Odisseo PDF ${lang}: copia non identica all’edizione approvata`);
    const exact=await PDFDocument.load(source,{updateMetadata:false});
    if(exact.getPageCount()!==276) throw new Error('Conteggio pagine inatteso');
    // Keep source drawing instructions and resources; links use an exact global page manifest in the reader.
    // Dropping annotations here avoids copying the rest of the original PDF through destinations.
    for(const page of exact.getPages()) page.node.delete(PDFName.of('Annots'));
    for(let i=0;i<276;){
      const picks=i===0||i===275?[i]:[i,i+1];
      const spread=await PDFDocument.create({updateMetadata:false});
      for(const page of await spread.copyPages(exact,picks)) spread.addPage(page);
      const data=await spread.save();
      if(data.length>25*1024*1024)throw new Error('Doppia pagina oltre il limite di pubblicazione');
      await writeFile(new URL((i+1)+'.pdf',pending),data);
      i+=picks.length;
    }
    await rm(folder,{force:true,recursive:true});
    await rename(pending,folder);
    console.log(`Odisseo: edizione ${lang}, 139 pagine e doppie pagine statiche, fonte verificata`);
  }catch(e){await rm(pending,{force:true,recursive:true});throw e;}
}
