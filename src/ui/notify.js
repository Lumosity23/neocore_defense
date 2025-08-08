export function notify(text, level = 'info') {
  const container = document.getElementById('notificationContainer');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `notification ${level}`;
  el.textContent = text;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4800);
}
