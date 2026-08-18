/**
 * emprestimos.js — lógica da página "Empréstimos"
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('emprestimo-form');

  const clienteInput = document.getElementById('cliente');
  const clienteIdInput = document.getElementById('cliente-id-selecionado');
  const livroInput = document.getElementById('livro');
  const livroIdInput = document.getElementById('livro-id-selecionado');
  const dataEmprestimoInput = document.getElementById('data-emprestimo');
  const dataDevolucaoInput = document.getElementById('data-devolucao');

  const btnBuscarCliente = document.getElementById('btn-buscar-cliente');
  const btnBuscarLivro = document.getElementById('btn-buscar-livro');
  const btnLimpar = document.getElementById('btn-limpar');

  // data do empréstimo padrão: hoje
  const today = new Date().toISOString().slice(0, 10);
  dataEmprestimoInput.value = today;
  dataDevolucaoInput.min = today;

  function setFieldError(input, message) {
    const errorEl = document.getElementById(input.id + '-error');
    input.classList.toggle('field-invalid', !!message);
    if (errorEl) errorEl.textContent = message;
  }

    // emprestimos.js
    btnBuscarCliente.addEventListener('click', async () => {
    try {
      // 1. O await resolve a Promise e entrega o Array/Objeto real de clientes
      const clientes = await storage.clientes.listar();

      // 2. Abre o modal com os dados já carregados
      openPicker({
        title: 'Selecionar Cliente',
        placeholder: 'Buscar por nome ou CPF...',
        items: clientes,
        renderLabel: (c) => c.nome || '',
        renderSub: (c) => `CPF: ${c.cpf || 'Não informado'}`,
        onSelect: (clienteSelecionado) => {
        document.getElementById('cliente-id-selecionado').value = clienteSelecionado.id;
        document.getElementById('cliente').value = clienteSelecionado.nome || '';
      }
      });
    } catch (error) {
      console.error('Erro ao carregar clientes para o modal:', error);
      showToast('Erro ao carregar lista de clientes.', 'error');
    }
    });

  //const btnBuscarLivro = document.getElementById('btn-buscar-livro');

    btnBuscarLivro.addEventListener('click', async () => {
      try {
        // 1. Busca os livros cadastrados na API
        const livros = await storage.livros.listar();

        // 2. Abre o modal genérico com a lista de livros
        openPicker({
          title: 'Selecionar Livro',
          placeholder: 'Buscar por título ou autor...',
          items: livros,
          renderLabel: (livro) => livro.titulo || livro.nome || '',
          renderSub: (livro) => livro.autor ? `Autor: ${livro.autor}` : '',
          onSelect: (livroSelecionado) => {
            // IDs exatos do emprestimos.html
            document.getElementById('livro-id-selecionado').value = livroSelecionado.id;
            document.getElementById('livro').value = livroSelecionado.titulo || livroSelecionado.nome || '';

            // Limpa mensagem de erro da validação (se houver)
            const errorEl = document.getElementById('livro-error');
            if (errorEl) errorEl.textContent = '';
          }
        });
      } catch (error) {
        console.error('Erro ao carregar lista de livros:', error);
        showToast('Erro ao carregar livros para seleção.', 'error');
      }
    });

  dataEmprestimoInput.addEventListener('change', () => {
    dataDevolucaoInput.min = dataEmprestimoInput.value;
    setFieldError(dataEmprestimoInput, '');
  });
  dataDevolucaoInput.addEventListener('change', () => setFieldError(dataDevolucaoInput, ''));

  function resetForm() {
    form.reset();
    clienteIdInput.value = '';
    livroIdInput.value = '';
    dataEmprestimoInput.value = today;
    dataDevolucaoInput.min = today;
    [clienteInput, livroInput, dataEmprestimoInput, dataDevolucaoInput].forEach((i) => setFieldError(i, ''));
  }

  btnLimpar.addEventListener('click', resetForm);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let valid = true;

    if (!clienteIdInput.value) {
      setFieldError(clienteInput, 'Selecione um cliente com o botão "Buscar cliente".');
      valid = false;
    } else {
      setFieldError(clienteInput, '');
    }

    if (!livroIdInput.value) {
      setFieldError(livroInput, 'Selecione um livro com o botão "Buscar livro".');
      valid = false;
    } else {
      setFieldError(livroInput, '');
    }

    if (!dataEmprestimoInput.value) {
      setFieldError(dataEmprestimoInput, 'Informe a data do empréstimo.');
      valid = false;
    } else {
      setFieldError(dataEmprestimoInput, '');
    }

    if (!dataDevolucaoInput.value) {
      setFieldError(dataDevolucaoInput, 'Informe a data de devolução.');
      valid = false;
    } else if (dataEmprestimoInput.value && dataDevolucaoInput.value < dataEmprestimoInput.value) {
      setFieldError(dataDevolucaoInput, 'A devolução não pode ser antes do empréstimo.');
      valid = false;
    } else {
      setFieldError(dataDevolucaoInput, '');
    }

    if (!valid) {
      showToast('Confira os campos destacados antes de continuar.', 'error');
      return;
    }

    try {
      // Substituído 'DB' por 'storage' com os objetos encadeados esperados pelo JPA/Spring Boot
      await storage.emprestimos.salvar({
        cliente: { id: Number(clienteIdInput.value) },
        livro: { id: Number(livroIdInput.value) },
        dataEmprestimo: dataEmprestimoInput.value,
        dataDevolucao: dataDevolucaoInput.value
      });

      showToast('Empréstimo registrado com sucesso.', 'success');
      resetForm();
    } catch (error) {
      console.error('Erro ao salvar empréstimo na API:', error);
      showToast('Erro ao salvar no banco de dados.', 'error');
    }
  });
});
