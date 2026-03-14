import os
import faiss
from sentence_transformers import SentenceTransformer
from pypdf import PdfReader
from docx import Document
import numpy as np

# Initialize the embedding model
embedder = SentenceTransformer('all-MiniLM-L6-v2')

# Globals for the basic FAISS index and text storage
dimension = 384 # 'all-MiniLM-L6-v2' outputs 384 dimensions
index = faiss.IndexFlatL2(dimension)
documents_texts = [] # List to map index to text chunk

def extract_text(file_path: str, filename: str) -> str:
    text = ""
    if filename.endswith(".pdf"):
        reader = PdfReader(file_path)
        for page in reader.pages:
            if page.extract_text():
                text += page.extract_text() + "\n"
    elif filename.endswith(".docx"):
        doc = Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    elif filename.endswith(".txt"):
        with open(file_path, "r", encoding="utf-8") as f:
            text = f.read()
    return text

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list:
    words = text.split()
    chunks = []
    for i in range(0, len(words), chunk_size - overlap):
        chunk = " ".join(words[i:i + chunk_size])
        chunks.append(chunk)
    return chunks

def process_document(file_path: str, filename: str):
    global index, documents_texts
    
    text = extract_text(file_path, filename)
    if not text.strip():
        return "empty_document"
        
    chunks = chunk_text(text)
    
    if not chunks:
        return "failed_chunking"
        
    # Generate embeddings
    embeddings = embedder.encode(chunks)
    
    # Store in FAISS
    faiss.normalize_L2(embeddings)
    index.add(np.array(embeddings, dtype=np.float32))
    
    # Store the actual text chunks corresponding to the embeddings
    documents_texts.extend(chunks)
    
    return "success"

def get_relevant_chunks(query: str, top_k: int = 3) -> list:
    global index, documents_texts
    
    if index.ntotal == 0:
        return []
        
    query_embedding = embedder.encode([query])
    faiss.normalize_L2(query_embedding)
    
    distances, indices = index.search(np.array(query_embedding, dtype=np.float32), min(top_k, index.ntotal))
    
    results = []
    for i in indices[0]:
        if i != -1 and i < len(documents_texts):
            results.append(documents_texts[i])
            
    return results

def get_all_documents(docs_dir: str) -> list:
    if not os.path.exists(docs_dir):
        return []
    return [{"filename": f} for f in os.listdir(docs_dir) if f.endswith((".pdf", ".docx", ".txt"))]

def delete_document(filename: str, docs_dir: str) -> bool:
    # Note: In a production app you'd also remove specific vectors from FAISS. 
    # For this project, we'll just delete the file.
    file_path = os.path.join(docs_dir, filename)
    if os.path.exists(file_path):
        os.remove(file_path)
        return True
    return False
