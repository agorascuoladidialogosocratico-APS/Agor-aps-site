import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const files = [
  'assets/book.css',
  'assets/accessibility.css',
  'assets/experience.css',
  'assets/visual-story.css',
  'assets/site-polish.css',
  'assets/whatsapp-chat.css',
  'assets/cinematic-agora.css',
  'assets/cinematic-system.css',
  'assets/cinematic-overture.css',
  'assets/analytics-consent.css'
];
// Exclude only complete rules whose every selector begins with a class
// exclusive to inner pages. Retain all shared selectors, at-rules, comments,
// custom properties and the original source stylesheets in cascade order.
const homeMarkup=readFileSync('index.html','utf8');
if([...homeMarkup.matchAll(/\bclass="([^"]*)"/g)].some(m=>/(?:^|\s)(?:info-page|mag-body)(?:\s|$)/.test(m[1]))){
  throw new Error('Inner-page classes found on homepage; review CSS pruning.');
}
const scoped=/^[ \t]*((?:\.info-page|\.mag-body)(?=[ \t.:#>+~\[])[^{}]*?)\{([^{}]*)\}[ \t]*(?=\r?$)/gm;
let removedRules=0,removedBytes=0;
const prune=source=>source.replace(scoped,(rule,selectors,declarations)=>{
  if(/[\\()\/"'@]/.test(selectors)||!selectors.split(',').every(s=>/^(?:\.info-page|\.mag-body)(?=[ \t.:#>+~\[])/.test(s.trim()))||/\/\*|["'](?:[^"']*[\r\n])/.test(declarations))return rule;
  removedRules++;removedBytes+=Buffer.byteLength(rule);return '';
});
const css = '/* Generated from the original stylesheets, preserving cascade order. */\n'
  + files.map(path => '/* SOURCE: '+path+' */\n'+prune(readFileSync(path,'utf8').trim())+'\n').join('\n');
const digest = createHash('sha256').update(css).digest('hex').slice(0,12);
const bundle='assets/agora-home.css';
writeFileSync(bundle,css);
const home='index.html';
const html=readFileSync(home,'utf8');
const pattern=/(<link rel="stylesheet" href="\/assets\/agora-home\.css\?v=)[^"]+(")/;
if(!pattern.test(html))throw new Error('Homepage is not configured to use the bundled CSS');
const updated=html.replace(pattern,(_,start,end)=>start+digest+end);
if(updated!==html)writeFileSync(home,updated);
console.log('Agorà homepage CSS: '+files.length+' original files bundled, sha256 '+digest+'; '+removedRules+' inner-page-only rules excluded, '+removedBytes+' bytes removed.');
