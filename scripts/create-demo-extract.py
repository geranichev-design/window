"""Create the TEST extract using the same demo data as the application.
Requires ReportLab + svglib. This does not create an electronic signature.
"""
from datetime import date
from pathlib import Path
import json
import shutil
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import black, HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics import renderPDF
from reportlab.graphics.shapes import Drawing
from reportlab.graphics.barcode.qr import QrCodeWidget
from svglib.svglib import svg2rlg

root = Path(__file__).resolve().parents[1]
source = (root / 'dist/data.js').read_text()
data = json.loads(source.split('export const demoExtract = ', 1)[1].split(';\n', 1)[0])

def formatted(value):
    return date.fromisoformat(value).strftime('%d.%m.%Y')

font_candidates = [
    (Path('/System/Library/Fonts/Supplemental/Times New Roman.ttf'), Path('/System/Library/Fonts/Supplemental/Times New Roman Bold.ttf')),
    (Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'), Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf')),
    (root / 'dist/assets/roboto-regular.ttf', root / 'dist/assets/roboto-bold.ttf'),
]
regular, bold = next(pair for pair in font_candidates if all(p.exists() for p in pair))
pdfmetrics.registerFont(TTFont('Extract', str(regular)))
pdfmetrics.registerFont(TTFont('ExtractBold', str(bold)))
out = root / 'output/pdf/demo-extract.pdf'
out.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(out), pagesize=A4, invariant=1)
c.setTitle('TEST - витяг про несудимість - ТЕСТОВИЙ ТЕСТ ТЕСТОВИЧ')
c.setAuthor('Єдине вікно - демонстраційний прототип')
w, h = A4
left, right, center = 58, 570, 314

def text(x, baseline, value, size=15.5, bold=False, align='left'):
    font = 'ExtractBold' if bold else 'Extract'
    c.setFillColor(black)
    c.setFont(font, size)
    draw = c.drawCentredString if align == 'center' else c.drawRightString if align == 'right' else c.drawString
    draw(x, h - baseline, value)

def fit_text(x, baseline, value, size=15.5, bold=False):
    font = 'ExtractBold' if bold else 'Extract'
    width = pdfmetrics.stringWidth(value, font, size)
    size = min(size, size * (right - x) / width)
    assert size >= 11, f'Text too long: {value}'
    text(x, baseline, value, size, bold)

def qr(x, top, size, payload):
    widget = QrCodeWidget(json.dumps(payload, ensure_ascii=False, separators=(',', ':')), barBorder=0)
    x0, y0, x1, y1 = widget.getBounds()
    drawing = Drawing(size, size, transform=[size / (x1 - x0), 0, 0, size / (y1 - y0), -x0, -y0])
    drawing.add(widget)
    renderPDF.draw(drawing, c, x, h - top - size)

text(left, 53, 'TEST', 16)
text(left, 72, 'МІНІСТЕРСТВО ВНУТРІШНІХ', 13, True)
text(left, 90, 'СПРАВ УКРАЇНИ', 13, True)
text(left, 106, 'Департамент інформатизації', 13)

emblem = svg2rlg(str(root / 'scripts/assets/tryzub.svg'))
def monochrome(node):
    if hasattr(node, 'fillColor') and node.fillColor is not None:
        node.fillColor = HexColor('#20201e')
    if hasattr(node, 'strokeColor') and node.strokeColor is not None:
        node.strokeColor = HexColor('#20201e')
    for child in getattr(node, 'contents', []):
        monochrome(child)
monochrome(emblem)
scale = 60 / emblem.height
emblem.scale(scale, scale)
renderPDF.draw(emblem, c, 317 - emblem.width * scale / 2, h - 99)

text(right, 54, 'Перевірка достовірності', 13, align='right')
qr(500, 58, 70, {'TEST': True, 'document': 'demo-extract', 'person': data['fullName'], 'asOf': data['asOf']})
text(right, 150, 'ПОВНИЙ', 13, True, align='right')

text(center, 183, 'ВИТЯГ', 18, True, align='center')
text(center, 204, 'з інформаційно-аналітичної системи', 15, True, align='center')
text(center, 222, '"Облік відомостей про притягнення особи', 15, True, align='center')
text(center, 240, 'до кримінальної відповідальності та наявності судимості"', 15, True, align='center')

text(left, 300, f"Виданий про те, що громадянин(ка) {data['citizenship']}")
text(left, 319, data['fullName'], 16)
text(left, 336, formatted(data['birthDate']) + ' року народження')
text(left, 354, 'уродженець(ка) ' + data['birthPlace'])
fit_text(left, 372, 'на території України станом на ' + formatted(data['asOf']) + ' є особою, стосовно якої:')
fit_text(left, 407, 'Відомості про притягнення до кримінальної відповідальності: ' + data['criminalLiability'])
fit_text(left, 424, 'Відомості про наявність незнятої чи непогашеної судимості: ' + data['conviction'])
text(left, 441, 'Відомості про розшук: ' + data['wanted'])
fit_text(left, 477, 'Витяг надано для ' + data['purpose'])

qr(52, 741, 70, {'TEST': True, 'notAnElectronicSignature': True, 'certificate': data['certificate']})
text(127, 755, 'КЕП: КЕП МІНІСТЕРСТВО ВНУТРІШНІХ СПРАВ УКРАЇНИ', 12.4)
fit_text(127, 773, 'Сертифікат: ' + data['certificate'], 12.4)
text(127, 791, 'Дійсний: з ' + formatted(data['validFrom']) + ' до ' + formatted(data['validUntil']), 12.4)
fit_text(127, 809, 'Не підлягає проставленню апостиля та консульській легалізації', 12.4)
c.setFillColor(HexColor('#64718a'))
c.setFont('Extract', 8.5)
c.drawCentredString(w / 2, 12, 'TEST. Демонстраційний зразок. Не є офіційним документом. QR-коди тестові.')
c.save()
shutil.copyfile(out, root / 'dist/assets/demo-extract.pdf')
print(out)
