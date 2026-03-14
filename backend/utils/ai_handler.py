import os
import requests
import spacy
from collections import Counter
from dotenv import load_dotenv
from utils.rag_engine import extract_text

# Load environment variables from .env file
load_dotenv(os.path.join(os.getcwd(), ".env"))

# Load SpaCy model for NLP tasks (keyword extraction)
# In a real scenario we'd run: python -m spacy download en_core_web_sm
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    # If not found, we download it programmatically or fallback
    import subprocess
    subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

# OpenRouter Configuration
OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "YOUR_OPENROUTER_API_KEY")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
MODEL_NAME = "meta-llama/llama-3-8b-instruct"

def generate_summary(file_path: str) -> str:
    text = extract_text(file_path, os.path.basename(file_path))
    if not text.strip():
        return "The document is empty or could not be parsed."
        
    if not OPENROUTER_API_KEY or OPENROUTER_API_KEY == "YOUR_OPENROUTER_API_KEY":
        return "API Key not found. Mock Summary Paragraph 1: " + text[:100] + "...\n\nMock Summary Paragraph 2: This is a placeholder for the actual summary response."

    prompt = f"Please provide a detailed 2 paragraph summary of the following text:\n\n{text[:10000]}" # Limiting text to prevent context overload
    try:
        response = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": MODEL_NAME,
                "messages": [
                    {"role": "user", "content": prompt}
                ]
            }
        )
        data = response.json()
        return data["choices"][0]["message"]["content"]
    except Exception as e:
        return f"Error generating summary: {str(e)}"

def extract_keywords(file_path: str, top_n: int = 5) -> list:
    text = extract_text(file_path, os.path.basename(file_path))
    if not text.strip():
        return []

    doc = nlp(text[:20000]) # Process a chunk
    
    # Filter for NOUN, PROPN, ADJ, remove stop words
    words = [token.text.lower() for token in doc if token.pos_ in ["NOUN", "PROPN", "ADJ"] and not token.is_stop and token.is_alpha]
    
    # Calculate word frequency
    word_freq = Counter(words)
    common_words = word_freq.most_common(top_n)
    
    return [word for word, count in common_words]

def generate_chat_response(message: str, relevant_context: list, history: list) -> str:
    if not OPENROUTER_API_KEY or OPENROUTER_API_KEY == "YOUR_OPENROUTER_API_KEY":
        return f"Mock AI Response to '{message}' based on Context: " + ("Yes" if relevant_context else "No context loaded.")

    context_text = "\n\n".join(relevant_context)
    
    system_prompt = f"You are a helpful AI Assistant. Answer the user's question based strictly on the provided context. If the answer is not in the context, say you don't know based on the documents.\n\nContext:\n{context_text}"
    
    # Simplify history handling for this basic example
    prompt = f"{system_prompt}\n\nUser Question: {message}"
    
    try:
        response = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": MODEL_NAME,
                "messages": [
                    {"role": "user", "content": prompt}
                ]
            }
        )
        data = response.json()
        return data["choices"][0]["message"]["content"]
    except Exception as e:
        return f"Error generating response: {str(e)}"
