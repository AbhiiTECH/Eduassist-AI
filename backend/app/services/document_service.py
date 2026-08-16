import os
from typing import List
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException, status
from app.models.document import Document, DocumentChunk
from app.models.user import User
from app.schemas.document import DocumentResponse
from app.rag.ingestion_service import ingestion_service_instance
from app.rag.vector_store import FAISSVectorStore
from app.rag.pdf_processor import PDFProcessor
from app.rag.chunker import DocumentChunker
from app.rag.embeddings import EmbeddingService

vector_store = FAISSVectorStore()
pdf_processor = PDFProcessor()
chunker = DocumentChunker()
embedding_service = EmbeddingService()

def verify_document_manager(user: User):
    """Enforces authorization check for document management operations."""
    email = (user.email or "").lower()
    dept = (user.department or "").lower()

    # Deny standard students unless explicitly authorized
    is_unauthorized_student = "student" in email or ("student" in dept and "admin" not in dept and "manager" not in dept)
    is_authorized = "admin" in email or "manager" in email or "staff" in email or "registrar" in email or "administration" in dept or "manager" in dept or "faculty" in dept

    if is_unauthorized_student and not is_authorized:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Only authorized document managers can upload, delete, or reprocess institutional documents."
        )

class DocumentService:
    @staticmethod
    def list_documents(db: Session, category: str = "All", search_query: str = "") -> List[DocumentResponse]:
        query = db.query(Document)
        if category and category != "All":
            query = query.filter(Document.category.ilike(category))
        if search_query:
            query = query.filter(
                (Document.title.ilike(f"%{search_query}%")) |
                (Document.description.ilike(f"%{search_query}%"))
            )

        docs = query.order_by(Document.created_at.desc()).all()
        results = []
        for doc in docs:
            first_chunk = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).first()
            excerpt = first_chunk.content[:200] + "..." if first_chunk else doc.description

            file_size_str = "0.5 MB"
            if os.path.exists(doc.file_path):
                file_size_str = f"{os.path.getsize(doc.file_path) / (1024*1024):.2f} MB"

            results.append(
                DocumentResponse(
                    id=doc.id,
                    title=doc.title,
                    filename=doc.file_name,
                    category=doc.category,
                    description=doc.description,
                    file_size=file_size_str,
                    total_pages=len(doc.chunks) or 1,
                    chunk_count=len(doc.chunks),
                    updated_date=doc.updated_at.strftime("%b %d, %Y") if doc.updated_at else "Aug 2026",
                    excerpt=excerpt
                )
            )
        return results

    @staticmethod
    def get_document_by_id(db: Session, doc_id: str) -> DocumentResponse:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Document with ID '{doc_id}' not found."
            )
        first_chunk = db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).first()
        excerpt = first_chunk.content[:200] + "..." if first_chunk else doc.description

        file_size_str = "0.5 MB"
        if os.path.exists(doc.file_path):
            file_size_str = f"{os.path.getsize(doc.file_path) / (1024*1024):.2f} MB"

        return DocumentResponse(
            id=doc.id,
            title=doc.title,
            filename=doc.file_name,
            category=doc.category,
            description=doc.description,
            file_size=file_size_str,
            total_pages=len(doc.chunks) or 1,
            chunk_count=len(doc.chunks),
            updated_date=doc.updated_at.strftime("%b %d, %Y") if doc.updated_at else "Aug 2026",
            excerpt=excerpt
        )

    @staticmethod
    async def upload_document(
        db: Session,
        file: UploadFile,
        title: str,
        category: str,
        description: str,
        user: User
    ) -> DocumentResponse:
        """Uploads PDF & executes ingestion pipeline for authorized managers."""
        verify_document_manager(user)
        return await ingestion_service_instance.ingest_pdf_document(
            db=db,
            file=file,
            title=title,
            category=category,
            description=description,
            user=user
        )

    @staticmethod
    def delete_document(db: Session, doc_id: str, user: User):
        """Deletes DB metadata, PDF file on disk, and FAISS vectors consistently."""
        verify_document_manager(user)
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        # 1. Remove physical file from disk
        if doc.file_path and os.path.exists(doc.file_path):
            try:
                os.remove(doc.file_path)
            except Exception as e:
                print(f"[DocumentService] Warning deleting file {doc.file_path}: {e}")

        # 2. Remove vectors from FAISS index & resave index
        vector_store.remove_document(doc_id)

        # 3. Remove DB metadata (chunks cascade automatically via relationship)
        db.delete(doc)
        db.commit()

    @staticmethod
    def reprocess_document(db: Session, doc_id: str, user: User) -> DocumentResponse:
        """Reprocesses text extraction, chunking, embeddings, and FAISS indexing for an existing PDF."""
        verify_document_manager(user)
        doc = db.query(Document).filter(Document.id == doc_id).first()
        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

        if not doc.file_path or not os.path.exists(doc.file_path):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Original PDF file for '{doc.title}' not found on server disk."
            )

        # 1. Remove existing FAISS vectors
        vector_store.remove_document(doc.id)

        # 2. Delete existing DB chunks
        db.query(DocumentChunk).filter(DocumentChunk.document_id == doc.id).delete()
        db.commit()

        # 3. Extract text from PDF
        pages_text = pdf_processor.extract_text_by_page(doc.file_path)
        if not pages_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Text extraction yielded empty content."
            )

        # 4. Chunk document preserving page metadata
        chunks_data = chunker.chunk_document_pages(pages_text)

        # 5. Re-generate embeddings & store DB chunks & FAISS vectors
        db_chunks = []
        vectors_to_add = []
        metadata_to_add = []

        for c_idx, chunk in enumerate(chunks_data):
            chunk_obj = DocumentChunk(
                document_id=doc.id,
                chunk_index=c_idx,
                page_number=chunk["page_number"],
                content=chunk["content"]
            )
            db.add(chunk_obj)
            db.commit()
            db.refresh(chunk_obj)

            embedding = embedding_service.get_embedding(chunk["content"])
            vectors_to_add.append(embedding)

            meta = {
                "document_id": doc.id,
                "document_title": doc.title,
                "page_number": chunk["page_number"],
                "chunk_index": c_idx,
                "chunk_content": chunk["content"],
                "category": doc.category
            }
            metadata_to_add.append(meta)

        # 6. Add reprocessed vectors to FAISS & save index
        vector_store.add_embeddings(vectors_to_add, metadata_to_add)

        file_size_str = f"{os.path.getsize(doc.file_path) / (1024*1024):.2f} MB"
        first_chunk = chunks_data[0]["content"] if chunks_data else doc.description

        return DocumentResponse(
            id=doc.id,
            title=doc.title,
            filename=doc.file_name,
            category=doc.category,
            description=doc.description,
            file_size=file_size_str,
            total_pages=len(pages_text),
            chunk_count=len(chunks_data),
            updated_date="Just now",
            excerpt=first_chunk[:200] + "..."
        )
