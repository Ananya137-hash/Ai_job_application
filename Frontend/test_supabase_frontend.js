import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read .env file manually
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('FRONTEND_STATUS: FAILED - Frontend/.env file does not exist.');
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx !== -1) {
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    envVars[key] = val;
  }
}

const url = envVars['VITE_SUPABASE_URL'];
const key = envVars['VITE_SUPABASE_ANON_KEY'];

if (!url || url.includes('your_')) {
  console.log('FRONTEND_STATUS: FAILED - VITE_SUPABASE_URL is missing or still placeholder.');
  process.exit(1);
}

if (!key || key.includes('your_')) {
  console.log('FRONTEND_STATUS: FAILED - VITE_SUPABASE_ANON_KEY is missing or still placeholder.');
  process.exit(1);
}

try {
  const host = new URL(url).host;
  console.log(`FRONTEND_STATUS: URL Host: ${host}`);
  
  const supabase = createClient(url, key);

  // Test 1: Verify anon key against auth endpoint
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: 'ping_test@nonexistent.example',
    password: 'dummy_password_for_check_only'
  });

  if (authError && authError.message && authError.message.toLowerCase().includes('api key')) {
    console.log(`FRONTEND_STATUS: FAILED - Anon key rejected by Supabase: ${authError.message}`);
    process.exit(1);
  }

  // "Invalid login credentials" means the key was authenticated and the Auth server processed the request!
  console.log('FRONTEND_STATUS: Auth ping response:', authError ? authError.message : 'OK');
  console.log('FRONTEND_STATUS: SUCCESS - Frontend is properly connected and VITE_SUPABASE_ANON_KEY is valid!');
} catch (err) {
  console.log(`FRONTEND_STATUS: ERROR - ${err.message}`);
  process.exit(1);
}
