"""Build the public PDF from the chat's public product answers."""
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import KeepTogether, Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parent
WEBSITE = "https://www.herr.net/keypiece/"
NAVY = colors.HexColor("#273458")


def main():
    entries = json.loads((ROOT / "knowledge.json").read_text(encoding="utf-8"))
    styles = getSampleStyleSheet()
    heading = ParagraphStyle("Question", parent=styles["Heading2"], textColor=NAVY, spaceBefore=12)
    styles["BodyText"].leading = 15
    document = SimpleDocTemplate(str(ROOT / "guide.pdf"), title="KeyPiece public product guide", author="KeyPiece by TH",
                                 pageCompression=1, invariant=1)
    story = [Paragraph("KeyPiece product guide", styles["Title"]),
             Paragraph("Public questions about the app for tax and treasury teams.", styles["BodyText"])]
    for entry in entries:
        url = WEBSITE + "#" + entry["section"]
        story.append(KeepTogether([
            Paragraph(escape(entry["question"]), heading),
            Paragraph(escape(entry["answer"]), styles["BodyText"]),
            Paragraph(f'<a href="{url}" color="#4e73a1">Product information</a>', styles["BodyText"]),
            Spacer(1, 7),
        ]))

    def footer(canvas, page):
        canvas.setFillColor(NAVY)
        canvas.setFont("Helvetica", 9)
        canvas.drawString(72, 34, "KeyPiece by TH")
        canvas.drawRightString(523, 34, str(page.page))

    document.build(story, onFirstPage=footer, onLaterPages=footer)


if __name__ == "__main__":
    main()
