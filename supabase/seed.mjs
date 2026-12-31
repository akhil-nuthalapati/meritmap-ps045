import rows from '../data/awards.json' with {type:'json'}
import {writeFileSync} from 'node:fs'
const payload = JSON.stringify(rows).replaceAll("'", "''")
writeFileSync(new URL('./seed.sql', import.meta.url), `insert into public.meritmap_scholarships(id, provider_url, as_of, record)
select id, provider_url, as_of, record from jsonb_to_recordset('${payload}'::jsonb)
as data(id text, provider_url text, as_of date, record jsonb)
on conflict (id) do update set provider_url=excluded.provider_url, as_of=excluded.as_of, record=excluded.record;
`)
