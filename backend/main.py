"""
FastAPI backend for the RAG Semantic Search Pipeline.
Endpoints:
  POST /upload        — ingest a document
  POST /ask           — RAG query (retrieval + generation)
  POST /search        — pure semantic search (no generation)
  GET  /documents     — list indexed documents
  DELETE /index       — clear the entire index
"""

import os
import shutil
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from rag_pipeline import RAGPipeline

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="RAG Semantic Search API",
    description="LangChain + FAISS powered Retrieval-Augmented Generation",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("data/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Singleton pipeline instance
pipeline = RAGPipeline()

# Serve the frontend
frontend_path = Path(__file__).parent.parent / "frontend"
if frontend_path.exists():
    app.mount("/app", StaticFiles(directory=str(frontend_path), html=True), name="frontend")


# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------

class QueryRequest(BaseModel):
    query: str
    top_k: int = 5


class SearchRequest(BaseModel):
    query: str
    top_k: int = 5


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/")
async def root():
    return {"message": "RAG Semantic Search API is running. Visit /docs for API reference."}


@app.get("/health")
async def health():
    return {"status": "ok", "indexed_documents": len(pipeline.get_indexed_documents())}


@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """Upload and index a document (PDF or TXT)."""
    allowed_types = {".pdf", ".txt", ".md"}
    suffix = Path(file.filename).suffix.lower()

    if suffix not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{suffix}'. Allowed: {', '.join(allowed_types)}",
        )

    # Save to disk
    dest = UPLOAD_DIR / file.filename
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        doc_info = pipeline.ingest_document(str(dest), file.filename)
    except Exception as e:
        dest.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Ingestion failed: {str(e)}")

    return JSONResponse(
        status_code=200,
        content={
            "message": f"'{file.filename}' indexed successfully.",
            "document": doc_info,
        },
    )


@app.post("/ask")
async def ask(request: QueryRequest):
    """RAG query — returns an AI-generated answer grounded in indexed documents."""
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        result = pipeline.ask(request.query, top_k=request.top_k)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return result


@app.post("/search")
async def search(request: SearchRequest):
    """Pure semantic search — returns the most relevant document chunks."""
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    try:
        results = pipeline.search(request.query, top_k=request.top_k)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {"results": results}


@app.get("/documents")
async def list_documents():
    """List all indexed documents."""
    return {"documents": pipeline.get_indexed_documents()}


@app.delete("/index")
async def clear_index():
    """Clear the entire FAISS index and all document metadata."""
    pipeline.clear_index()
    return {"message": "Index cleared successfully."}
