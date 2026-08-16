import math
from typing import List, Dict, Any
from app.core.config import settings
from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStoreService

class RetrieverService:
    def __init__(self):
        self.embedding_service = EmbeddingService()

    def get_vector_store(self) -> VectorStoreService:
        """Returns vector store instance with up-to-date index."""
        vs = VectorStoreService()
        vs.load_index()
        return vs

    def calculate_relevance_score(self, query: str, meta: Dict[str, Any], distance: float) -> float:
        """
        Calculates a hybrid relevance score combining vector distance and keyword overlap.
        """
        vector_score = math.exp(-0.4 * float(distance))
        
        query_words = set(query.lower().split())
        content_words = set(meta.get("content", "").lower().split())
        
        stop_words = {"what", "is", "the", "for", "in", "a", "an", "to", "of", "and", "how", "do", "i", "on", "at", "are"}
        filtered_q_words = [w for w in query_words if w not in stop_words and len(w) > 2]
        
        if filtered_q_words:
            matched_count = 0
            for qw in filtered_q_words:
                stem = qw.rstrip("s").rstrip("es")
                if any(cw == qw or cw.startswith(stem) for cw in content_words):
                    matched_count += 1
            overlap_ratio = matched_count / len(filtered_q_words)
        else:
            overlap_ratio = 0.0

        hybrid_score = (0.5 * vector_score) + (0.5 * overlap_ratio)
        return round(max(0.0, min(1.0, hybrid_score)), 4)

    def generate_selection_explanation(self, query: str, meta: Dict[str, Any], score: float) -> str:
        title = meta.get("document_title") or meta.get("title") or "Institutional Document"
        page = meta.get("page_number", 1)
        score_pct = int(score * 100)
        
        query_words = set(query.lower().split())
        content_words = set(meta.get("content", "").lower().split())
        stop_words = {"what", "is", "the", "for", "in", "a", "an", "to", "of", "and", "how", "do", "i", "on", "at", "are"}
        common_terms = query_words.intersection(content_words) - stop_words
        
        if common_terms:
            terms_str = f"keyword match on terms '{', '.join(list(common_terms)[:3])}'"
        else:
            terms_str = "vector semantic similarity"
        
        return f"Selected from '{title}' (Page {page}) with {score_pct}% relevance score based on {terms_str}."

    def retrieve_context(
        self,
        query: str,
        top_k: int = 4,
        similarity_threshold: float = None
    ) -> Dict[str, Any]:
        """
        Complete Retrieval Pipeline:
        Student Question -> Question Embedding -> FAISS Similarity Search -> Top-K Chunks -> Apply Threshold -> Return Results
        """
        if similarity_threshold is None:
            similarity_threshold = getattr(settings, "SIMILARITY_THRESHOLD", 0.35)

        if not query or not query.strip():
            return {
                "is_context_found": False,
                "chunks": [],
                "formatted_context": "",
                "message": "Query string is empty."
            }

        # Step 1: Generate Query Embedding
        query_vector = self.embedding_service.get_query_embedding(query.strip())

        # Step 2: FAISS Similarity Search on fresh vector store
        vs = self.get_vector_store()
        raw_results = vs.search(query_vector, top_k=top_k)

        relevant_chunks = []
        context_blocks = []

        # Step 3: Apply Hybrid Relevance Threshold & Build Selection Explanations
        for meta, distance in raw_results:
            score = self.calculate_relevance_score(query, meta, distance)

            if score >= similarity_threshold:
                explanation = self.generate_selection_explanation(query, meta, score)
                
                chunk_obj = {
                    "document_id": meta.get("document_id"),
                    "title": meta.get("document_title") or meta.get("title") or "Institutional Document",
                    "document_title": meta.get("document_title") or meta.get("title") or "Institutional Document",
                    "page_number": meta.get("page_number", 1),
                    "chunk_index": meta.get("chunk_index", 0),
                    "category": meta.get("category", "General"),
                    "content": meta.get("content", ""),
                    "similarity_score": score,
                    "match_percentage": f"{int(score * 100)}%",
                    "explanation": explanation
                }
                relevant_chunks.append(chunk_obj)
                
                block = f"[Source: {chunk_obj['title']}, Page {chunk_obj['page_number']}]\n{chunk_obj['content']}"
                context_blocks.append(block)

        relevant_chunks.sort(key=lambda x: x["similarity_score"], reverse=True)

        if not relevant_chunks:
            return {
                "is_context_found": False,
                "chunks": [],
                "formatted_context": "",
                "message": "No relevant official university documents were found matching your query."
            }

        formatted_context_str = "\n\n".join(context_blocks)

        return {
            "is_context_found": True,
            "chunks": relevant_chunks,
            "formatted_context": formatted_context_str,
            "message": f"Successfully retrieved {len(relevant_chunks)} relevant chunk(s)."
        }

retriever_service_instance = RetrieverService()
