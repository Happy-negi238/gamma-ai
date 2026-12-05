import puppeteer from 'puppeteer';
import type { PresentationData } from '../types/presentation-ppt';

function escapeHtml(value: string = '') {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[char];
  });
}

function generateSlidesHtml(presentation: PresentationData) {
  const slides = presentation.slides
    .map(
      (slide) => `
        <section class="slide">
          ${
            slide.imageUrl
              ? `<img class="background-image" src="${escapeHtml(slide.imageUrl)}" />`
              : ''
          }

          <div class="overlay"></div>

          <div class="slide-content">
            <h1>${escapeHtml(slide.title)}</h1>
            <p>${escapeHtml(slide.content)}</p>
          </div>
        </section>
      `,
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />

        <style>
          @page {
            size: 13.333in 7.5in;
            margin: 0;
          }

          * {
            box-sizing: border-box;
          }

          html, body {
            margin: 0;
            padding: 0;
            font-family: "IBM Plex Sans", Arial, sans-serif;
          }

          .slide {
            width: 13.333in;
            height: 7.5in;
            position: relative;
            overflow: hidden;
            page-break-after: always;
            background: #ffffff;
          }

          .slide:last-child {
            page-break-after: auto;
          }

          .background-image {
            position: absolute;
            inset: 0.4in;
            width: calc(100% - 0.8in);
            height: calc(100% - 0.8in);
            object-fit: cover;
          }

          .overlay {
            position: absolute;
            inset: 0.4in;
            background: rgba(0, 0, 0, 0.4);
          }

          .slide-content {
            position: absolute;
            inset: 0.4in;
            z-index: 2;
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 0.6in;
            color: white;
          }

          h1 {
            font-size: 36pt;
            font-weight: 700;
            margin: 0 0 20px;
          }

          p {
            font-size: 18pt;
            line-height: 1.5;
            margin: 0;
          }
        </style>
      </head>

      <body>
        ${slides}
      </body>
    </html>
  `;
}

export async function exportPdf(presentation: PresentationData) {
  const browser = await puppeteer.launch({
    headless: true,
  });

  try {
    const page = await browser.newPage();

    await page.setViewport({
      width: 1280,
      height: 720,
    });

    const html = generateSlidesHtml(presentation);

    await page.setContent(html, {
      waitUntil: 'load',
    });

    await page.evaluate(async () => {
      await document.fonts.ready;

      await Promise.all(
        Array.from(document.images).map((image) => {
          if (image.complete) return Promise.resolve();

          return new Promise<void>((resolve) => {
            image.onload = () => resolve();
            image.onerror = () => resolve();
          });
        }),
      );
    });

    const pdf = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
