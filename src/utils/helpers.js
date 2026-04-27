// Format date: "2021-08-19" → "19 Aug 2021"
export function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Format currency: 1800.9 → "£ 1,800.90"
export function formatCurrency(amount) {
  return '£ ' + Number(amount).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Generate random invoice ID: "AB1234"
export function generateId() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const l1 = letters[Math.floor(Math.random() * 26)];
  const l2 = letters[Math.floor(Math.random() * 26)];
  const nums = String(Math.floor(Math.random() * 9000) + 1000);
  return l1 + l2 + nums;
}

// Calculate payment due date from createdAt + paymentTerms (days)
export function calcPaymentDue(createdAt, paymentTerms) {
  const d = new Date(createdAt);
  d.setDate(d.getDate() + Number(paymentTerms));
  return d.toISOString().split('T')[0];
}

// Today's date as YYYY-MM-DD
export function today() {
  return new Date().toISOString().split('T')[0];
}
