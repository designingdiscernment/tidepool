// Where Beth's pool lives. Both values are public by design: row-level security in the database
// is what protects the rows (see supabase/schema.sql). The service key never goes in this repo.
// With these empty the app keeps saving on this device only.
export const SUPABASE_URL = 'https://rwesgdjmkdvotonwzphk.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_hkzZ8fnYSpOn82FF4fY-kA_Fd3yXxDv';
