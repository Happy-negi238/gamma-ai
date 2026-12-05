import type { PresentationData } from '../types/presentation-ppt';

export async function exportpdf(presentation: PresentationData) {
  try {
    const response = await fetch('/api/pdf/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(presentation),
    });

    if (!response.ok) {
      throw new Error('PDF export failed');
    }

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `${presentation.title || 'presentation'}.pdf`;
    link.click();

    URL.revokeObjectURL(url);
  } catch (error) {
    console.error(error);
  }
}
