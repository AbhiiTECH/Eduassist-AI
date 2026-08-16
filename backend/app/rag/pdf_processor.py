import os
import re
import pypdf
from typing import List, Dict, Any
from fastapi import HTTPException, status, UploadFile

class PDFProcessor:
    MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024  # 25 MB max limit

    @classmethod
    def validate_pdf_file(cls, file: UploadFile, filename: str):
        """
        Validates uploaded file: extension, MIME type, filename safety, and file size.
        """
        # 1. Filename & Executable Extension Check
        if not filename or not filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file format for '{filename}'. Only PDF files (.pdf) are permitted."
            )

        dangerous_extensions = [".exe", ".sh", ".bat", ".py", ".js", ".cmd", ".msi", ".dll", ".so"]
        if any(filename.lower().endswith(ext) for ext in dangerous_extensions):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Security risk: Executable or script file uploads are strictly forbidden."
            )

        # 2. Content-Type Check
        if file.content_type and file.content_type not in ["application/pdf", "application/x-pdf"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid MIME type. Uploaded file is not a valid PDF document."
            )

    @classmethod
    def validate_file_size(cls, file_path: str):
        """Validates that file exists, is non-empty, and does not exceed max size."""
        if not os.path.exists(file_path):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded PDF file was not found on server storage."
            )

        size = os.path.getsize(file_path)
        if size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded PDF file is completely empty (0 bytes)."
            )

        if size > cls.MAX_FILE_SIZE_BYTES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File size ({size / (1024*1024):.1f} MB) exceeds maximum allowed limit of 25 MB."
            )

    @classmethod
    def clean_text(cls, raw_text: str) -> str:
        """
        Normalizes extracted text:
        - Removes control characters and null bytes
        - Collapses multiple whitespace/newlines into single spaces
        - Trims leading/trailing whitespace
        """
        if not raw_text:
            return ""

        # Remove non-printable control characters
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]', '', raw_text)
        # Collapse multi-spaces and newlines
        text = re.sub(r'\s+', ' ', text)
        return text.strip()

    @classmethod
    def extract_text_with_metadata(cls, file_path: str) -> List[Dict[str, Any]]:
        """
        Extract text page-by-page preserving 1-based page numbers.
        Returns: [{'page': 1, 'text': '...'}]
        Raises HTTPException if PDF cannot be extracted or yields zero text.
        """
        cls.validate_file_size(file_path)

        pages_content = []
        try:
            reader = pypdf.PdfReader(file_path)
            if len(reader.pages) == 0:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="PDF document contains zero pages."
                )

            for page_idx, page in enumerate(reader.pages):
                raw_text = page.extract_text() or ""
                cleaned = cls.clean_text(raw_text)
                if cleaned:
                    pages_content.append({
                        "page": page_idx + 1,  # 1-based page number
                        "text": cleaned
                    })

        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Extraction failure: Could not parse PDF structure. Reason: {str(e)}"
            )

        if not pages_content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="PDF document contains no extractable text (scanned image PDFs without OCR are not supported)."
            )

        return pages_content
