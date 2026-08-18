/**
 * storage.js — Camada de integração com a API Spring Boot
 */
const storage = (() => {
  const API_BASE = 'http://localhost:8080/api';

  // Função auxiliar para simplificar chamadas HTTP
  async function request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`Erro na requisição: ${response.status}`);
      }

      // Para respostas HTTP 204 (No Content) no DELETE
      if (response.status === 204) return true;

      return await response.json();
    } catch (e) {
      console.error(`Erro ao comunicar com a API [${endpoint}]:`, e);
      throw e;
    }
  }

  /* ---------------------------- LIVROS ---------------------------- */
  const livros = {
    async listar() {
      return await request('/livros');
    },
    async buscarPorId(id) {
      return await request(`/livros/${id}`);
    },
    async buscarPorNome(nome) {
      return await request(`/livros/buscar?nome=${encodeURIComponent(nome)}`);
    },
    async buscarPorEditora(termo) {
      const todos = await livros.listar();
      const t = (termo || '').trim().toLowerCase();
      if (!t) return todos;
      return todos.filter((l) => (l.editora || '').toLowerCase().includes(t));
    },
    async cadastrar(dados) {
      const payload = {
        nome: dados.nome || dados.titulo,
        autor: dados.autor,
        ano: dados.ano ? parseInt(dados.ano, 10) : null,
        editora: dados.editora
      };

      return await request('/livros', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    async atualizar(id, dados) {
      const payload = {
        nome: dados.nome || dados.titulo,
        autor: dados.autor,
        ano: dados.ano ? parseInt(dados.ano, 10) : null,
        editora: dados.editora
      };

      return await request(`/livros/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },
    async excluir(id) {
      return await request(`/livros/${id}`, {
        method: 'DELETE',
      });
    },
  };

  /* --------------------------- CLIENTES ---------------------------- */
  const clientes = {
    async listar() {
      return await request('/clientes');
    },
    async buscarPorId(id) {
      return await request(`/clientes/${id}`);
    },
    async buscarPorCpf(termo) {
      const todos = await clientes.listar();
      const t = (termo || '').replace(/\D/g, '');
      if (!t) return todos;
      return todos.filter((c) => (c.cpf || '').replace(/\D/g, '').includes(t));
    },
    async cadastrar(dados) {
      return await request('/clientes', {
        method: 'POST',
        body: JSON.stringify(dados),
      });
    },
    async atualizar(id, dados) {
      return await request(`/clientes/${id}`, {
        method: 'PUT',
        body: JSON.stringify(dados),
      });
    },
    async excluir(id) {
      return await request(`/clientes/${id}`, {
        method: 'DELETE',
      });
    },
  };

  /* ------------------------- EMPRÉSTIMOS ---------------------------- */
  const emprestimos = {
    async listar() {
      return await request('/emprestimos');
    },
    async buscarPorLivro(termo) {
      const todos = await emprestimos.listar();
      const t = (termo || '').trim().toLowerCase();
      if (!t) return todos;
      return todos.filter((e) =>
        (e.livro?.nomeLivro || e.livro?.nome || e.livro?.titulo || e.livroTitulo || '').toLowerCase().includes(t)
      );
    },
    async salvar(dados) {
      return await request('/emprestimos', {
        method: 'POST',
        body: JSON.stringify(dados),
      });
    },
    async registrar(dados) {
      return await this.salvar(dados);
    },
    async excluir(id) {
      return await request(`/emprestimos/${id}`, {
        method: 'DELETE',
      });
    },
  };

  return { livros, clientes, emprestimos };
})();

// Alias para manter compatibilidade com scripts que usam a variável DB
const DB = storage;