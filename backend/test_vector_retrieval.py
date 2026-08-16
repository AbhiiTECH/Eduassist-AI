import sys
import os
sys.path.insert(0, '.')

from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStoreService, BaseVectorStore

def test_vector_retrieval_layer():
    print("=== TESTING VECTOR RETRIEVAL LAYER ===")

    # 1. Instantiate Services
    embedder = EmbeddingService()
    vector_store = VectorStoreService()

    print(f"1. Vector Store Type: {vector_store.__class__.__name__}")
    assert isinstance(vector_store, BaseVectorStore)

    # 2. Add Documents & Generate Vectors
    doc1_id = "test-doc-001"
    doc2_id = "test-doc-002"

    chunks_doc1 = [
        {
            "document_id": doc1_id,
            "document_title": "Academic Grading Policy 2026",
            "title": "Academic Grading Policy 2026",
            "category": "Examination",
            "page_number": 1,
            "chunk_index": 0,
            "content": "Students must achieve a minimum of 75 percent attendance to qualify for semester end examinations."
        },
        {
            "document_id": doc1_id,
            "document_title": "Academic Grading Policy 2026",
            "title": "Academic Grading Policy 2026",
            "category": "Examination",
            "page_number": 2,
            "chunk_index": 1,
            "content": "Re-evaluation applications carry a non-refundable fee of 500 INR per course."
        }
    ]

    chunks_doc2 = [
        {
            "document_id": doc2_id,
            "document_title": "Hostel Discipline Manual 2026",
            "title": "Hostel Discipline Manual 2026",
            "category": "Hostel",
            "page_number": 1,
            "chunk_index": 0,
            "content": "Hostel gates close at 10:00 PM. Late entries incur a penalty of 200 INR."
        }
    ]

    print("\n2. Generating Embeddings for Document Chunks...")
    vectors1 = embedder.get_embeddings_batch([c["content"] for c in chunks_doc1])
    vectors2 = embedder.get_embeddings_batch([c["content"] for c in chunks_doc2])
    print(f"   - Generated {len(vectors1)} vectors for Document 1 (Dim: {len(vectors1[0])})")
    print(f"   - Generated {len(vectors2)} vectors for Document 2 (Dim: {len(vectors2[0])})")

    # 3. Store Vectors in FAISS
    initial_count = vector_store.get_total_vectors()
    vector_store.add_vectors(vectors1, chunks_doc1)
    vector_store.add_vectors(vectors2, chunks_doc2)
    new_count = vector_store.get_total_vectors()

    print(f"3. Stored Vectors in VectorStoreService: Count increased from {initial_count} to {new_count}")
    assert new_count == initial_count + len(chunks_doc1) + len(chunks_doc2)

    # 4. Perform Vector Similarity Search
    query = "What is the attendance requirement for exams?"
    query_vec = embedder.get_query_embedding(query)
    search_results = vector_store.search(query_vec, top_k=2)

    print(f"\n4. Performing Vector Search for Query: '{query}'")
    print(f"   - Retrieved {len(search_results)} results")
    assert len(search_results) > 0

    # 5. Verify Returned Citation Metadata
    top_meta, score = search_results[0]
    print("\n5. Verifying Returned Metadata Mapping:")
    print(f"   - Document ID: {top_meta.get('document_id')}")
    print(f"   - Title: {top_meta.get('document_title')}")
    print(f"   - Page Number: {top_meta.get('page_number')}")
    print(f"   - Chunk Index: {top_meta.get('chunk_index')}")
    print(f"   - Content Excerpt: {top_meta.get('content')[:60]}...")
    print(f"   - L2 Distance Score: {score:.4f}")

    assert top_meta.get("document_id") in [doc1_id, doc2_id]
    assert "page_number" in top_meta
    assert "chunk_index" in top_meta
    assert "content" in top_meta

    # 6. Test Document Deletion & Index Rebuilding
    print("\n6. Testing Document Deletion & Index Rebuilding...")
    vector_store.remove_document(doc1_id)
    post_delete_count = vector_store.get_total_vectors()
    print(f"   - Vector count after deleting '{doc1_id}': {post_delete_count}")

    # Ensure doc1 chunks were completely purged
    remaining_doc_ids = [m.get("document_id") for m in vector_store.metadata_store]
    assert doc1_id not in remaining_doc_ids

    # Clean up test doc2
    vector_store.remove_document(doc2_id)
    print("   - Cleaned up test data.")

    print("\nSUCCESS: ALL VECTOR RETRIEVAL LAYER TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_vector_retrieval_layer()
