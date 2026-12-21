-- Supabase exposes the public schema through its REST/GraphQL API to the "anon" and "authenticated" roles.
-- This site never uses that API: the server talks to Postgres directly as the table owner. So switch on
-- row level security (no policies = no access) and remove those roles' grants. Does nothing on plain Postgres.
-- Only objects this role owns are touched: Supabase can add its own objects to public (for example the
-- rls_auto_enable function behind the "auto-enable RLS" setting), and revoking on those fails with 42501.
do $$
declare t record;
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    for t in select c.oid::regclass as rel, c.relkind from pg_class c join pg_namespace n on n.oid = c.relnamespace
             where n.nspname = 'public' and c.relkind in ('r','p','v','m','S','f') and pg_has_role(current_user, c.relowner, 'USAGE') loop
      if t.relkind in ('r','p') then execute format('alter table %s enable row level security', t.rel); end if;
      if t.relkind = 'S' then execute format('revoke all on sequence %s from anon, authenticated', t.rel);
      else execute format('revoke all on %s from anon, authenticated', t.rel); end if;
    end loop;
    for t in select p.oid::regprocedure as fn from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.prokind in ('f','p') and pg_has_role(current_user, p.proowner, 'USAGE') loop
      execute format('revoke all on routine %s from anon, authenticated', t.fn);
    end loop;
    execute 'alter default privileges in schema public revoke all on tables from anon, authenticated';
    execute 'alter default privileges in schema public revoke all on sequences from anon, authenticated';
    execute 'alter default privileges in schema public revoke all on functions from anon, authenticated';
  end if;
end $$;
