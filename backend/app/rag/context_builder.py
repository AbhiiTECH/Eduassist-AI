from typing import List, Dict, Any, Tuple

class ContextBuilderService:
    @staticmethod
    def build_context_string(chunks: List[Dict[str, Any]], max_chars: int = 6000) -> Tuple[str, List[Dict[str, Any]]]:
        """
        Formats retrieved vector chunks into a clean, structured context string for Gemini prompt injection.
        Extracts unique citation metadata matching the required format:
        [{"document": "Academic Regulations.pdf", "page": 12}]
        """
        if not chunks:
            return "", []

        context_blocks = []
        sources = []
        seen_sources = set()
        total_chars = 0

        for chunk in chunks:
            doc_name = chunk.get("document_title") or chunk.get("title") or chunk.get("filename") or "Institutional Document"
            # Ensure doc_name has a .pdf extension for clean reporting
            if not doc_name.lower().endswith(".pdf"):
                doc_name = f"{doc_name}.pdf"

            page_num = chunk.get("page_number", 1)
            content = chunk.get("content", "").strip()

            block = f"[Source Document: {doc_name} | Page: {page_num}]\n{content}"

            if total_chars + len(block) > max_chars:
                break

            context_blocks.append(block)
            total_chars += len(block)

            # Unique citation deduplication
            source_key = f"{doc_name}-p{page_num}"
            if source_key not in seen_sources:
                seen_sources.add(source_key)
                sources.append({
                    "document": doc_name,
                    "page": page_num
                })

        formatted_context = "\n\n---\n\n".join(context_blocks)
        return formatted_context, sources

    @staticmethod
    def format_system_prompt(context_str: str, student_query: str) -> str:
        """
        Constructs the zero-hallucination Gemini prompt with institutional guardrails.
        """
        return f"""You are EduAssist AI, a student support assistant.

Use the provided institutional context as the primary source of truth for institution-specific questions.

Do not invent institutional policies, dates, fees, attendance rules, examination rules, or other official information.

If the retrieved context does not contain enough information, clearly say that the information was not found in the available institutional documents.

Answer clearly and concisely.

Institutional Context:
{context_str}

Student Question: {student_query}
"""
