from enum import Enum
from pydantic import BaseModel


class ExportFormat(str, Enum):
    MARKDOWN = "markdown"
    PDF = "pdf"


class MarkdownExportResponse(BaseModel):
    title: str
    markdown_content: str
