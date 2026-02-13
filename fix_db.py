import sqlite3

def fix_database():
    print("Attempting to fix database schema...")
    try:
        conn = sqlite3.connect('schemes.db')
        cursor = conn.cursor()
        
        # Check if column exists (optional, but good for safety)
        # SQLite doesn't have IF NOT EXISTS for columns in ALTER TABLE easily, 
        # so we just try and catch.
        
        try:
            print("Adding benefit_amount column...")
            cursor.execute("ALTER TABLE schemes ADD COLUMN benefit_amount VARCHAR DEFAULT '₹1,000 / month'")
            conn.commit()
            print("Successfully added benefit_amount column.")
        except sqlite3.OperationalError as e:
            if "duplicate column" in str(e):
                print("Column already exists.")
            else:
                print(f"Error adding column: {e}")
                
        conn.close()
    except Exception as e:
        print(f"Failed to connect or fix DB: {e}")

if __name__ == "__main__":
    fix_database()
