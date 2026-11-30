import type {
  Worksheet,
  WorksheetCardItem,
  WorksheetCatalogItem,
} from '@/types/worksheet';

export function toWorksheetCardItem(ws: Worksheet): WorksheetCardItem {
  return {
    id: ws.id,
    slug: ws.slug,
    title: ws.title,
    subject: ws.subject,
    subjectName: ws.subjectName,
    ...(ws.categoryName ? { categoryName: ws.categoryName } : {}),
    ages: ws.ages,
    pages: ws.pages,
    pdfPath: ws.pdfPath,
    pdfFileSize: ws.pdfFileSize,
    previewImages: ws.previewImages.slice(0, 1),
    ...(ws.colorPdfPath ? { colorPdfPath: ws.colorPdfPath } : {}),
    ...(ws.colorPreviewImages && ws.colorPreviewImages.length > 0
      ? { colorPreviewImages: ws.colorPreviewImages.slice(0, 1) }
      : {}),
  };
}

export function toWorksheetCatalogItem(ws: Worksheet): WorksheetCatalogItem {
  const parts = [
    ws.title,
    ws.slug.replace(/-/g, ' '),
    ws.skill,
    ws.description,
    ...(ws.vocabulary ?? []),
    ...(ws.keywords ?? []),
  ]
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  return {
    ...toWorksheetCardItem(ws),
    activityTypes: ws.activityTypes,
    ageBands: ws.ageBands,
    searchIndex: parts.join(' '),
  };
}
