from io import BytesIO

import pytest
from pptx import Presentation
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

from app import create_app
from app.study_material import MODEL_CHARS, MaterialError, material_excerpt


def powerpoint():
    deck = Presentation()
    for title, body in [("第四章", "單週期資料路徑"), ("控制訊號", "追蹤暫存器的值")]:
        slide = deck.slides.add_slide(deck.slide_layouts[1])
        slide.shapes.title.text = title
        slide.placeholders[1].text = body
        slide.notes_slide.notes_text_frame.text = "測試用講者備註"
    file = BytesIO()
    deck.save(file)
    file.seek(0)
    return file


def pdf(text="Register file"):
    writer = PdfWriter()
    page = writer.add_blank_page(width=300, height=150)
    if text:
        font = DictionaryObject({
            NameObject("/Type"): NameObject("/Font"), NameObject("/Subtype"): NameObject("/Type1"),
            NameObject("/BaseFont"): NameObject("/Helvetica"),
        })
        page[NameObject("/Resources")] = DictionaryObject({
            NameObject("/Font"): DictionaryObject({NameObject("/F1"): font}),
        })
        content = DecodedStreamObject()
        content.set_data(f"BT /F1 14 Tf 12 90 Td ({text}) Tj ET".encode("ascii"))
        page[NameObject("/Contents")] = writer._add_object(content)
    file = BytesIO()
    writer.write(file)
    file.seek(0)
    return file


@pytest.fixture()
def client(tmp_path):
    return create_app({"TESTING": True, "DATABASE": str(tmp_path / "slides.sqlite")}).test_client()


def post_file(client, stream, filename):
    return client.post("/api/v1/study-advisor/material", data={"file": (stream, filename)})


def test_reads_numbered_pptx_pages_without_notes(client):
    response = post_file(client, powerpoint(), "教材.pptx")
    assert response.status_code == 200
    assert response.json["pages"] == ["第四章\n單週期資料路徑", "控制訊號\n追蹤暫存器的值"]


def test_text_pdf_and_blank_pdf(client):
    assert post_file(client, pdf(), "slides.PDF").json["pages"] == ["Register file"]
    response = post_file(client, pdf(""), "scan.pdf")
    assert response.status_code == 422
    assert "文字" in response.json["error"]


def test_invalid_files_do_not_reach_the_advisor(client):
    assert post_file(client, BytesIO(b"notes"), "notes.txt").status_code == 415
    assert post_file(client, BytesIO(b"not a deck"), "broken.pptx").status_code == 422
    assert client.post("/api/v1/study-advisor/material").status_code == 400


def test_excerpt_preserves_original_page_numbers_and_limits_long_decks():
    data = {"name": "教材.pptx", "firstPage": 4, "pages": ["", "暫存器"] + ["讀" * 1200] * 60}
    result = material_excerpt(data)
    assert result["pages"][0] == {"page": 5, "text": "暫存器"}
    assert result["pages"][-1]["page"] == 65
    assert sum(len(page["text"]) for page in result["pages"]) <= MODEL_CHARS
    with pytest.raises(MaterialError):
        material_excerpt({**data, "pages": [" "]})
