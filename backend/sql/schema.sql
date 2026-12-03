-- MyStree content API: Postgres schema (generated from app/models.py).
-- Regenerate: python -m app.ddl > sql/schema.sql
-- `doctors` matches supabase/migrations/0001_doctors.sql; on a database that
-- already has that table, run only the other statements.

CREATE TABLE IF NOT EXISTS care_packages (
	slug VARCHAR(120) NOT NULL, 
	sort_order INTEGER NOT NULL, 
	published BOOLEAN NOT NULL, 
	name TEXT NOT NULL, 
	content JSONB NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	PRIMARY KEY (slug)
);

CREATE INDEX IF NOT EXISTS ix_care_packages_sort_order ON care_packages (sort_order);

CREATE TABLE IF NOT EXISTS doctors (
	slug TEXT NOT NULL, 
	sort_order INTEGER NOT NULL, 
	published BOOLEAN NOT NULL, 
	category TEXT NOT NULL, 
	name TEXT NOT NULL, 
	title TEXT NOT NULL, 
	specialty TEXT NOT NULL, 
	image TEXT NOT NULL, 
	bio TEXT NOT NULL, 
	background TEXT, 
	credentials TEXT[] NOT NULL, 
	languages TEXT[], 
	experience TEXT[], 
	action_label TEXT, 
	booking_url TEXT, 
	founder BOOLEAN NOT NULL, 
	practises_elsewhere BOOLEAN NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	PRIMARY KEY (slug)
);

CREATE INDEX IF NOT EXISTS ix_doctors_sort_order ON doctors (sort_order);

CREATE TABLE IF NOT EXISTS faq_topics (
	id VARCHAR(64) NOT NULL, 
	label TEXT NOT NULL, 
	sort_order INTEGER NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS ix_faq_topics_sort_order ON faq_topics (sort_order);

CREATE TABLE IF NOT EXISTS faq_entries (
	id SERIAL NOT NULL, 
	topic_id VARCHAR(64) NOT NULL, 
	sort_order INTEGER NOT NULL, 
	question TEXT NOT NULL, 
	answer TEXT NOT NULL, 
	PRIMARY KEY (id), 
	FOREIGN KEY(topic_id) REFERENCES faq_topics (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_faq_entries_topic_id ON faq_entries (topic_id);
