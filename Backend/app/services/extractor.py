import io
import logging
from typing import Tuple

logger = logging.getLogger("applibot-backend.extractor")

def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    """
    Extract raw text from PDF or DOCX file bytes.
    """
    filename_lower = filename.lower()
    
    if filename_lower.endswith(".pdf"):
        return _extract_from_pdf(file_bytes)
    elif filename_lower.endswith(".docx") or filename_lower.endswith(".doc"):
        return _extract_from_docx(file_bytes)
    else:
        raise ValueError(f"Unsupported file type for {filename}. Only PDF and DOCX files are allowed.")

def _extract_from_pdf(file_bytes: bytes) -> str:
    try:
        import pymupdf  # PyMuPDF
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
        text_parts = []
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text("text")
            if text:
                text_parts.append(text.strip())
        doc.close()
        full_text = "\n\n".join(text_parts).strip()
        if not full_text:
            logger.warning("Extracted empty text from PDF file.")
        return full_text
    except Exception as e:
        logger.error(f"Error extracting PDF text: {e}")
        raise RuntimeError(f"Failed to parse PDF document: {str(e)}")

def _extract_from_docx(file_bytes: bytes) -> str:
    try:
        import docx
        file_stream = io.BytesIO(file_bytes)
        doc = docx.Document(file_stream)
        text_parts = []
        for p in doc.paragraphs:
            if p.text.strip():
                text_parts.append(p.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_texts:
                    text_parts.append(" | ".join(row_texts))
        return "\n".join(text_parts).strip()
    except Exception as e:
        logger.error(f"Error extracting DOCX text: {e}")
        raise RuntimeError(f"Failed to parse DOCX document: {str(e)}")
