import sqlite3
import os
import json
from datetime import datetime

DB_NAME = "analysis_history.db"

def get_connection():
    db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), DB_NAME)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            filename TEXT,
            words_processed INTEGER,
            sentences_count INTEGER,
            raw_data TEXT
        )
    ''')
    conn.commit()
    conn.close()

def save_analysis(raw_text, result_data):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        perf = result_data.get("performance", {})
        cursor.execute('''
            INSERT INTO analyses (timestamp, filename, words_processed, sentences_count, raw_data)
            VALUES (?, ?, ?, ?, ?)
        ''', (
            datetime.now().isoformat(),
            "Input Text",
            perf.get("words_processed", 0),
            perf.get("sentences_processed", 0),
            json.dumps(result_data)
        ))
        conn.commit()
        return cursor.lastrowid
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def get_history(limit=10):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM analyses ORDER BY id DESC LIMIT ?', (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

# НОВАЯ ФУНКЦИЯ ДЛЯ ОБНОВЛЕНИЯ РЕДАКТИРОВАННЫХ ДАННЫХ
def update_analysis(analysis_id: int, updated_result: dict):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        perf = updated_result.get("performance", {})
        cursor.execute('''
            UPDATE analyses
            SET raw_data = ?, words_processed = ?, sentences_count = ?
            WHERE id = ?
        ''', (
            json.dumps(updated_result),
            perf.get("words_processed", 0),
            perf.get("sentences_processed", 0),
            analysis_id
        ))
        conn.commit()
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()