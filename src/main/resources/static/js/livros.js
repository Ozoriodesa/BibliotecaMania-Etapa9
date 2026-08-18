/**
 * livros.js — Lógica de cadastro e edição de livros
 */

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('livro-form');
  const inputId = document.getElementById('livro-id');
  const inputTitulo = document.getElementById('titulo');
  const inputAutor = document.getElementById('autor');
  const inputAno = document.getElementById('ano');
  const inputEditora = document.getElementById('editora');

  const btnCadastrar = document.getElementById('btn-cadastrar');
  const btnAtualizar = document.getElementById('btn-atualizar');
  const btnLimpar = document.getElementById('btn-limpar');

  const bannerEdicao = document.getElementById('editing-banner');
  const bannerTitulo = document.getElementById('editing-banner-title');
  const btnCancelarEdicao = document.getElementById('cancel-edit');

  // 1. Verifica se a página foi aberta no modo de edição (?editar=ID)
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('editar');

  if (editId) {
    await carregarLivroParaEdicao(editId);
  }

  // 2. Evento de envio do formulário
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    
    if (!validarFormulario()) return;

    const id = inputId.value;
    const dadosLivro = {
      nome: inputTitulo.value.trim(),    // Envia 'nome' para bater com a coluna no MySQL
      autor: inputAutor.value.trim(),
      ano: parseInt(inputAno.value.trim(), 10),
      editora: inputEditora.value.trim()
    };

    try {
      if (id) {
        // Atualizar registro existente
        await DB.livros.atualizar(id, dadosLivro);
        if (typeof showToast === 'function') showToast('Livro atualizado com sucesso!');
      } else {
        // Cadastrar novo registro
        await DB.livros.cadastrar(dadosLivro);
        if (typeof showToast === 'function') showToast('Livro cadastrado com sucesso!');
      }

      // Redireciona para a lista após salvar
      setTimeout(() => {
        window.location.href = 'livros-cadastrados.html';
      }, 500);

    } catch (error) {
      console.error('Erro ao salvar livro:', error);
      alert('Erro ao salvar no banco de dados. Verifique a conexão com o servidor.');
    }
  });

  // 3. Botão Limpar
  btnLimpar.addEventListener('click', () => {
    limparFormulario();
  });

  // 4. Cancelar Edição
  if (btnCancelarEdicao) {
    btnCancelarEdicao.addEventListener('click', () => {
      window.location.href = 'cadastro-livros.html';
    });
  }

  // --- Funções Auxiliares ---

  async function carregarLivroParaEdicao(id) {
    try {
      const livro = await DB.livros.buscarPorId(id);
      if (livro) {
        inputId.value = livro.id;
        inputTitulo.value = livro.nome || livro.titulo || '';
        inputAutor.value = livro.autor || '';
        inputAno.value = livro.ano || '';
        inputEditora.value = livro.editora || '';

        // Alterna os botões e exibe o banner de edição
        btnCadastrar.classList.add('hidden');
        btnAtualizar.classList.remove('hidden');
        if (bannerEdicao) {
          bannerEdicao.style.display = 'flex';
          bannerTitulo.textContent = livro.nome || livro.titulo;
        }
      }
    } catch (e) {
      console.error('Erro ao carregar livro para edição:', e);
    }
  }

  function validarFormulario() {
    let valido = true;
    limparErros();

    if (!inputTitulo.value.trim()) {
      exibirErro('titulo', 'Informe o título do livro.');
      valido = false;
    }

    if (!inputAutor.value.trim()) {
      exibirErro('autor', 'Informe o autor.');
      valido = false;
    }

    const anoVal = inputAno.value.trim();
    if (!anoVal || isNaN(anoVal) || parseInt(anoVal, 10) <= 0) {
      exibirErro('ano', 'Informe um ano válido.');
      valido = false;
    }

    if (!inputEditora.value.trim()) {
      exibirErro('editora', 'Informe a editora.');
      valido = false;
    }

    return valido;
  }

  function exibirErro(campo, mensagem) {
    const elError = document.getElementById(`${campo}-error`);
    const input = document.getElementById(campo);
    if (elError) elError.textContent = mensagem;
    if (input) input.classList.add('field-invalid');
  }

  function limparErros() {
    ['titulo', 'autor', 'ano', 'editora'].forEach(campo => {
      const elError = document.getElementById(`${campo}-error`);
      const input = document.getElementById(campo);
      if (elError) elError.textContent = '';
      if (input) input.classList.remove('field-invalid');
    });
  }

  function limparFormulario() {
    inputId.value = '';
    form.reset();
    limparErros();
    btnCadastrar.classList.remove('hidden');
    btnAtualizar.classList.add('hidden');
    if (bannerEdicao) bannerEdicao.style.display = 'none';
  }
});