/**
 * livros-cadastrados.js — lógica da listagem de livros
 */

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('tabela-livros');
  const buscaInput = document.getElementById('busca-editora');
  const btnAtualizar = document.getElementById('btn-atualizar-lista');
  const btnExcluir = document.getElementById('btn-excluir');

  let selectedId = null;

  async function render() {
    const termo = buscaInput ? buscaInput.value : '';
    
    // Usem o await para esperar a resposta da API (Promise)
    let livros = [];
    try {
      livros = await DB.livros.buscarPorEditora(termo);
    } catch (err) {
      console.error('Erro ao buscar livros:', err);
    }

    if (!Array.isArray(livros)) {
      livros = [];
    }

    tbody.innerHTML = '';

    if (livros.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="5" class="table-empty">Nenhum livro encontrado.</td>`;
      tbody.appendChild(tr);
      return;
    }

    livros.forEach((livro) => {
      const tr = document.createElement('tr');
      tr.dataset.id = livro.id;
      if (livro.id === selectedId) tr.classList.add('is-selected');

      const tituloExibicao = livro.nome || livro.titulo || '';

      tr.innerHTML = `
        <td>${livro.id}</td>
        <td>${escapeHtml(tituloExibicao)}</td>
        <td>${escapeHtml(livro.autor || '')}</td>
        <td>${livro.ano || ''}</td>
        <td>${escapeHtml(livro.editora || '')}</td>
      `;

      tr.addEventListener('click', () => selectRow(livro.id));
      tr.addEventListener('dblclick', () => {
        window.location.href = `cadastro-livros.html?editar=${livro.id}`;
      });

      tbody.appendChild(tr);
    });
  }

  function selectRow(id) {
    selectedId = selectedId === id ? null : id;
    btnExcluir.disabled = selectedId === null;
    render();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  if (buscaInput) {
    buscaInput.addEventListener('input', render);
  }

  if (btnAtualizar) {
    btnAtualizar.addEventListener('click', () => {
      if (buscaInput) buscaInput.value = '';
      selectedId = null;
      btnExcluir.disabled = true;
      render();
      if (typeof showToast === 'function') showToast('Lista atualizada.');
    });
  }

  if (btnExcluir) {
    btnExcluir.addEventListener('click', async () => {
      if (selectedId === null) return;
      try {
        const livro = await DB.livros.buscarPorId(selectedId);
        const nomeLivro = livro ? (livro.nome || livro.titulo) : 'o livro';
        const ok = confirm(`Excluir "${nomeLivro}"? Essa ação não pode ser desfeita.`);
        if (!ok) return;

        await DB.livros.excluir(selectedId);
        selectedId = null;
        btnExcluir.disabled = true;
        await render();
        if (typeof showToast === 'function') showToast('Livro excluído.', 'success');
      } catch (e) {
        alert('Erro ao excluir livro.');
      }
    });
  }

  render();
});