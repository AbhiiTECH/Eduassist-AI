from typing import List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.schemas.document import DocumentResponse
from app.services.document_service import DocumentService
from app.services.auth_service import get_current_user
from app.models.user import User

router = APIRouter(prefix="/documents", tags=["Institutional Documents"])

@router.get("", response_model=List[DocumentResponse], status_code=status.HTTP_200_OK)
def list_documents(
    category: Optional[str] = "All",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: List all uploaded institutional documents with optional category filtering.
    """
    return DocumentService.list_documents(db, category=category or "All")

@router.get("/search", response_model=List[DocumentResponse], status_code=status.HTTP_200_OK)
def search_documents(
    query: str,
    category: Optional[str] = "All",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Search documents by title, description, or keyword.
    """
    return DocumentService.list_documents(db, category=category or "All", search_query=query)

@router.get("/{id}", response_model=DocumentResponse, status_code=status.HTTP_200_OK)
def get_document_by_id(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Route: Fetch details of a single document by ID.
    Returns 404 Not Found if document does not exist.
    """
    return DocumentService.get_document_by_id(db, doc_id=id)

@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form(...),
    description: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Manager Route: Upload institutional PDF document, parse chunks, and index vectors.
    """
    return await DocumentService.upload_document(db, file, title, category, description, current_user)

@router.post("/{id}/reprocess", response_model=DocumentResponse, status_code=status.HTTP_200_OK)
def reprocess_document(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Manager Route: Reprocess text extraction, chunking, embeddings, and FAISS indexing for an existing PDF document.
    """
    return DocumentService.reprocess_document(db, doc_id=id, user=current_user)

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Protected Manager Route: Delete document record from DB, remove file from disk, and unindex from FAISS vector store.
    """
    DocumentService.delete_document(db, doc_id=id, user=current_user)
    return None
