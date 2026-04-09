import uvicorn
import sys
import os

# Добавляем корневую папку в путь, чтобы backend видел database.py
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

if __name__ == "__main__":
    print("🚀 Запуск Syntax Analyzer Pro...")
    # Запуск uvicorn. app импортируется как backend.main:app
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)