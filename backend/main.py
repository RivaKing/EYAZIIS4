from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from pathlib import Path
import os

from .nlp_lib import SyntaxAnalyzerLib
from . import database

app = FastAPI()
analyzer = SyntaxAnalyzerLib()
database.init_db()

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
STATIC_DIR = FRONTEND_DIR / "static"

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

@app.get("/", response_class=HTMLResponse)
async def read_root():
    with open(FRONTEND_DIR / "index.html", "r", encoding="utf-8") as f:
        return f.read()

@app.post("/analyze")
async def analyze_endpoint(request: Request):
    try:
        data = await request.json()
        text = data.get("text", "").strip()
        if not text:
            raise HTTPException(400, "Пустой текст")
        result = analyzer.analyze_text(text)
        db_id = database.save_analysis(text, result)
        result["metadata"]["db_id"] = db_id
        return JSONResponse(content=result)
    except Exception as e:
        raise HTTPException(500, detail=str(e))

@app.get("/api/history")
async def get_history():
    try:
        return database.get_history()
    except Exception as e:
        return {"error": str(e)}

# НОВЫЙ ЭНДПОИНТ ДЛЯ СОХРАНЕНИЯ РЕДАКТИРОВАНИЙ
@app.put("/api/update/{analysis_id}")
async def update_analysis(analysis_id: int, request: Request):
    try:
        updated_data = await request.json()
        database.update_analysis(analysis_id, updated_data)
        return {"status": "ok"}
    except Exception as e:
        raise HTTPException(500, detail=str(e))