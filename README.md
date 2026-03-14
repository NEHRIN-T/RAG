# RAG AI Assistant

A full-stack Retrieval-Augmented Generation (RAG) AI Assistant project. This application allows users to upload documents (PDF, DOCX, TXT), which are then chunked and embedded into a FAISS vector database. Users can interact with the AI assistant through a neon purple dark themed UI, generate summaries, extract topics, and cross-reference with related research papers on ArXiv.

## Features

1.  **Upload Documents**: Supports processing of PDF, DOCX, and TXT files.
2.  **Chat Assistant**: Interactive chat interface powered by Gemini (or fallback), retrieving answers specifically from uploaded knowledge base.
3.  **AI Summary**: Automatically generates a 2-paragraph summary of any uploaded document.
4.  **Key Topic Finder**: Extracts top keywords and topics using NLP (spaCy).
5.  **Research Papers**: Queries the ArXiv API using extracted document topics to discover related academic works.

## Tech Stack

-   **Backend**: FastAPI, sentence-transformers, FAISS, PyPDF, python-docx, spaCy, Google Generative AI (Gemini) API.
-   **Frontend**: React (Vite), React Router, Axios, Custom Neon CSS Theme.

## Project Structure

```text
RAG2/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── data/                 # Auto-generated (documents, chats, faiss_index)
│   └── utils/
│       ├── ai_handler.py     # Gemini and NLP wrappers
│       ├── arxiv_search.py   # ArXiv API integration
│       └── rag_engine.py     # Chunking, embedding, FAISS indexing
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx           # Routing logic
        ├── index.css         # Neon Purple Dark Theme definitions
        ├── pages/            # Page Components (Welcome, Dashboard, ChatAssistant, etc.)
        └── components/
```

## Setup Instructions

### Prerequisites

-   Python 3.10+
-   Node.js v16+
-   A Gemini API Key (Optional but recommended for optimal responses)

### 1. Backend Setup

Open a terminal and navigate to the project directory:

```bash
cd backend

# Create a virtual environment (if not already created)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Download required spaCy model
python -m spacy download en_core_web_sm

# Set your Gemini API key (optional)
# On Windows powershell:
$env:GEMINI_API_KEY="your-api-key"
# On GitBash/macOS/Linux:
export GEMINI_API_KEY="your-api-key"

# Run the FastAPI server (on port 5000)
uvicorn main:app --reload --port 5000
```

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` directory:

```bash
cd frontend

# Install dependencies
npm install

# Start the Vite development server (usually runs on port 5173)
npm run dev
```

The frontend will be available at [http://localhost:5173](http://localhost:5173).

## Usage

1.  Navigate to the Welcome page and enter the Dashboard.
2.  Go to **Upload Documents** and upload a valid PDF, DOCX, or TXT file.
3.  Once uploaded, head over to the **Chat Assistant** to ask context-specific questions.
4.  Explore the **AI Summary**, **Key Topic Finder**, and **Research Papers** sections to interact further with your data.

## Note
This system creates a mock response if no Gemini API Key is provided, to ensure UI elements remain testable without internet or key configurations. For full AI functionality, a valid integration key is required.
