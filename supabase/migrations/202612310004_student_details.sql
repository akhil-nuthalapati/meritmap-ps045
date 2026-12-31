alter table public.meritmap_profiles
 add column display_name text check (char_length(display_name)<=80),
 add column college text check (char_length(college)<=140),
 add column department text check (char_length(department)<=100),
 add column avatar smallint check (avatar between 0 and 8);
