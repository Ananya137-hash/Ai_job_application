import os
from pathlib import Path
from dotenv import load_dotenv

# Explicitly load from Backend/.env
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not url or url.strip() == "" or "your_" in url:
    print("BACKEND_STATUS: FAILED - SUPABASE_URL is not set or is still a placeholder.")
elif not key or key.strip() == "" or "your_" in key:
    print("BACKEND_STATUS: FAILED - SUPABASE_SERVICE_ROLE_KEY is not set or is still a placeholder.")
else:
    print(f"BACKEND_STATUS: Credentials found. Target URL host: {url.split('//')[-1].split('/')[0]}")
    try:
        from supabase import create_client
        client = create_client(url, key)
        
        # Test service_role key using auth admin
        users = client.auth.admin.list_users()
        print("BACKEND_STATUS: SUCCESS - Backend is properly connected! Service role key is valid and working.")
    except Exception as e:
        print(f"BACKEND_STATUS: ERROR during connection test: {type(e).__name__} - {e}")
