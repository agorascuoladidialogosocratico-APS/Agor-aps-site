// Copia le sole risorse usate dal modulo in prova-pelagos/pubblico.
import {cpSync,rmSync} from 'node:fs';
const S=new URL('../',import.meta.url),D=new URL('./pubblico/',import.meta.url);rmSync(D,{recursive:true,force:true});
for(const f of['assets/pelagos','assets/agora_icon.png','assets/fonts/dm-sans.woff2','assets/fonts/newsreader.woff2','assets/vendor/agora-qrcode.min.js'])cpSync(new URL(f,S),new URL(f,D),{recursive:true});
