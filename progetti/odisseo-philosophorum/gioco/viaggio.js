'use strict';
(() => {
  const ui = {
    it:{title:'Europa senza volare',tag:'Avventura narrativa',intro:'Da Catania a Gottinga e Atene. Sette decisioni per attraversare l’Europa e tornare con qualcosa da condividere.',lang:'Lingua',start:'Parti da Catania',back:'Tappa precedente',next:'Prossima tappa',end:'Apri il diario finale',again:'Rigioca dall’inizio',log:'Diario delle scelte',map:'Quaderno di rotta',athens:'Atene',ithaca:'Itaca',symbolic:'simbolica',district:['Catania','Catania → Gottinga','Gottinga','Gottinga','Atene','Atene','Itaca'],step:'Tappa',you:'Hai raccolto',tokens:['Ascolto','Riscontro','Iniziativa'],done:'Il viaggio continua',recap:'Ora hai un diario di viaggio. Puoi usarlo per scegliere che cosa riportare a chi non c’era.',mission:'La prossima missione',missions:['Cerca una voce che manca. Chiedile la stessa cosa che hai chiesto a chi era già nel gruppo.','Prendi una frase del diario e accostale una fonte. Si capisce quali parole vengono da te?','Prova un’altra rotta. Cambia una sola decisione e racconta che cosa rende possibile.','Riporta una voce, una fonte e una scelta concreta: tre modi per passare il viaggio a qualcun altro.'],final:'Diario di Itaca',note:'Scenari immaginari ispirati al progetto reale. Itaca è una tappa simbolica.',privacy:'Nessun account. Il diario resta aperto solo finché rimani su questa pagina.',project:'Il progetto e il videopodcast',guide:'Gli esercizi del manuale',compass:'Prova la Bussola del viaggio',skip:'Vai al gioco',chosen:'Scelta',pick:'Scegli come proseguire'},
    en:{title:'Europe without flying',tag:'A branching adventure',intro:'From Catania to Göttingen and Athens. Make seven decisions as you cross Europe and return with something worth sharing.',lang:'Language',start:'Leave Catania',back:'Previous stop',next:'Next stop',end:'Open the final journal',again:'Play again from the start',log:'Decision journal',map:'Route notebook',athens:'Athens',ithaca:'Ithaca',symbolic:'symbolic',district:['Catania','Catania → Göttingen','Göttingen','Göttingen','Athens','Athens','Ithaca'],step:'Stop',you:'You collected',tokens:['Listening','Evidence','Initiative'],done:'The journey continues',recap:'You now have a travel journal. Use it to decide what to share with someone who wasn’t there.',mission:'Your next mission',missions:['Find a voice that is missing. Ask them the same thing you asked the people already in the group.','Take a sentence from the journal and put a source beside it. Is it clear which words are yours?','Try another route. Change just one decision and explain what that makes possible.','Bring back a voice, a source and a practical decision: three ways to pass the journey on.'],final:'The Ithaca journal',note:'Fictional scenarios inspired by the real project. Ithaca is a symbolic stop.',privacy:'No account. The journal only lasts while you stay on this page.',project:'The project and video podcast',guide:'Exercises from the handbook',compass:'Try the Journey Compass (Italian)',skip:'Skip to the game',chosen:'Decision',pick:'Choose what to do next'},
    de:{title:'Europa ohne Flugzeug',tag:'Ein Abenteuer mit Entscheidungen',intro:'Von Catania über Göttingen nach Athen. Triff sieben Entscheidungen auf deiner Reise durch Europa und bring etwas mit, das du teilen kannst.',lang:'Sprache',start:'In Catania aufbrechen',back:'Vorige Station',next:'Nächste Station',end:'Reisetagebuch öffnen',again:'Von vorn spielen',log:'Tagebuch der Entscheidungen',map:'Reiseheft',athens:'Athen',ithaca:'Ithaka',symbolic:'symbolisch',district:['Catania','Catania → Göttingen','Göttingen','Göttingen','Athen','Athen','Ithaka'],step:'Station',you:'Gesammelt',tokens:['Zuhören','Belege','Initiative'],done:'Die Reise geht weiter',recap:'Jetzt hast du ein Reisetagebuch. Überlege, was du jemandem mitgeben willst, der nicht dabei war.',mission:'Deine nächste Aufgabe',missions:['Suche eine Stimme, die fehlt. Stelle ihr dieselbe Frage wie den Menschen, die schon in der Gruppe waren.','Wähle einen Satz aus dem Tagebuch und stelle ihm eine Quelle zur Seite. Ist erkennbar, welche Worte von dir stammen?','Probiere eine andere Route. Ändere nur eine Entscheidung und erkläre, was dadurch möglich wird.','Bring eine Stimme, eine Quelle und eine konkrete Entscheidung mit. So kannst du die Reise auf drei Arten weitergeben.'],final:'Das Tagebuch von Ithaka',note:'Erfundene Spielsituationen, angeregt durch das reale Projekt. Ithaka ist eine symbolische Station.',privacy:'Kein Konto. Das Tagebuch bleibt nur geöffnet, solange du auf dieser Seite bist.',project:'Das Projekt und der Videopodcast',guide:'Übungen aus dem Handbuch',compass:'Zum Reisekompass (Italienisch)',skip:'Direkt zum Spiel',chosen:'Entscheidung',pick:'Entscheide, was du jetzt tust'}
  };
  const id = key => document.getElementById(key);
  const routes = window.ROUTES;
  const lang = id('lang');
  let activeLang = 'it';
  let scene = -1;
  let decisions = [];
  const edge = routes.length;
  const set = (key, value) => { id(key).textContent = value; };
  const make = (tag, content, parent) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    parent?.append(node);
    return node;
  };
  const focusTitle = () => id('titolo').focus();
  const live = make('p', '', id('result').parentNode);
  live.className = 'sr';
  live.setAttribute('role','status');
  const compass = make('a', '', id('mission'));
  compass.href = '../sette-sassolini/bussola-del-viaggio/';

  function repaint(focusChoice = null) {
    const t = ui[activeLang];
    const current = routes[scene];
    const finished = scene === edge;
    const points = [0,0,0];
    document.documentElement.lang = activeLang;
    document.title = t.title + ' | Odisseo Philosophorum';
    const fixed = {skip:'skip',langLabel:'lang',atlTitle:'map',project:'project',guide:'guide',logTitle:'log',missionTitle:'mission',back:'back'};
    for (const [k,v] of Object.entries(fixed)) set(k,t[v]);
    id('art').alt = {it:'Illustrazione originale di Odisseo Philosophorum',en:'Original Odisseo Philosophorum illustration',de:'Originalillustration von Odisseo Philosophorum'}[activeLang];
    set('athens',t.athens);
    set('ithaca',t.ithaca + ' ');
    make('span','· '+t.symbolic,id('ithaca'));
    const city = scene <= 0 ? 0 : scene <= 3 ? 1 : scene <= 5 ? 2 : 3;
    Array.from(id('cities').children).forEach((item,p) => {
      if (p === city) item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    });
    id('coords').textContent = current?.coordinates || (finished ? '↶' : '37.50° N');
    id('choices').replaceChildren();
    id('steps').replaceChildren();
    id('journal').replaceChildren();
    id('tokens').replaceChildren();
    id('actions').hidden = false;
    id('steps').hidden = !current;
    id('back').hidden = scene < 0;
    id('result').hidden = true;
    id('mission').hidden = !finished;
    id('log').hidden = decisions.length === 0;
    id('forward').disabled = !!current && decisions[scene] === undefined;
    id('log').open = finished;
    set('flag', current ? t.step+' '+(scene+1)+'/'+edge+' · '+t.district[scene] : finished ? t.done : t.tag);
    set('titolo',current ? current[activeLang][0] : finished ? t.final : t.title);
    set('story',current ? current[activeLang][1] : finished ? t.recap : t.intro);
    set('note',scene < 0 ? t.note+' '+t.privacy : t.note);
    set('forward',finished ? t.again : scene === -1 ? t.start : scene === edge-1 ? t.end : t.next);

    decisions.forEach((value,i) => {
      const row = routes[i];
      points[row.points[value]]++;
      make('li',t.district[i]+' · '+row[activeLang][2+2*value],id('journal'));
    });
    if (current) {
      for (let i=0;i<edge;i++) {
        const step = make('li',undefined,id('steps'));
        if (i<scene) step.className='done';
        if (i===scene) step.setAttribute('aria-current','step');
        make('span',t.step+' '+(i+1),step).className='sr';
      }
      id('choices').setAttribute('role','group');
      id('choices').setAttribute('aria-label',t.pick);
      [0,1].forEach(choice => {
        const button = make('button',undefined,id('choices'));
        button.type = 'button';
        button.className = 'choice';
        button.setAttribute('aria-pressed',String(decisions[scene] === choice));
        make('span',choice === 0 ? 'A' : 'B',button).setAttribute('aria-hidden','true');
        make('span',current[activeLang][2+choice*2],button);
        button.addEventListener('click',() => {
          if (decisions[scene] !== choice) {
            decisions = decisions.slice(0,scene);
            decisions[scene] = choice;
          }
          repaint(choice);
          live.textContent = t.chosen+' '+(choice===0?'A':'B')+'. '+id('stamp').textContent+'. '+id('effect').textContent;
        });
      });
      const selected = decisions[scene];
      if (selected !== undefined) {
        id('result').hidden = false;
        set('stamp',t.you+': '+t.tokens[current.points[selected]]);
        set('effect',current[activeLang][3+selected*2]);
      }
    } else {
      id('choices').removeAttribute('role');
      id('choices').removeAttribute('aria-label');
    }
    if (finished) {
      const highest = Math.max(...points);
      const ties = points.filter(p=>p === highest).length;
      set('missionText',t.missions[ties>1 ? 3 : points.indexOf(highest)]);
      points.forEach((p,i) => make('li',t.tokens[i]+': '+p,id('tokens')));
      compass.textContent = t.compass;
    }
    if (focusChoice !== null) id('choices').children[focusChoice].focus({preventScroll:true});
  }
  id('forward').addEventListener('click',() => {
    if (scene >= 0 && scene < edge && decisions[scene] === undefined) return;
    if (scene === edge) { scene = -1; decisions = []; }
    else scene++;
    live.textContent = '';
    repaint();
    focusTitle();
  });
  id('back').addEventListener('click',() => {
    if (scene >= 0) scene--;
    live.textContent = '';
    repaint();
    focusTitle();
  });
  lang.addEventListener('change',() => {
    if (!Object.hasOwn(ui,lang.value)) return;
    activeLang = lang.value;
    live.textContent = '';
    repaint();
  });
  repaint();
  id('locale').hidden = false;
})();
