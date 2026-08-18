/**
 * toast.js
 * Pequeno alerta flutuante para dar feedback de ações
 * (cadastrado com sucesso, erro de validação, etc).
 */

function showToast(message, type = 'default') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = '<span class="toast-dot"></span><span class="toast-msg"></span>';
    document.body.appendChild(toast);
  }

  toast.classList.remove('toast-success', 'toast-error');
  if (type === 'success') toast.classList.add('toast-success');
  if (type === 'error') toast.classList.add('toast-error');

  toast.querySelector('.toast-msg').textContent = message;
  toast.classList.add('is-visible');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 3200);
}
