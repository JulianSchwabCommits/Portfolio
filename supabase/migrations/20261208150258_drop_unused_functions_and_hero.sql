-- Keep a copy in a schema the API does not expose
create schema if not exists backup;
revoke all on schema backup from public, anon, authenticated;

create table backup.functions as
select p.oid::regprocedure::text as signature, pg_get_functiondef(p.oid) as definition
from pg_proc p
where p.pronamespace = 'public'::regnamespace
  and p.prokind = 'f'
  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');
alter table backup.functions enable row level security;

create table backup.hero as table public.hero;
alter table backup.hero enable row level security;

-- Leftovers from the removed analytics and chat features
drop function
  public.add_chat_message(uuid, text, text, boolean),
  public.calculate_growth_rate(numeric, numeric),
  public.create_table_functions(),
  public.get_active_sessions(integer),
  public.get_analytics_metrics(integer),
  public.get_browser_usage(),
  public.get_daily_visitors(integer),
  public.get_device_distribution(),
  public.get_heatmap_data(text),
  public.get_interaction_types(),
  public.get_operating_systems(),
  public.get_table_columns(text),
  public.get_tables(),
  public.get_time_on_site(),
  public.get_top_pages(integer),
  public.get_traffic_sources(),
  public.get_visitor_countries(integer),
  public.get_visitor_engagement(),
  public.get_weekly_visitors(integer),
  public.record_page_view(text, text, text, text, text, text, text),
  public.record_user_interaction(text, text, text, text, text, text, text, integer, integer, text, text),
  public.start_chat_conversation(text, text, text, text, text),
  public.update_timestamp();

drop table public.hero;
