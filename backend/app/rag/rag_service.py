from typing import Dict, Any
from app.rag.retriever_service import retriever_service_instance
from app.rag.context_builder import ContextBuilderService
from app.rag.gemini_service import gemini_service_instance

class RAGService:
    def __init__(self):
        self.retriever = retriever_service_instance
        self.context_builder = ContextBuilderService()
        self.gemini_service = gemini_service_instance

    def generate_grounded_answer(self, query: str) -> Dict[str, Any]:
        """
        Executes complete RAG + Gemini generation pipeline:
        Student Question -> Retriever -> FAISS -> Relevant Chunks -> Context Builder -> Prompt -> Gemini -> Grounded Answer + Sources
        """
        # Step 1: Vector Retrieval & Relevance Filtering
        retrieval = self.retriever.retrieve_context(query, top_k=4)

        if not retrieval["is_context_found"]:
            return self._build_fallback_response()

        relevant_chunks = retrieval["chunks"]

        # Step 2: Build Structured Context & Extract Clean Citations
        context_str, sources = self.context_builder.build_context_string(relevant_chunks)

        if not context_str:
            return self._build_fallback_response()

        # Step 3: Construct System Prompt with Institutional Guardrails
        prompt = self.context_builder.format_system_prompt(context_str, query)

        # Fallback text if Gemini API is offline/unconfigured
        fallback_answer = f"Based on official institutional documents:\n\n{relevant_chunks[0]['content']}"

        # Step 4: Invoke Gemini API
        gemini_result = self.gemini_service.generate_response(prompt, fallback_text=fallback_answer)

        final_answer = gemini_result["answer"]

        return {
            "answer": final_answer,
            "sources": sources,
            "is_fallback": False
        }

    def _build_fallback_response(self) -> Dict[str, Any]:
        """Returns zero-hallucination fallback response when information is absent."""
        return {
            "answer": "I couldn't find relevant information about this in the available institutional documents.",
            "sources": [],
            "is_fallback": True
        }

rag_service_instance = RAGService()
