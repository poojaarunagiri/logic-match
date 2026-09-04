import sys
import os

# Add backend directory to sys.path
backend_path = os.path.join(os.path.dirname(__file__), '..', 'backend')
if backend_path not in sys.path:
    sys.path.insert(0, backend_path)

from app import app
from database import get_db, init_db
from seed_data import seed

# Auto initialize database if in serverless environment
try:
    init_db()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) as count FROM users")
    user_count = cursor.fetchone()["count"]
    conn.close()
    if user_count == 0:
        seed()
except Exception as e:
    print("Serverless database startup:", e)

# Expose app for WSGI / Vercel Serverless Function
