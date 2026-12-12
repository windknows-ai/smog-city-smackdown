/* Account service configuration. Filled in by the owner/Codex once the Supabase test project exists
 * (account-system-api.md §1): only the project URL and the *publishable* key belong here — never a
 * service-role key, database password or email credentials. Left empty, the account service is shown
 * as "not open yet" and everyone plays as a guest. Example:
 * window.SMOG_ACCOUNT_CONFIG = { url:'https://xxxx.supabase.co', publishableKey:'sb_publishable_...', redirectTo:'https://smog-city-smackdown.vercel.app/' };
 */
window.SMOG_ACCOUNT_CONFIG = window.SMOG_ACCOUNT_CONFIG || null;
