INSERT INTO "agents" ("id", "name")
VALUES
  (gen_random_uuid(), 'Alice'),
  (gen_random_uuid(), 'Bob'),
  (gen_random_uuid(), 'Charlie'),
  (gen_random_uuid(), 'Diana')
ON CONFLICT DO NOTHING;
