create table public.meritmap_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 program text check(program in ('B.Tech','B.Sc','B.Com','B.A.','BFA','M.Sc','MBA')),
 year text check(year in ('1st year','2nd year','3rd year','4th year')),
 score numeric(5,2) check(score between 0 and 100),
 income text check(income in ('Up to ₹2 lakh','₹2–3 lakh','₹2–4 lakh','₹3–5 lakh','Above ₹5 lakh')),
 category text check(category in ('General','SC','ST','OBC','EWS')),
 state text check(state in ('Andhra Pradesh','Telangana','Karnataka','Kerala','Tamil Nadu','Other state'))
);
alter table public.meritmap_profiles enable row level security;
revoke all on public.meritmap_profiles from public, anon, authenticated;
grant select, insert, update, delete on public.meritmap_profiles to authenticated;
create policy own_profile on public.meritmap_profiles for all to authenticated
 using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
