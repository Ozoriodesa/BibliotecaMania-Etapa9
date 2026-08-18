/**
 * relatorio-emprestimos.js — lógica do relatório de empréstimos integrada à API
 */

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('tabela-emprestimos');
  const buscaInput = document.getElementById('busca-livro');
  const btnExcluir = document.getElementById('btn-excluir');

  let selectedId = null;
  let emprestimosCache = [];

  function formatDate(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function statusPill(dataDevolucaoIso) {
    if (!dataDevolucaoIso) return '';
    const today = new Date().toISOString().slice(0, 10);
    if (dataDevolucaoIso < today) {
      return '<span class="status-pill status-atraso">Atrasado</span>';
    }
    return '<span class="status-pill status-ok">Em dia</span>';
  }

  // Busca dados da API backend
  async function carregarEExibir() {
    try {
      const resposta = await storage.emprestimos.listar();

      // Garante que seja um Array tratável (suporta resposta direta ou Page do Spring)
      emprestimosCache = Array.isArray(resposta) 
        ? resposta 
        : (resposta?.content || resposta?.data || []);

      render();
    } catch (error) {
      console.error('Erro ao buscar empréstimos:', error);
      showToast('Erro ao carregar relatório da API.', 'error');
    }
  }

  function render() {
    const termo = (buscaInput.value || '').trim().toLowerCase();

    // Filtra no frontend por título do livro ou nome do cliente
    const filtrados = emprestimosCache.filter((emp) => {
      const clienteNome = emp.cliente?.nome || emp.clienteNome || '';
      const livroTitulo = emp.livro?.titulo || emp.livro?.nome || emp.livroTitulo || '';

      return (
        livroTitulo.toLowerCase().includes(termo) ||
        clienteNome.toLowerCase().includes(termo)
      );
    });

    tbody.innerHTML = '';

    if (filtrados.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="5" class="table-empty">Nenhum empréstimo encontrado.</td>`;
      tbody.appendChild(tr);
      return;
    }

    filtrados.forEach((emp) => {
      const tr = document.createElement('tr');
      tr.dataset.id = emp.id;
      if (emp.id === selectedId) tr.classList.add('is-selected');

      // Extrai propriedades tanto de relacionamentos JPA (emp.cliente.nome) quanto de propriedades diretas
      const clienteNome = emp.cliente?.nome || emp.clienteNome || 'Cliente não informado';
      const livroTitulo = emp.livro?.titulo || emp.livro?.nome || emp.livroTitulo || 'Livro não informado';

      tr.innerHTML = `
        <td>${emp.id}</td>
        <td>${escapeHtml(clienteNome)}</td>
        <td>${escapeHtml(livroTitulo)}</td>
        <td>${formatDate(emp.dataEmprestimo)}</td>
        <td>${formatDate(emp.dataDevolucao)} ${statusPill(emp.dataDevolucao)}</td>
      `;

      tr.addEventListener('click', () => selectRow(emp.id));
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
    div.textContent = str;
    return div.innerHTML;
  }

  buscaInput.addEventListener('input', render);

  btnExcluir.addEventListener('click', async () => {
    if (selectedId === null) return;

    const ok = confirm('Excluir este registro de empréstimo? Essa ação não pode ser desfeita.');
    if (!ok) return;

    try {
      // Exclui via HTTP DELETE na API
      await storage.emprestimos.excluir(selectedId);
      selectedId = null;
      btnExcluir.disabled = true;

      // Recarrega os dados do banco após a exclusão
      await carregarEExibir();
      showToast('Empréstimo excluído com sucesso.', 'success');
    } catch (error) {
      console.error('Erro ao excluir empréstimo:', error);
      showToast('Erro ao excluir empréstimo na API.', 'error');
    }
  });

  // Carga inicial dos dados
  carregarEExibir();
});