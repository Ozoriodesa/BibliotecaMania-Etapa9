const API_URL = 'http://localhost:8080/api/login';

document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('bm_logged_user')) {
    window.location.href = 'menu.html';
    return;
  }

  const form = document.getElementById('login-form');
  const userInput = document.getElementById('usuario');
  const passInput = document.getElementById('senha');
  const alertBox = document.getElementById('login-alert');

  function setError(input, message) {
    const errorEl = document.getElementById(input.id + '-error');
    if (message) {
      input.classList.add('field-invalid');
      if (errorEl) errorEl.textContent = message;
    } else {
      input.classList.remove('field-invalid');
      if (errorEl) errorEl.textContent = '';
    }
  }

  function showAlert(message) {
    alertBox.textContent = message;
    alertBox.classList.add('is-visible');
  }

  function hideAlert() {
    alertBox.classList.remove('is-visible');
  }

  [userInput, passInput].forEach((input) => {
    input.addEventListener('input', () => {
      setError(input, '');
      hideAlert();
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    hideAlert();

    let valid = true;

    if (!userInput.value.trim()) {
      setError(userInput, 'Informe o usuário.');
      valid = false;
    } else {
      setError(userInput, '');
    }

    if (!passInput.value.trim()) {
      setError(passInput, 'Informe a senha.');
      valid = false;
    } else if (passInput.value.trim().length < 4) {
      setError(passInput, 'A senha deve ter pelo menos 4 caracteres.');
      valid = false;
    } else {
      setError(passInput, '');
    }

    if (!valid) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login: userInput.value.trim(),
          senha: passInput.value.trim()
        })
      });

      if (response.ok) {
        const usuarioLogado = await response.json();
        sessionStorage.setItem('bm_logged_user', usuarioLogado.login || userInput.value.trim());
        window.location.href = 'menu.html';
      } else {
        showAlert('Usuário ou senha inválidos.');
      }
    } catch (error) {
      showAlert('Erro ao conectar com o servidor. Tente novamente mais tarde.');
    }
  });
});