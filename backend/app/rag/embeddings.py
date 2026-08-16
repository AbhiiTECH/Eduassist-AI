import os
import numpy as np
from typing import List
from app.core.config import settings

class EmbeddingService:
    def __init__(self):
        self.embedding_dim = 768
        self.model_name = "gemini-embedding-001"

    def get_api_key(self) -> str:
        key = os.getenv("GEMINI_API_KEY") or settings.GEMINI_API_KEY or ""
        if not key or key in ["YOUR_GEMINI_API_KEY", ""]:
            return ""
        return key

    def get_embedding(self, text: str) -> List[float]:
        """
        Generate embedding vector using Google Gemini embedding API via google.genai SDK.
        Forces 768-dim output to match FAISS index structure.
        Falls back to a deterministic normalized hash embedding if API is offline or unconfigured.
        """
        api_key = self.get_api_key()
        if api_key:
            try:
                from google import genai
                from google.genai import types

                client = genai.Client(api_key=api_key)
                response = client.models.embed_content(
                    model=self.model_name,
                    contents=text,
                    config=types.EmbedContentConfig(output_dimensionality=self.embedding_dim)
                )
                if response and hasattr(response, "embedding") and response.embedding and hasattr(response.embedding, "values"):
                    return list(response.embedding.values)
                elif response and hasattr(response, "embeddings") and response.embeddings and len(response.embeddings) > 0:
                    return list(response.embeddings[0].values)
            except Exception as e:
                print(f"[EmbeddingService] Gemini API embedding fallback triggered: {e}")

        # Deterministic fallback embedding for development & testing
        rng = np.random.RandomState(abs(hash(text)) % (2**32))
        vec = rng.randn(self.embedding_dim).astype(np.float32)
        norm = np.linalg.norm(vec)
        return (vec / (norm + 1e-8)).tolist()

    def get_embeddings_batch(self, texts: List[str]) -> List[List[float]]:
        """Generate embedding vectors for a batch of text chunks."""
        return [self.get_embedding(t) for t in texts]

    def get_query_embedding(self, text: str) -> List[float]:
        """Generate embedding vector for student search query."""
        return self.get_embedding(text)
