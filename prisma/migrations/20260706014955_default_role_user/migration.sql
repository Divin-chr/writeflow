-- Set the new default now that 'USER' is committed by the previous migration.
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'USER';
