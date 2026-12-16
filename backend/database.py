"""
database.py - SQLite Database Management for DevOps Practice Lab

Handles database initialization, connection management, and table setup.
"""

import sqlite3
import os

# Define the database path in the current backend folder
DB_FILE = os.path.join(os.path.dirname(__file__), "devops_lab.db")


def get_db_connection():
    """Establish and return a connection to the SQLite database.
    Configures row_factory so query results can be accessed like dictionaries.
    """
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initialize database tables if they do not exist."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Create the tasks table
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """
    )

    conn.commit()
    conn.close()


if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")

