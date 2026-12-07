import { handleWorksheetPdfDownload } from '@/lib/pdf-delivery';

export async function GET(request: Request) {
  return handleWorksheetPdfDownload(request, { paper: 'letter' });
}
