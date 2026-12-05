"""Search the public guide. The operator provides the PDF at deploy time."""
from dataclasses import dataclass
from pathlib import Path

from pypdf import PdfReader

GUIDE_URL = "https://www.herr.net/keypiece/help/guide.pdf"


@dataclass(frozen=True)
class Passage:
    page: int
    text: str


def read_passages(path: Path, size: int = 140, overlap: int = 30) -> list[Passage]:
    if size <= overlap or overlap < 0:
        raise ValueError("Invalid passage size or overlap")
    passages = []
    for number, page in enumerate(PdfReader(path).pages, 1):
        # Strip recurring guides' page furniture before indexing.
        lines = [line for line in (page.extract_text() or "").splitlines()
                 if line.strip() not in {"Product information", "KeyPiece by TH", str(number)}]
        words = " ".join(lines).split()
        start = 0
        while start < len(words):
            end = min(start + size, len(words))
            passages.append(Passage(number, " ".join(words[start:end])))
            if end == len(words):
                break
            start = end - overlap
    if not passages:
        raise ValueError("The public guide contains no searchable text")
    return passages


def source_links(passages: list[Passage]) -> str:
    pages = dict.fromkeys(passage.page for passage in passages)
    links = [f"[Guide, page {page}]({GUIDE_URL}#page={page})" for page in pages]
    return "Sources: " + " · ".join(links)
