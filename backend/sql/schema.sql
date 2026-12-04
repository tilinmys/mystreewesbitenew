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

CREATE TABLE IF NOT EXISTS package_bookings (
	id SERIAL NOT NULL, 
	reference VARCHAR(16) NOT NULL, 
	idempotency_key VARCHAR(64) NOT NULL, 
	package_slug VARCHAR(120) NOT NULL, 
	package_name TEXT NOT NULL, 
	booking_for VARCHAR(16) NOT NULL, 
	patient_name TEXT NOT NULL, 
	patient_age INTEGER, 
	contact_name TEXT, 
	phone VARCHAR(16) NOT NULL, 
	email TEXT, 
	contact_method VARCHAR(16) NOT NULL, 
	preferred_date DATE, 
	preferred_time VARCHAR(16) NOT NULL, 
	visited_before BOOLEAN, 
	notes TEXT, 
	consent_text TEXT NOT NULL, 
	consented_at TIMESTAMP WITH TIME ZONE NOT NULL, 
	status VARCHAR(16) NOT NULL, 
	admin_note TEXT, 
	source VARCHAR(32) NOT NULL, 
	created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL, 
	PRIMARY KEY (id), 
	UNIQUE (reference), 
	UNIQUE (idempotency_key)
);

CREATE INDEX IF NOT EXISTS ix_package_bookings_package_slug ON package_bookings (package_slug);

CREATE INDEX IF NOT EXISTS ix_package_bookings_phone ON package_bookings (phone);

CREATE INDEX IF NOT EXISTS ix_package_bookings_status_created ON package_bookings (status, created_at);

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
