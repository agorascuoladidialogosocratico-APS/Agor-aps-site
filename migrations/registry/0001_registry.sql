PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS registry_members (
 id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE COLLATE NOCASE,
 name TEXT NOT NULL, surname TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('pending','active','ceased')),
 admitted_on TEXT, admission_ref TEXT, ceased_on TEXT, cessation_ref TEXT,
 created_at TEXT NOT NULL, updated_by TEXT NOT NULL,
 CHECK(status='pending' OR (admitted_on IS NOT NULL AND admission_ref IS NOT NULL)),
 CHECK(status!='ceased' OR (ceased_on IS NOT NULL AND cessation_ref IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS registry_cards (
 id TEXT PRIMARY KEY, member_id TEXT NOT NULL REFERENCES registry_members(id),
 code TEXT NOT NULL COLLATE NOCASE, year INTEGER NOT NULL,
 token_hash TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL,
 expires_on TEXT NOT NULL, revoked_at TEXT, revocation_ref TEXT, updated_by TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS registry_current_card ON registry_cards(member_id,year) WHERE revoked_at IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS registry_current_code ON registry_cards(code,year) WHERE revoked_at IS NULL;
CREATE TABLE IF NOT EXISTS registry_audit (
 id INTEGER PRIMARY KEY AUTOINCREMENT, entity TEXT NOT NULL, entity_id TEXT NOT NULL,
 operation TEXT NOT NULL, actor TEXT NOT NULL, at TEXT NOT NULL
);
CREATE TRIGGER IF NOT EXISTS registry_member_insert AFTER INSERT ON registry_members BEGIN
 INSERT INTO registry_audit(entity,entity_id,operation,actor,at) VALUES('member',NEW.id,'created',NEW.updated_by,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
CREATE TRIGGER IF NOT EXISTS registry_member_update AFTER UPDATE ON registry_members BEGIN
 INSERT INTO registry_audit(entity,entity_id,operation,actor,at) VALUES('member',NEW.id,NEW.status,NEW.updated_by,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
CREATE TRIGGER IF NOT EXISTS registry_card_insert AFTER INSERT ON registry_cards BEGIN
 INSERT INTO registry_audit(entity,entity_id,operation,actor,at) VALUES('card',NEW.id,'issued',NEW.updated_by,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
CREATE TRIGGER IF NOT EXISTS registry_card_update AFTER UPDATE ON registry_cards BEGIN
 INSERT INTO registry_audit(entity,entity_id,operation,actor,at) VALUES('card',NEW.id,'revoked',NEW.updated_by,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
END;
