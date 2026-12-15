-- Unpublished edits to live pages/articles are kept here so the live version stays online until "Publish".
alter table pages add column if not exists draft jsonb;
alter table articles add column if not exists draft jsonb;
