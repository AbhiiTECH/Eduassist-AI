import os
import pickle
from abc import ABC, abstractmethod
import numpy as np
import faiss
from typing import List, Dict, Any, Tuple
from app.core.config import settings

class BaseVectorStore(ABC):
    """Abstract Vector Store Interface for future engine replacement (FAISS, pgvector, Pinecone, Qdrant)."""

    @abstractmethod
    def add_vectors(self, vectors: List[List[float]], metadata_list: List[Dict[str, Any]]):
        pass

    @abstractmethod
    def search(self, query_vector: List[float], top_k: int = 4) -> List[Tuple[Dict[str, Any], float]]:
        pass

    @abstractmethod
    def remove_document(self, document_id: str):
        pass

    @abstractmethod
    def save_index(self):
        pass

    @abstractmethod
    def load_index(self):
        pass

class FAISSVectorStore(BaseVectorStore):
    def __init__(self, dimension: int = 768):
        self.dimension = dimension
        self.index_dir = settings.FAISS_INDEX_PATH
        self.index_file = os.path.join(self.index_dir, "eduassist.faiss")
        self.meta_file = os.path.join(self.index_dir, "metadata.pkl")

        self.index = faiss.IndexFlatL2(dimension)
        self.metadata_store: List[Dict[str, Any]] = []

        self._ensure_dir()
        self.load_index()

    def _ensure_dir(self):
        os.makedirs(self.index_dir, exist_ok=True)
        os.makedirs(settings.UPLOADS_PATH, exist_ok=True)

    def save_index(self):
        """Serialize FAISS index and metadata store safely to disk."""
        try:
            faiss.write_index(self.index, self.index_file)
            with open(self.meta_file, "wb") as f:
                pickle.dump(self.metadata_store, f)
            print(f"[FAISSVectorStore] Index saved safely with {self.index.ntotal} vectors.")
        except Exception as e:
            print(f"[FAISSVectorStore] Error saving index to disk: {e}")

    def load_index(self):
        """Load serialized index from disk upon application startup."""
        if os.path.exists(self.index_file) and os.path.exists(self.meta_file):
            try:
                self.index = faiss.read_index(self.index_file)
                with open(self.meta_file, "rb") as f:
                    self.metadata_store = pickle.load(f)
                print(f"[FAISSVectorStore] Successfully loaded {self.index.ntotal} vectors from disk.")
            except Exception as e:
                print(f"[FAISSVectorStore] Failed to load index from disk: {e}")

    def add_vectors(self, vectors: List[List[float]], metadata_list: List[Dict[str, Any]]):
        """Add embedding vectors and metadata to FAISS index."""
        if not vectors:
            return
        vec_np = np.array(vectors, dtype=np.float32)
        self.index.add(vec_np)
        self.metadata_store.extend(metadata_list)
        self.save_index()

    def search(self, query_vector: List[float], top_k: int = 4) -> List[Tuple[Dict[str, Any], float]]:
        """
        Perform similarity search using L2 distance.
        Returns list of tuples: (metadata_dict, distance_score)
        """
        if self.index.ntotal == 0:
            return []

        q_np = np.array([query_vector], dtype=np.float32)
        distances, indices = self.index.search(q_np, min(top_k, self.index.ntotal))

        results = []
        for dist, idx in zip(distances[0], indices[0]):
            if 0 <= idx < len(self.metadata_store):
                meta = self.metadata_store[idx]
                results.append((meta, float(dist)))

        return results

    def remove_document(self, document_id: str):
        """Rebuild index removing chunks of specific document upon deletion."""
        new_metadata = []
        new_vectors = []
        for i, meta in enumerate(self.metadata_store):
            if meta.get("document_id") != document_id:
                new_metadata.append(meta)
                vec = np.zeros(self.dimension, dtype=np.float32)
                self.index.reconstruct(i, vec)
                new_vectors.append(vec.tolist())

        self.index = faiss.IndexFlatL2(self.dimension)
        self.metadata_store = []
        if new_vectors:
            self.add_vectors(new_vectors, new_metadata)
        else:
            self.save_index()

    def get_total_vectors(self) -> int:
        return self.index.ntotal

# Pluggable VectorStoreService alias wrapper
VectorStoreService = FAISSVectorStore
