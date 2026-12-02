# Benchmark skill audiovisive — 2 dicembre 2026
Confronto qualitativo di 11 file SKILL.md effettivamente recuperati tramite GitHub. Non è benchmark di rendering o installazione. I progetti terzi non sono stati eseguiti; sono state adottate regole pertinenti con strumenti locali. Non eseguire script non revisionati né acquistare licenze.
| Skill / fonte | Valore per Agorà | Decisione |
|---|---|---|
| [remotion-markup](https://github.com/remotion-dev/skills/blob/main/skills/remotion-markup/SKILL.md) | Timing deterministico da fps; animazioni da frame; componenti piccoli | Adottare il principio; Remotion non eseguito |
| [remotion-captions](https://github.com/remotion-dev/skills/blob/main/skills/remotion-captions/SKILL.md) | Cue strutturati con inizio/fine e confidenza | Adottare in futuro con trascrizione verificata |
| [gsap-core](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-core/SKILL.md) | Easing, trasformazioni, controllo della sequenza | Applicato come principio (smoothstep, zoom/pan) |
| [gsap-timeline](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-timeline/SKILL.md) | Sequenze e tempi espliciti | Adottato: sei scene temporizzate |
| [gsap-performance](https://github.com/greensock/gsap-skills/blob/main/skills/gsap-performance/SKILL.md) | Trasformazioni e risorse riusate | Adottato: illustrazioni rasterizzate una volta |
| [motion-graphics](https://github.com/Mort1d/motion-graphics-skills/blob/main/skills/motion-graphics/SKILL.md) | Direzione, anteprime, QA e master | Adottato il processo; nessuna musica automatica |
| [video-motion-craft](https://github.com/vibegameengine/video-motion-craft/blob/main/SKILL.md) | Livelli visivi, grana, camera lenta, easing | Adottati come criteri; non l'intero toolkit |
| [video-editing](https://github.com/gitethanwoo/video-editing/blob/main/skills/video-editing/SKILL.md) | Ispezione sorgenti, motore minimo, contact sheet | Adottato: FFprobe e rendering locale |
| [animated-video](https://github.com/goodnight000/cstack/blob/main/skills/animated-video/SKILL.md) | Metafore visive coerenti con il concetto; colori con significato | Adottato: maschere, agorà, occhi, bivio, libro |
| [remotion-ffmpeg-skill](https://github.com/kajisho5/remotion-ffmpeg-skill/blob/main/SKILL.md) | Misurazione prima di animazione, verifica output verticale | Adottato il principio; no jump cut automatici sulle pause espressive |
| [remotion-graphics](https://github.com/agamm/video-agent/blob/main/.claude/skills/remotion-graphics/SKILL.md) | Overlay separati, cue da trascrizione, costo/licenze | Valutato; no Remotion installato o licenza presunta |
## Priorità
1. Ritmo voce e correttezza filosofica; 2. estetica originale coerente; 3. QA tecnica; 4. allineamento verbatim mediante WhisperX solo se disponibile e poi revisione; 5. eventuale motore Remotion previa verifica licenza. V2 resa effettiva con Python/Pillow, SVG/CairoSVG, OpenCV, FFmpeg. Non è una modellazione 3D né un'animazione di personaggi articolati: è motion design 2D con rilievo simulato, zoom/pan e cambi scena.
