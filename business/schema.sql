CREATE TABLE IF NOT EXISTS profiles (
 slug TEXT PRIMARY KEY, owner_id TEXT, form_type TEXT NOT NULL DEFAULT 'appointment', name TEXT NOT NULL, industry TEXT NOT NULL, city TEXT NOT NULL,
 description TEXT NOT NULL, phone TEXT NOT NULL, service TEXT NOT NULL,
 plan TEXT NOT NULL CHECK(plan IN ('web','records','auto')),
 state TEXT NOT NULL CHECK(state IN ('draft','trial','active','paused','cancelled')),
 until_date TEXT NOT NULL, updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS requests (
 id TEXT PRIMARY KEY, profile TEXT REFERENCES profiles(slug), form_type TEXT NOT NULL DEFAULT 'inquiry', preferred TEXT, business TEXT NOT NULL, phone TEXT NOT NULL,
 plan TEXT NOT NULL, note TEXT NOT NULL, stage TEXT NOT NULL DEFAULT 'new' CHECK(stage IN ('new','contact','won','closed')),
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, followup TEXT NOT NULL, updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS request_queue ON requests(stage,followup);
CREATE INDEX IF NOT EXISTS profile_owner ON profiles(owner_id);
CREATE INDEX IF NOT EXISTS request_profile ON requests(profile);
CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, amount INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS changes (
 id INTEGER PRIMARY KEY, slug TEXT NOT NULL, plan TEXT NOT NULL, state TEXT NOT NULL, until_date TEXT NOT NULL, changed TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TRIGGER IF NOT EXISTS log_create AFTER INSERT ON profiles BEGIN
 INSERT INTO changes(slug,plan,state,until_date) VALUES(new.slug,new.plan,new.state,new.until_date);
END;
CREATE TRIGGER IF NOT EXISTS log_change AFTER UPDATE ON profiles WHEN old.plan<>new.plan OR old.state<>new.state OR old.until_date<>new.until_date BEGIN
 INSERT INTO changes(slug,plan,state,until_date) VALUES(new.slug,new.plan,new.state,new.until_date);
END;

CREATE TABLE IF NOT EXISTS card_jobs (
 id TEXT PRIMARY KEY, profile TEXT NOT NULL REFERENCES profiles(slug),
 kind TEXT NOT NULL CHECK(kind IN ('gift','extra','custom')),
 brief TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'requested',
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS one_gift ON card_jobs(profile) WHERE kind='gift' AND status!='cancelled';
CREATE INDEX IF NOT EXISTS jobs_profile ON card_jobs(profile,created);

CREATE TABLE IF NOT EXISTS work_items (
 id TEXT PRIMARY KEY,profile TEXT NOT NULL REFERENCES profiles(slug),kind TEXT NOT NULL CHECK(kind IN ('web','auto')),
 title TEXT NOT NULL, state TEXT NOT NULL, due TEXT NOT NULL, notes TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS work_by_customer ON work_items(profile,kind);
