"""Extract numbered, visible slide text for a single advisor conversation."""

from __future__ import annotations

import re
from pathlib import PurePosixPath
from zipfile import ZipFile

from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from pypdf import PdfReader


MAX_FILE_BYTES = 25 * 1024 * 1024
MAX_PAGES = 200
PAGE_CHARS = 1200
MODEL_CHARS = 16000


class MaterialError(ValueError):
    def __init__(self, message, status=422):
        super().__init__(message)
        self.status = status


def _name(value):
    if not isinstance(value, str):
        raise MaterialError("請選擇一份 PowerPoint 或 PDF 簡報。")
    name = PurePosixPath(value.replace("\\", "/")).name.strip()
    if not name or len(name) > 200 or any(ord(char) < 32 for char in name):
        raise MaterialError("簡報檔名無效，請重新命名後上傳。")
    return name


def _page_count(count):
    if not 1 <= count <= MAX_PAGES:
        raise MaterialError(f"每份教材接受 1 到 {MAX_PAGES} 頁，請分章上傳。")


def _slide_lines(shapes):
    for shape in shapes:
        if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
            yield from _slide_lines(shape.shapes)
        elif shape.has_text_frame:
            yield shape.text
        elif shape.has_table:
            for row in shape.table.rows:
                yield " ｜ ".join(cell.text for cell in row.cells if cell.text)


def _powerpoint_pages(stream):
    with ZipFile(stream) as archive:
        parts = archive.infolist()
        if "ppt/presentation.xml" not in archive.namelist():
            raise MaterialError("這個檔案不是可讀取的 PowerPoint 簡報。")
        if len(parts) > 6000 or sum(part.file_size for part in parts) > 128 * 1024 * 1024:
            raise MaterialError("這份簡報展開後過大，請分章上傳或匯出為 PDF。")
    stream.seek(0)
    slides = Presentation(stream).slides
    _page_count(len(slides))
    for slide in slides:
        # Keep original page numbers while omitting hidden slides and notes.
        yield "" if slide.element.get("show") in {"0", "false"} else "\n".join(_slide_lines(slide.shapes))


def _pdf_pages(stream):
    if b"%PDF-" not in stream.read(1024):
        raise MaterialError("這個檔案不是可讀取的 PDF。")
    stream.seek(0)
    reader = PdfReader(stream)
    if reader.is_encrypted:
        raise MaterialError("這份 PDF 有密碼保護，請選擇可直接閱讀的版本。")
    _page_count(len(reader.pages))
    for page in reader.pages:
        yield page.extract_text() or ""


def extract_material(upload):
    if upload is None:
        raise MaterialError("請先選擇簡報。", 400)
    name = _name(upload.filename)
    extension = PurePosixPath(name).suffix.lower()
    if extension not in {".pptx", ".pdf"}:
        raise MaterialError("支援 .pptx 和 .pdf。舊版 .ppt 請先另存為 .pptx。", 415)
    stream = upload.stream
    size = stream.seek(0, 2)
    stream.seek(0)
    if size > MAX_FILE_BYTES:
        raise MaterialError("簡報超過 25 MB，請分章上傳。", 413)
    try:
        source = _pdf_pages(stream) if extension == ".pdf" else _powerpoint_pages(stream)
        pages = []
        truncated = False
        for raw in source:
            text = "\n".join(line.strip() for line in raw.splitlines() if line.strip())
            text = re.sub(r"[\x00-\x08\x0e-\x1f]", "", text)
            pages.append(text[:PAGE_CHARS])
            truncated |= len(text) > PAGE_CHARS
    except MaterialError:
        raise
    except Exception as error:
        # Parser exceptions may contain document text or internal paths.
        raise MaterialError("無法讀取這份簡報，請確認檔案能開啟，或重新匯出為 PDF。") from error
    if not any(pages):
        raise MaterialError("這份簡報沒有可讀取的文字。若頁面都是圖片，請改傳有文字的原始簡報或 PDF。")
    return {"name": name, "pages": pages, "truncated": truncated}


def material_excerpt(value):
    if not isinstance(value, dict) or set(value) != {"name", "firstPage", "pages"}:
        raise MaterialError("簡報摘錄格式不正確。")
    name = _name(value["name"])
    first, pages = value["firstPage"], value["pages"]
    if (type(first) is not int or first < 1 or not isinstance(pages, list)
            or not pages or first + len(pages) - 1 > MAX_PAGES):
        raise MaterialError("請選擇有效的簡報頁碼。")
    if any(not isinstance(page, str) or len(page) > PAGE_CHARS for page in pages):
        raise MaterialError("簡報頁面文字格式不正確。")
    numbered = [(index, page.strip()) for index, page in enumerate(pages, first) if page.strip()]
    if not numbered:
        raise MaterialError("所選頁面沒有可讀取的文字，請更換頁碼。")
    limit = MODEL_CHARS // len(numbered)
    return {"name": name, "pages": [
        {"page": index, "text": page[:limit]} for index, page in numbered
    ]}
