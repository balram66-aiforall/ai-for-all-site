-- Downloads, ratings and comments on the builds pages (app/api/builds/).
-- No visitor's address is kept. "visitor" in build_downloads and "day_ip" elsewhere are a hash of the address (the /64 for
-- IPv6), the day and a secret salt (BUILDS_SALT): it changes every day and cannot be turned back into the address without
-- the salt, and the API blanks day_ip once its day is over. build_ratings.visitor is a random id from a cookie.
-- build_counts holds each build's totals, kept in step by the triggers below, so a page view reads one small row per build.
CREATE TABLE IF NOT EXISTS build_counts (
  slug TEXT PRIMARY KEY,
  downloads INTEGER NOT NULL DEFAULT 0,
  ratings INTEGER NOT NULL DEFAULT 0,
  stars INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS build_downloads (
  slug TEXT NOT NULL,
  day TEXT NOT NULL,
  visitor TEXT NOT NULL,
  PRIMARY KEY (slug, day, visitor)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS build_ratings (
  slug TEXT NOT NULL,
  visitor TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  day_ip TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (slug, visitor)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS build_ratings_day_ip_idx ON build_ratings (day_ip, slug);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS build_ratings_created_idx ON build_ratings (created_at);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS build_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  body TEXT NOT NULL,
  day_ip TEXT NOT NULL,
  created_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS build_comments_slug_idx ON build_comments (slug, id);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS build_comments_day_ip_idx ON build_comments (day_ip, created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS build_comments_created_idx ON build_comments (created_at);
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_downloads_count AFTER INSERT ON build_downloads BEGIN
  INSERT OR IGNORE INTO build_counts (slug) VALUES (NEW.slug);
  UPDATE build_counts SET downloads = downloads + 1 WHERE slug = NEW.slug;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_ratings_add AFTER INSERT ON build_ratings BEGIN
  INSERT OR IGNORE INTO build_counts (slug) VALUES (NEW.slug);
  UPDATE build_counts SET ratings = ratings + 1, stars = stars + NEW.stars WHERE slug = NEW.slug;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_ratings_change AFTER UPDATE OF stars ON build_ratings BEGIN
  UPDATE build_counts SET stars = stars - OLD.stars + NEW.stars WHERE slug = NEW.slug;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_ratings_remove AFTER DELETE ON build_ratings BEGIN
  UPDATE build_counts SET ratings = ratings - 1, stars = stars - OLD.stars WHERE slug = OLD.slug;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_comments_add AFTER INSERT ON build_comments BEGIN
  INSERT OR IGNORE INTO build_counts (slug) VALUES (NEW.slug);
  UPDATE build_counts SET comments = comments + 1 WHERE slug = NEW.slug;
END;
--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS build_comments_remove AFTER DELETE ON build_comments BEGIN
  UPDATE build_counts SET comments = comments - 1 WHERE slug = OLD.slug;
END;
