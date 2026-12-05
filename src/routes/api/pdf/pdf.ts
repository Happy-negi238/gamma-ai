import { createFileRoute } from '@tanstack/react-router';
import { exportPdf } from '#/features/presentation/services/generate-pdf';

export const Route = createFileRoute('/api/pdf/pdf')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const presentation = await request.json();

          const pdfBuffer = await exportPdf(presentation);

          return new Response(new Uint8Array(pdfBuffer), {
            headers: {
              'Content-Type': 'application/pdf',
              'Content-Disposition': 'attachment; filename="presentation.pdf"',
            },
          });
        } catch (error) {
          console.error('PDF export failed:', error);

          return Response.json(
            { error: 'Failed to generate PDF' },
            { status: 500 },
          );
        }
      },
    },
  },
});
