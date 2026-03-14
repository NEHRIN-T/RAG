import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
from typing import List

from utils.rag_engine import process_document, get_relevant_chunks, get_all_documents, delete_document
from utils.ai_handler import generate_summary, extract_keywords, generate_chat_response
from utils.arxiv_search import search_arxiv

app = FastAPI(title="RAG AI Assistant API")

# Setup CORS - Allow React dev server
origins = [
    "http://localhost:5173"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories
DOCS_DIR = os.path.join("data", "documents")
CHATS_DIR = os.path.join("data", "chats")
os.makedirs(DOCS_DIR, exist_ok=True)
os.makedirs(CHATS_DIR, exist_ok=True)

class ChatRequest(BaseModel):
    message: str
    history: List[dict] = []

@app.get("/")
def read_root():
    return {"message": "Welcome to the RAG AI Assistant API"}

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(status_code=400, detail="Invalid file type. Supported: PDF, DOCX, TXT")
    
    file_path = os.path.join(DOCS_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Process the document for RAG (chunking & embedding)
    processing_status = process_document(file_path, file.filename)
    
    return {"message": f"Successfully uploaded and processed {file.filename}", "status": processing_status}

@app.get("/documents")
def list_documents():
    # Return a flat list of objects as requested: [{"filename": "..."}]
    return get_all_documents(DOCS_DIR)

@app.delete("/documents/{filename}")
def delete_doc(filename: str):
    print(f"DEBUG: Received delete request for filename: {filename}")
    success = delete_document(filename, DOCS_DIR)
    if not success:
        print(f"DEBUG: File not found for deletion: {filename}")
        raise HTTPException(status_code=404, detail="Document not found")
    return {"message": f"Deleted {filename}"}

@app.post("/chat")
async def chat_interaction(request: ChatRequest):
    # Retrieve relevant document chunks based on the user's message
    relevant_context = get_relevant_chunks(request.message)
    
    # Generate response from AI model
    response = generate_chat_response(request.message, relevant_context, request.history)
    
    return {"response": response, "context_used": len(relevant_context) > 0}

@app.get("/summarize/{filename}")
def summarize_document(filename: str):
    file_path = os.path.join(DOCS_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Document not found")
    
    summary = generate_summary(file_path)
    return {"summary": summary}

@app.get("/keywords/{filename}")
def keyword_extraction(filename: str):
    file_path = os.path.join(DOCS_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Document not found")
    
    keywords = extract_keywords(file_path)
    return {"keywords": keywords}

@app.get("/research")
def research_papers(query: str):
    if not query:
        raise HTTPException(status_code=400, detail="Query parameter is required")
    
    papers = search_arxiv(query)
    return {"papers": papers}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5050)
