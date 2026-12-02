/**
 * Копирование решения в буфер обмена и экспорт в PDF.
 * Тяжёлые библиотеки (jsPDF, html-to-image) подгружаются лениво.
 */

export async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Запасной вариант для незащищённых контекстов.
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  if (!ok) throw new Error('Буфер обмена недоступен');
}

/**
 * Экспорт DOM-узла в многостраничный PDF формата A4.
 * Узел рендерится в изображение (сохраняются формулы KaTeX и графики).
 */
export async function exportElementToPdf(element: HTMLElement, fileName: string): Promise<void> {
  const [{ toCanvas }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')]);

  const isDark = document.documentElement.classList.contains('dark');
  const background = isDark ? '#0b1226' : '#ffffff';

  const canvas = await toCanvas(element, {
    pixelRatio: 2,
    backgroundColor: background,
    cacheBust: true,
    style: { margin: '0', transform: 'none' },
    filter: (node) => !(node instanceof HTMLElement && node.dataset.exportIgnore === 'true'),
  });

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 10;
  const contentWidth = pageWidth - margin * 2;
  const contentHeight = pageHeight - margin * 2;

  // Сколько пикселей холста помещается на одной странице.
  const pxPerMm = canvas.width / contentWidth;
  const pagePx = Math.floor(contentHeight * pxPerMm);
  const pages = Math.max(1, Math.ceil(canvas.height / pagePx));

  for (let i = 0; i < pages; i++) {
    const sliceHeight = Math.min(pagePx, canvas.height - i * pagePx);
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = sliceHeight;
    const ctx = slice.getContext('2d');
    if (!ctx) throw new Error('Canvas недоступен');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, slice.width, slice.height);
    ctx.drawImage(canvas, 0, i * pagePx, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);

    if (i > 0) pdf.addPage();
    pdf.setFillColor(background);
    pdf.rect(0, 0, pageWidth, pageHeight, 'F');
    pdf.addImage(slice.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, contentWidth, sliceHeight / pxPerMm);
  }

  pdf.save(fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`);
}
