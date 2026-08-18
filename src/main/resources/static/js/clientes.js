/* global storage, carregarClientes */

/**
 * clientes.js — lógica da página "Cadastro de clientes"
 */

function maskCpf(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function maskTelefone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  return digits
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

function isCpfValid(cpfRaw) {
  // Remove espaços extras nas pontas e verifica se o texto tem exatamente 14 caracteres
  return cpfRaw.trim().length === 14;
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('cliente-form');
  const idInput = document.getElementById('cliente-id');
  const nomeInput = document.getElementById('nome');
  const cpfInput = document.getElementById('cpf');
  const telefoneInput = document.getElementById('telefone');
  const enderecoInput = document.getElementById('endereco');

  const btnCadastrar = document.getElementById('btn-cadastrar');
  const btnAtualizar = document.getElementById('btn-atualizar');
  const btnLimpar = document.getElementById('btn-limpar');
  const btnCancelEdit = document.getElementById('cancel-edit');
  const editingBanner = document.getElementById('editing-banner');
  const editingTitle = document.getElementById('editing-banner-title');

  cpfInput.addEventListener('input', () => {
    cpfInput.value = maskCpf(cpfInput.value);
  });
  telefoneInput.addEventListener('input', () => {
    telefoneInput.value = maskTelefone(telefoneInput.value);
  });

  const fields = [
    { input: nomeInput, validate: (v) => (v.trim().length >= 3 ? '' : 'Informe o nome completo.') },
    {
      input: cpfInput,
      validate: (v) => {
        if (!v.trim()) return 'Informe o CPF.';
        return isCpfValid(v) ? '' : 'CPF inválido. Confira os números digitados.';
      },
    },
    {
      input: telefoneInput,
      validate: (v) => (v.replace(/\D/g, '').length >= 10 ? '' : 'Informe um telefone válido com DDD.'),
    },
    { input: enderecoInput, validate: (v) => (v.trim() ? '' : 'Informe o endereço.') },
  ];

  function setFieldError(input, message) {
    const errorEl = document.getElementById(input.id + '-error');
    input.classList.toggle('field-invalid', !!message);
    if (errorEl) errorEl.textContent = message;
  }

  function validateAll() {
    let valid = true;
    fields.forEach(({ input, validate }) => {
      const message = validate(input.value);
      setFieldError(input, message);
      if (message) valid = false;
    });
    return valid;
  }

  fields.forEach(({ input, validate }) => {
    input.addEventListener('input', () => setFieldError(input, ''));
    input.addEventListener('blur', () => setFieldError(input, validate(input.value)));
  });

  function enterEditMode(cliente) {
    idInput.value = cliente.id;
    nomeInput.value = cliente.nome;
    cpfInput.value = cliente.cpf;
    telefoneInput.value = cliente.telefone;
    enderecoInput.value = cliente.endereco;

    editingBanner.classList.add('is-visible');
    editingTitle.textContent = cliente.nome;
    btnCadastrar.classList.add('hidden');
    btnAtualizar.classList.remove('hidden');
  }

  function exitEditMode() {
    idInput.value = '';
    editingBanner.classList.remove('is-visible');
    btnCadastrar.classList.remove('hidden');
    btnAtualizar.classList.add('hidden');
  }

  btnCancelEdit.addEventListener('click', () => {
    form.reset();
    exitEditMode();
    history.replaceState(null, '', 'cadastro-clientes.html');
  });

  btnLimpar.addEventListener('click', () => {
    form.reset();
    fields.forEach(({ input }) => setFieldError(input, ''));
    exitEditMode();
    history.replaceState(null, '', 'cadastro-clientes.html');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateAll()) {
      showToast('Confira os campos destacados antes de continuar.', 'error');
      return;
    }

    const dados = {
      nome: nomeInput.value.trim(),
      cpf: cpfInput.value.trim(),
      celular: telefoneInput.value.trim(),
      endereco: enderecoInput.value.trim(),
    };

    try {
      if (idInput.value) {
        // Envia requisição PUT para /api/clientes/{id}
        await storage.clientes.atualizar(idInput.value, dados);
        showToast('Cliente atualizado com sucesso.', 'success');
        form.reset();
        exitEditMode();
        history.replaceState(null, '', 'cadastro-clientes.html');
      } else {
        // Envia requisição POST para /api/clientes
        await storage.clientes.cadastrar(dados);
        showToast('Cliente cadastrado com sucesso.', 'success');
        form.reset();
      }

      // Se houver uma função na tela para atualizar a tabela após salvar, chame-a aqui:
      if (typeof carregarClientes === 'function') {
        carregarClientes();
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      showToast('Erro ao salvar cliente na API.', 'error');
    }
  });

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('editar');
  if (editId) {
    // Busca na API em vez do DB mockado
    storage.clientes.buscarPorId(editId)
      .then(cliente => {
        if (cliente) {
          enterEditMode(cliente);
        } else {
          showToast('Não foi possível localizar o cliente selecionado.', 'error');
        }
      })
      .catch(error => {
        console.error('Erro ao buscar cliente:', error);
        showToast('Erro ao carregar dados do cliente para edição.', 'error');
      });
  }
});
