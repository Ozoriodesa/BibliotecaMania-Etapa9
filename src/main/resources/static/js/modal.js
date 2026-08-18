/**
 * modal.js
 * ---------------------------------------------------------
 * Modal genérico de busca/seleção, usado pelos botões
 * "Buscar cliente" e "Buscar livro" da tela de Empréstimos.
 * ---------------------------------------------------------
 */

function openPicker({ title, placeholder, items, renderLabel, renderSub, onSelect }) {
  let backdrop = document.getElementById('picker-modal');
  if (backdrop) backdrop.remove();

  backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.id = 'picker-modal';
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="modal-head">
        <h3>${title}</h3>
        <button type="button" class="modal-close" aria-label="Fechar">&times;</button>
      </div>
      <div class="modal-body">
        <div class="field modal-search">
          <label for="picker-search" class="sr-only">Buscar</label>
          <input type="search" id="picker-search" placeholder="${placeholder}">
        </div>
        <ul class="modal-list"></ul>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const listEl = backdrop.querySelector('.modal-list');
  const searchEl = backdrop.querySelector('#picker-search');

  function renderList(filter) {
  // 1. Trata 'items' para garantir que seja sempre um Array válido
  const listItems = Array.isArray(items) 
    ? items 
    : (items?.content || items?.data || []);

  const f = (filter || '').trim().toLowerCase();
  
  // 2. Executa a filtragem sobre o array tratado
  const filtered = !f
    ? listItems
    : listItems.filter((it) => 
        renderLabel(it).toLowerCase().includes(f) || 
        (renderSub ? renderSub(it).toLowerCase().includes(f) : false)
      );

    listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'modal-empty';
      empty.textContent = 'Nenhum resultado encontrado.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((it) => {
      const li = document.createElement('li');
      li.innerHTML = `${renderLabel(it)}${renderSub ? `<br><span class="modal-item-sub">${renderSub(it)}</span>` : ''}`;
      li.addEventListener('click', () => {
        onSelect(it);
        close();
      });
      listEl.appendChild(li);
    });
  }

  function close() {
    backdrop.classList.remove('is-open');
    setTimeout(() => backdrop.remove(), 150);
    document.removeEventListener('keydown', onKeydown);
  }

  function onKeydown(e) {
    if (e.key === 'Escape') close();
  }

  backdrop.querySelector('.modal-close').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener('keydown', onKeydown);
  searchEl.addEventListener('input', () => renderList(searchEl.value));

  renderList('');
  requestAnimationFrame(() => {
    backdrop.classList.add('is-open');
    searchEl.focus();
  });
}
