-- PELAGOS: incontri, firme di presenza e risposte ai questionari.
-- Database D1 separato dal registro soci (binding PELAGOS_DB), giurisdizione UE.
-- Le risposte NON hanno alcun collegamento con le firme: né chiave, né orario, né indirizzo di rete.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS pelagos_sessions (
 id TEXT PRIMARY KEY, activity_id TEXT NOT NULL UNIQUE COLLATE NOCASE, title TEXT NOT NULL, module TEXT NOT NULL,
 day TEXT NOT NULL, hours REAL NOT NULL CHECK(hours>0 AND hours<=12), code TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL CHECK(status IN ('bozza','aperta','questionari','chiusa')),
 forms TEXT NOT NULL, created_at TEXT NOT NULL, updated_by TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS pelagos_signatures (
 id TEXT PRIMARY KEY, session_id TEXT NOT NULL REFERENCES pelagos_sessions(id),
 name TEXT NOT NULL, surname TEXT NOT NULL, moment TEXT NOT NULL CHECK(moment IN ('entrata','uscita')),
 mode TEXT NOT NULL CHECK(mode IN ('disegnata','digitata')), strokes TEXT, notice_version TEXT NOT NULL,
 signed_at TEXT NOT NULL, integrity TEXT NOT NULL, receipt TEXT NOT NULL UNIQUE,
 status TEXT NOT NULL DEFAULT 'da verificare' CHECK(status IN ('da verificare','convalidata','annullata')),
 participant_id TEXT, hours REAL, note TEXT, updated_by TEXT
);
CREATE INDEX IF NOT EXISTS pelagos_signatures_session ON pelagos_signatures(session_id,surname,name);
CREATE UNIQUE INDEX IF NOT EXISTS pelagos_one_count ON pelagos_signatures(session_id,participant_id) WHERE hours IS NOT NULL AND status='convalidata';
CREATE TABLE IF NOT EXISTS pelagos_answers (
 id TEXT PRIMARY KEY, form TEXT NOT NULL, form_version TEXT NOT NULL, activity_id TEXT NOT NULL,
 answers TEXT NOT NULL, day TEXT NOT NULL
) WITHOUT ROWID; -- nessun ordine di arrivo da confrontare con le firme
CREATE INDEX IF NOT EXISTS pelagos_answers_form ON pelagos_answers(form,id);
CREATE TABLE IF NOT EXISTS pelagos_audit (
 id INTEGER PRIMARY KEY AUTOINCREMENT, operation TEXT NOT NULL, entity_id TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL
);
