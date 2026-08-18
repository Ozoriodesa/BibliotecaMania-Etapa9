/**
 * clientes-cadastrados.js — lógica da listagem de clientes integrada à API
 */

document.addEventListener('DOMContentLoaded', () => {
  const tbody = document.getElementById('tabela-clientes');
  const buscaInput = document.getElementById('busca-cpf');
  const btnAtualizar = document.getElementById('btn-atualizar-lista');
  const btnExcluir = document.getElementById('btn-excluir');

  let selectedId = null;
  let clientesCache = [];

  // Busca dados da API e renderiza a tabela
  async function carregarEExibir() {
    try {
    const resposta = await storage.clientes.listar();
    
    // Garante que clientesCache seja sempre um Array (seja resposta direta ou paginada)
    clientesCache = Array.isArray(resposta) ? resposta : (resposta.content || resposta.data || []);
    
    render();
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      showToast('Erro ao carregar lista de clientes da API.', 'error');
    }
  }

  function render() {
    const termo = buscaInput.value.trim().toLowerCase();
    
    // Filtra no frontend por CPF ou Nome (removendo pontos/traços do CPF para facilitar a busca)
    const clientesFiltrados = clientesCache.filter((cliente) => {
      const cpfLimpo = (cliente.cpf || '').replace(/\D/g, '');
      const termoLimpo = termo.replace(/\D/g, '');
      const nomeMatch = (cliente.nome || '').toLowerCase().includes(termo);
      const cpfMatch = termoLimpo ? cpfLimpo.includes(termoLimpo) : (cliente.cpf || '').includes(termo);
      return nomeMatch || cpfMatch;
    });

    tbody.innerHTML = '';

    if (clientesFiltrados.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="5" class="table-empty">Nenhum cliente encontrado.</td>`;
      tbody.appendChild(tr);
      return;
    }

    clientesFiltrados.forEach((cliente) => {
      const tr = document.createElement('tr');
      tr.dataset.id = cliente.id;
      if (cliente.id === selectedId) tr.classList.add('is-selected');
      
      tr.innerHTML = `
        <td>${cliente.id}</td>
        <td>${escapeHtml(cliente.nome || '')}</td>
        <td>${escapeHtml(cliente.cpf || '')}</td>
        <td>${escapeHtml(cliente.endereco || '')}</td>
        <td>${escapeHtml(cliente.celular || cliente.telefone || '')}</td>
      `;

      tr.addEventListener('click', () => selectRow(cliente.id));
      tr.addEventListener('dblclick', () => {
        window.location.href = `cadastro-clientes.html?editar=${cliente.id}`;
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
    div.textContent = str;
    return div.innerHTML;
  }

  buscaInput.addEventListener('input', render);

  btnAtualizar.addEventListener('click', async () => {
    buscaInput.value = '';
    selectedId = null;
    btnExcluir.disabled = true;
    await carregarEExibir();
    showToast('Lista atualizada.');
  });

  btnExcluir.addEventListener('click', async () => {
    if (selectedId === null) return;

    const cliente = clientesCache.find((c) => c.id === selectedId);
    if (!cliente) return;

    const ok = confirm(`Excluir o cliente "${cliente.nome}"? Essa ação não pode ser desfeita.`);
    if (!ok) return;

    try {
      // Exclui via HTTP DELETE na API
      await storage.clientes.excluir(selectedId);
      selectedId = null;
      btnExcluir.disabled = true;
      await carregarEExibir();
      showToast('Cliente excluído com sucesso.', 'success');
    } catch (error) {
      console.error('Erro ao excluir cliente:', error);
      showToast('Erro ao excluir cliente na API.', 'error');
    }
  });

  // Carga inicial dos dados
  carregarEExibir();
});