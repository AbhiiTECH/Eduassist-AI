import sys
import os
sys.path.insert(0, '.')

from app.rag.retriever_service import RetrieverService
from app.rag.rag_service import RAGService

def test_rag_retrieval():
    print("=== TESTING RAG RETRIEVAL PIPELINE ===")

    retriever = RetrieverService()
    rag = RAGService()

    # 1. Test Questions whose answers ARE present in uploaded institutional documents
    present_queries = [
        "What is the minimum attendance requirement for appearing in end-semester examinations?",
        "What time do hostel main gates close on weekdays?"
    ]

    print("\n--- 1. TESTING PRESENT KNOWLEDGE QUESTIONS ---")
    for q in present_queries:
        print(f"\nStudent Query: '{q}'")
        res = retriever.retrieve_context(q, top_k=2, similarity_threshold=0.30)
        
        print(f"Context Found: {res['is_context_found']}")
        assert res['is_context_found'] is True
        assert len(res['chunks']) > 0

        for idx, chunk in enumerate(res['chunks']):
            print(f"\n  Chunk {idx+1}:")
            print(f"    - Title: {chunk['title']}")
            print(f"    - Page Number: {chunk['page_number']}")
            print(f"    - Match Score: {chunk['match_percentage']}")
            print(f"    - Explanation: {chunk['explanation']}")
            print(f"    - Content: {chunk['content'][:90]}...")
            
            # Assert essential metadata structure
            assert chunk['title'] is not None
            assert chunk['page_number'] in [1, 2]
            assert chunk['content'] is not None
            assert chunk['explanation'] is not None

        # Test end-to-end RAG answer generation
        rag_ans = rag.generate_grounded_answer(q)
        print(f"\n  RAG Grounded Answer Output:")
        print(f"    {rag_ans['answer'][:180]}...")
        assert rag_ans['is_fallback'] is False
        assert len(rag_ans['sources']) > 0

    # 2. Test Questions whose answers ARE NOT present in uploaded institutional documents
    absent_queries = [
        "What is the recipe for baking a chocolate cake at home?",
        "How do I register for quantum astrophysics research in deep space?"
    ]

    print("\n--- 2. TESTING ABSENT KNOWLEDGE QUESTIONS (THRESHOLD GUARDRAIL) ---")
    for q in absent_queries:
        print(f"\nStudent Query: '{q}'")
        res = retriever.retrieve_context(q, top_k=2, similarity_threshold=0.55)
        
        print(f"Context Found: {res['is_context_found']}")
        print(f"Message: {res['message']}")
        
        # Verify that threshold rejects irrelevant content
        assert res['is_context_found'] is False
        assert len(res['chunks']) == 0

        # Test end-to-end RAG answer fallback
        rag_ans = rag.generate_grounded_answer(q)
        print(f"RAG Fallback Response: {rag_ans['answer'][:120]}...")
        assert rag_ans['is_fallback'] is True
        assert len(rag_ans['sources']) == 0

    print("\nSUCCESS: ALL RAG RETRIEVAL PIPELINE TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_rag_retrieval()
