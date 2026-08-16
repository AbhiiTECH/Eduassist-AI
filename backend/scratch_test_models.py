import os
from app.core.config import settings

api_key = os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY or ""
from google import genai
from google.genai import types

client = genai.Client(api_key=api_key)

try:
    res = client.models.embed_content(
        model="gemini-embedding-001",
        contents="Test embedding",
        config=types.EmbedContentConfig(output_dimensionality=768)
    )
    print("Vector length with output_dimensionality=768:", len(res.embedding.values))
except Exception as e:
    print("Error:", e)
