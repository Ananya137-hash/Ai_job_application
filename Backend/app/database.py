import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Load the environment variables from the .env file
load_dotenv()

# Grab the keys
url: str = os.getenv("SUPABASE_URL")
key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

# Create the connection
supabase: Client = create_client(url, key)