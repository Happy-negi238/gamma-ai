import pptxgen from 'pptxgenjs';
import type { PresentationData } from '../types/presentation-ppt';

async function imageUrlToDataUri(url: string): Promise<string> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to load image: ${url}`);
  }

  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });
}

export async function exportPresentation(presentation: PresentationData) {
  const pptx = new pptxgen();

  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Gamma AI';
  pptx.title = presentation.title;

  pptx.theme = {
    headFontFace: 'IBM Plex Sans',
    bodyFontFace: 'Inter',
  };

  for (const slideData of presentation.slides) {
    const slide = pptx.addSlide();

    // Full background image layout
    if (slideData.imageUrl) {
      const imageData = await imageUrlToDataUri(slideData.imageUrl);

      // Full slide background image
      slide.addImage({
        data: imageData,
        x: 0.4,
        y: 0.4,
        w: 12.533,
        h: 6.7,
      });

      // Dark overlay for text readability
      slide.addShape(pptx.ShapeType.rect, {
        x: 0.4,
        y: 0.4,
        w: 12.533,
        h: 6.7,
        fill: {
          color: '07111F',
          transparency: 45,
        },
        line: {
          color: '07111F',
          transparency: 100,
        },
      });

      // Title
      slide.addText(slideData.title, {
        x: 0.75,
        y: 2.9,
        w: 11.8,
        h: 0.7,
        fontSize: 42,
        bold: true,
        color: 'FFFFFF',
        margin: 0,
        breakLine: false,
        // valign: "mid",
        fit: 'shrink',
      });

      // Description
      slide.addText(slideData.content, {
        x: 0.75,
        y: 3.75,
        w: 10.5,
        h: 0.8,
        fontSize: 18,
        color: 'D1D5DB',
        margin: 0,
        valign: 'top',
        breakLine: false,
        fit: 'shrink',
      });
    } else {
      // Your existing content-slide generation logic goes here
      slide.addText(slideData.title, {
        x: 0.6,
        y: 0.5,
        w: 12,
        h: 0.8,
        fontSize: 28,
        bold: true,
        color: '1E293B',
      });

      slide.addText(slideData.content, {
        x: 0.6,
        y: 1.7,
        w: 12,
        h: 3.5,
        fontSize: 18,
        color: '475569',
      });
    }
  }

  await pptx.writeFile({
    fileName: `${presentation.title}.pptx`,
    compression: true,
  });
}
