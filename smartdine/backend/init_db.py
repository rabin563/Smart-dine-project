import MySQLdb
import os
from dotenv import load_dotenv

load_dotenv()

def create_db():
    try:
        # Connect without DB name
        db = MySQLdb.connect(
            host=os.getenv('DB_HOST', 'localhost'),
            user=os.getenv('DB_USER', 'root'),
            passwd=os.getenv('DB_PASSWORD', 'root'),
            port=int(os.getenv('DB_PORT', 3306))
        )
        cursor = db.cursor()
        db_name = os.getenv('DB_NAME', 'smartdine')
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
        print(f"Database '{db_name}' ensured.")
        db.close()
    except Exception as e:
        print(f"Error creating database: {e}")

if __name__ == "__main__":
    create_db()
