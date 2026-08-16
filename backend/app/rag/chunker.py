from typing import List, Dict, Any

class DocumentChunker:
    def __init__(self, chunk_size: int = 500, chunk_overlap: int = 100):
        """
        Sliding-window text chunker.
        - chunk_size: Approximate maximum number of words per chunk.
        - chunk_overlap: Overlapping words between adjacent chunks for semantic continuity.
        """
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def split_pages_into_chunks(self, pages: List[Dict[str, Any]], doc_metadata: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Splits page text into overlapping chunks while strictly preserving metadata:
        - document_id
        - document_title
        - page_number
        - chunk_index
        - category
        - content
        """
        chunks = []
        global_chunk_idx = 0

        for p in pages:
            page_num = p["page"]
            text = p["text"]
            
            words = text.split()
            if not words:
                continue

            i = 0
            step = max(1, self.chunk_size - self.chunk_overlap)
            while i < len(words):
                chunk_words = words[i : i + self.chunk_size]
                chunk_text = " ".join(chunk_words)
                
                chunks.append({
                    "chunk_index": global_chunk_idx,
                    "document_id": doc_metadata.get("id"),
                    "document_title": doc_metadata.get("title"),
                    "title": doc_metadata.get("title"),
                    "category": doc_metadata.get("category"),
                    "page_number": page_num,
                    "content": chunk_text,
                    "word_count": len(chunk_words),
                })
                
                global_chunk_idx += 1
                i += step

        return chunks
