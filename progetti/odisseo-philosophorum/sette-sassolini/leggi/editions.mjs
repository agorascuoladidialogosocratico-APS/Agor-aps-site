const root='https://github.com/agorascuoladidialogosocratico-APS/Agor-aps-site/releases/download/odisseo-manuale-digitale-2026-12-20/';
export const editions={
  it:{file:'Sette-sassolini-nella-scarpa-IT-v29.pdf',size:98324420,sha:'ffb66b3addc82ed33da46d24d38c60bd649690e0df71a73b71c2be1f159af033'},
  en:{file:'Seven-Pebbles-in-Your-Shoe-EN.pdf',size:44407016,sha:'7fe7c9e31e7ea86b9a6226d3355fa14073cb70859e999791e1f2d429aab04cd2'},
};
export const downloadURL=language=>root+editions[language].file;
export const firstOfSpread=page=>page===1?1:page-page%2;
export const spreadPath=(language,page)=>'pagine/v2-'+editions[language].sha.slice(0,12)+'/'+firstOfSpread(page)+'.pdf';
