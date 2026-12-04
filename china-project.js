const chinaForm = document.querySelector('#china-project');
chinaForm.addEventListener('submit', event => {
  event.preventDefault();
  const kind = chinaForm.querySelector('select').selectedOptions[0].textContent;
  const message = chinaForm.elements.text.value.trim();
  if (!message) {
    chinaForm.elements.text.value = '';
    chinaForm.elements.text.reportValidity();
    return;
  }
  const chat = new URL(chinaForm.action);
  chat.searchParams.set('text', kind + '\n\n' + message);
  location.assign(chat.href);
});
