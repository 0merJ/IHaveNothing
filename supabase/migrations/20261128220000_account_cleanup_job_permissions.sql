begin;

revoke all on table public.account_storage_cleanup_jobs
  from public, anon, authenticated, service_role;
grant select, delete on table public.account_storage_cleanup_jobs
  to service_role;

commit;
