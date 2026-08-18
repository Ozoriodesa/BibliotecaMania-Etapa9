/**
 * nav.js
 * ---------------------------------------------------------
 * Usado em toda página interna (depois do login):
 *  - garante que só quem "logou" acesse as páginas do sistema;
 *  - marca o link ativo na barra lateral;
 *  - mostra o usuário logado e cuida do botão Sair.
 * ---------------------------------------------------------
 */

(function guardPage() {
  const user = sessionStorage.getItem('bm_logged_user');
  if (!user) {
    window.location.href = 'index.html';
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  const user = sessionStorage.getItem('bm_logged_user') || 'visitante';

  const userLabel = document.getElementById('nav-user-label');
  if (userLabel) userLabel.textContent = user;

  const current = document.body.dataset.page;
  document.querySelectorAll('.nav-link').forEach((link) => {
    if (link.dataset.page === current) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      sessionStorage.removeItem('bm_logged_user');
      window.location.href = 'index.html';
    });
  });
});
