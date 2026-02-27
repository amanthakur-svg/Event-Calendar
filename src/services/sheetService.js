async function saveInvoiceToSheet(invoice) {
  await fetch("YOUR_WEB_APP_URL", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(invoice),
    secret:process.env.VITE_REACT_APP_SHEET_SECRET
  });
}