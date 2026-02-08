import { MIME_TYPE_JSON } from '../../features/chord-lists/constants';

/**
 * Download a JSON string as a file via an ephemeral anchor element.
 */
export function downloadJson(json: string, filename: string): void {
  try {
    const blob = new Blob([json], { type: MIME_TYPE_JSON });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.warn('Failed to download file:', err);
  }
}
