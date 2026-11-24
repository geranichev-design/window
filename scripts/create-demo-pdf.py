from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

root = Path(__file__).resolve().parents[1]
pdfmetrics.registerFont(TTFont('Roboto', str(root / 'dist/assets/roboto-regular.ttf')))
pdfmetrics.registerFont(TTFont('RobotoBold', str(root / 'dist/assets/roboto-bold.ttf')))
out = root / 'dist/assets/demo-document.pdf'
c = canvas.Canvas(str(out), pagesize=A4)
c.setTitle('Демонстраційний документ - Єдине вікно')
c.setAuthor('Інтерактивний прототип ЄВГ')
w, h = A4
c.setFillColor(HexColor('#0b1f44'))
c.rect(0, h-160, w, 160, fill=1, stroke=0)
c.setFillColor(HexColor('#ffd500'))
c.setFont('RobotoBold', 12)
c.drawString(48, h-52, 'ЄДИНЕ ВІКНО / ПРОТОТИП')
c.setFillColor(HexColor('#ffffff'))
c.setFont('RobotoBold', 25)
c.drawString(48, h-98, 'ДЕМОНСТРАЦІЙНИЙ')
c.drawString(48, h-130, 'ДОКУМЕНТ')
c.setFillColor(HexColor('#000000'))
c.setFont('RobotoBold', 19)
c.drawString(48, h-220, 'Приклад завантаження документа')
c.setFont('Roboto', 12)
lines = [
    'Цей файл створено для перевірки інтерактивного прототипу.',
    'Він не є витягом, заявою чи офіційним документом МВС.',
    '',
    'Дані користувача: демонстраційний користувач.',
    'Режим: локальна імітація оформлення послуги.',
    'Реального звернення до державних реєстрів не виконано.',
    '',
    'Перегляд і завантаження файлу працюють у браузері.',
    'Реальні документи буде підключено разом з API послуги.',
]
for i, text in enumerate(lines):
    c.drawString(48, h-260-i*23, text)
c.setStrokeColor(HexColor('#dde3ec'))
c.line(48, 75, w-48, 75)
c.setFillColor(HexColor('#64718a'))
c.setFont('Roboto', 10)
c.drawString(48, 52, 'Лише для демонстрації інтерфейсу')
c.drawRightString(w-48, 52, '1 / 1')
c.save()
print(out)
