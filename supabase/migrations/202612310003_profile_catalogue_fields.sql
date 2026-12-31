alter table public.meritmap_profiles
 add column gender text check(gender in ('Female','Male','Other')),
 add column disability text check(disability in ('Yes','No')),
 drop constraint meritmap_profiles_program_check,drop constraint meritmap_profiles_state_check,drop constraint meritmap_profiles_category_check,
 add constraint valid_program check(program in ('B.Tech','B.Sc','B.Com','B.A.','BFA','M.Sc','MBA','B.E','B.Arch','MBBS','BAMS','BHMS','BDS','UG','PG','Diploma','ITI','PhD','Class 1-8','Class 9-10','Class 11-12')),
 add constraint valid_state check(state in ('Andhra Pradesh','Telangana','Karnataka','Kerala','Tamil Nadu','Other state','Maharashtra','West Bengal','Uttar Pradesh','Chhattisgarh')),
 add constraint valid_category check(category in ('General','SC','ST','OBC','EWS','BC','EBC','DNT','Kapu','Minority'));
