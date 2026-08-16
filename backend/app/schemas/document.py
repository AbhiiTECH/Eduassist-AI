from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DocumentChunkResponse(BaseModel):
    id: str
    chunk_index: int
    page_number: int
    content: str
    token_count: int

    class Config:
        from_attributes = True

class DocumentResponse(BaseModel):
    id: str
    title: str
    filename: str
    category: str
    description: Optional[str] = None
    file_size: Optional[str] = None
    total_pages: int = 1
    chunk_count: int = 0
    updated_date: Optional[str] = None
    excerpt: Optional[str] = None

    class Config:
        from_attributes = True

class DocumentSearchQuery(BaseModel):
    query: str
    category: Optional[str] = "All"
    top_k: int = 4

class DocumentSearchResult(BaseModel):
    doc_id: str
    title: str
    category: str
    page_number: int
    content: str
    match_score: str
