import {createClient} from '@supabase/supabase-js'
import {url,key} from './public-config.js'
export const accountPreview = location.origin === 'http://localhost:3000' || (location.origin === 'https://akhil-nuthalapati.github.io' && location.pathname.startsWith('/meritmap-ps045/'))
export const client = accountPreview ? createClient(url,key,{auth:{flowType:'pkce',storage:sessionStorage,storageKey:'meritmap-account',detectSessionInUrl:false}}) : null

