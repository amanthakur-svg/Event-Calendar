const WEB_APP_URL = import.meta.env.VITE_APP_SHEET_WEBAPP_URL;
const SHEET_SECRET = import.meta.env.VITE_APP_SHEET_SECRET;

export async function saveInvoiceToSheet(invoice) {
  if (!WEB_APP_URL) {
    return;
  }
  const params = new URLSearchParams();
  Object.entries(invoice || {}).forEach(([key, value]) => {
    params.append(key, String(value ?? ''));
  });
  if (SHEET_SECRET) {
    params.append('secret', SHEET_SECRET);
  }
  try {
    await fetch(WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: params
    });
  } catch {
  }
}
