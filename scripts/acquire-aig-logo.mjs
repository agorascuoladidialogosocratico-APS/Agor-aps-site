// Temporary retrieval step: official PNG only, no execution of remote content.
import {createHash} from 'node:crypto';
const url='https://agenziagioventu.gov.it/wp-content/uploads/2023/09/Logo-AIG-positivo-1.png';
const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
if(!r.ok||!r.headers.get('content-type')?.includes('image/png'))throw Error('Official image unavailable');
const b=Buffer.from(await r.arrayBuffer());
if(b.length<1000||b.length>500000||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Invalid PNG');
console.log('AIG-PNG-SHA256='+createHash('sha256').update(b).digest('hex'));
console.log('AIG-PNG-DIMENSIONS='+b.readUInt32BE(16)+'x'+b.readUInt32BE(20));
for(let i=0,s=b.toString('base64');i<s.length;i+=2000)console.log('AIG-PNG-PART-'+String(i/2000).padStart(4,'0')+'='+s.slice(i,i+2000));
console.log('AIG-PNG-END');
