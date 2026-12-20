const stage=(page, it, en, path=null, activityPage=null)=>({page:{it:page,en:page},title:{it,en},path,activityPage});
export const stages = [
  stage(1,'Mappa del manuale','Handbook map'),
  stage(34,'Partire con una domanda','Start with a question','01-partire/',67),
  stage(68,'Muoversi insieme','Travel together','02-muoversi/',101),
  stage(102,'Abitare le parole','Live with words','03-parole/',135),
  stage(136,'Prendere parte alla vita comune','Take part in public life','04-partecipare/',169),
  stage(170,'Guardare, conoscere, distinguere','Look, learn and tell things apart','05-guardare/',203),
  stage(204,'Capire ciò che si è capito','Work out what we’ve learned','06-quattro-carte/',237),
  stage(238,'Restituire e ripartire','Give back and set out again','07-restituire/',261),
  stage(270,'Bussola del viaggio','Travel compass','bussola-del-viaggio/',270),
  stage(272,'Crediti delle opere','Plate credits'),
  stage(273,'Tre poesie per il viaggio','Three poems for the journey'),
  stage(276,'Nota dell’edizione','Edition note','leggere-i-simboli/',276),
];
