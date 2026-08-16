import os
import uuid
import shutil
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException, status
from app.models.document import Document, DocumentChunk
from app.models.user import User
from app.schemas.document import DocumentResponse
from app.core.config import settings
from app.rag.pdf_processor import PDFProcessor
from app.rag.chunker import DocumentChunker
from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import FAISSVectorStore

class DocumentIngestionService:
    def __init__(self):
        self.chunker = DocumentChunker()
        self.embedding_service = EmbeddingService()
        self.vector_store = FAISSVectorStore()

    async def ingest_pdf_document(
        self,
        db: Session,
        file: UploadFile,
        title: str,
        category: str,
        description: str,
        user: User
    ) -> DocumentResponse:
        """
        Complete Document Ingestion Pipeline:
        PDF Upload -> Validate -> Extract Text (Preserve Pages) -> Clean Text -> Chunk ->
        Store Metadata in DB -> Generate Embeddings -> Index in FAISS
        """
        # Step 1: Validate File Format, Extension, Executable Risk
        PDFProcessor.validate_pdf_file(file, file.filename)

        # Step 2: Save Uploaded PDF File to Storage Directory
        os.makedirs(settings.UPLOADS_PATH, exist_ok=True)
        safe_filename = os.path.basename(file.filename)
        file_path = os.path.join(settings.UPLOADS_PATH, safe_filename)

        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Failed to save PDF file to server storage: {str(e)}"
            )

        # Step 3 & 4: Extract Text & Preserve 1-Based Page Numbers (Includes Text Cleaning)
        pages_content = PDFProcessor.extract_text_with_metadata(file_path)

        # Step 5: Save Document Header Record in PostgreSQL
        doc = Document(
            title=title,
            category=category,
            description=description,
            file_name=safe_filename,
            file_path=file_path,
            uploaded_by=user.id
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)

        # Step 6: Split Pages into Overlapping Chunks with Preserved Citation Metadata
        doc_metadata = {
            "id": doc.id,
            "title": doc.title,
            "category": doc.category
        }
        chunks = self.chunker.split_pages_into_chunks(pages_content, doc_metadata)

        if not chunks:
            # Rollback if no chunks generated
            db.delete(doc)
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to generate chunks from PDF text."
            )

        # Step 7: Save Chunks in PostgreSQL & Generate Dense Embeddings
        vectors: List[List[float]] = []
        faiss_metadata_list: List[Dict[str, Any]] = []

        doc_id = doc.id
        doc_title = doc.title
        doc_category = doc.category
        doc_filename = doc.file_name
        doc_description = doc.description or ""

        for c in chunks:
            # 7a. Database Chunk Persistence
            chunk_record = DocumentChunk(
                id=str(uuid.uuid4()),
                document_id=doc_id,
                chunk_index=c["chunk_index"],
                page_number=c["page_number"],
                content=c["content"]
            )
            db.add(chunk_record)

            # 7b. Generate Embedding via Gemini API / Fallback Vector
            vec = self.embedding_service.get_embedding(c["content"])
            vectors.append(vec)

            # 7c. Construct Rich FAISS Citation Metadata
            faiss_meta = {
                "document_id": doc_id,
                "document_title": doc_title,
                "title": doc_title,
                "category": doc_category,
                "page_number": c["page_number"],
                "chunk_index": c["chunk_index"],
                "content": c["content"]
            }
            faiss_metadata_list.append(faiss_meta)

        db.commit()

        # Step 8: Store Embedding Vectors & Citation Metadata in FAISS Engine
        if vectors:
            self.vector_store.add_vectors(vectors, faiss_metadata_list)

        total_pages = len(pages_content)
        first_excerpt = chunks[0]["content"][:220] + "..." if chunks else description

        print(f"[DocumentIngestionService] Successfully ingested '{doc_title}' ({len(chunks)} chunks across {total_pages} pages).")

        return DocumentResponse(
            id=doc_id,
            title=doc_title,
            filename=doc_filename,
            category=doc_category,
            description=doc_description,
            file_size=f"{os.path.getsize(file_path) / (1024*1024):.2f} MB",
            total_pages=total_pages,
            chunk_count=len(chunks),
            updated_date="Just now",
            excerpt=first_excerpt
        )

ingestion_service_instance = DocumentIngestionService()
