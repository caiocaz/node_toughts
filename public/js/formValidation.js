document.addEventListener('DOMContentLoaded', () => {
  const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  function showMessage(element, message, isError = true) {
    if (!element) return
    element.textContent = message
    element.style.color = isError ? '#c0392b' : '#27ae60'
    element.style.marginTop = '8px'
  }

  function validatePassword(password) {
    return passwordPattern.test(password)
  }

  function validateEmail(email) {
    return emailPattern.test(email)
  }

  const registerForm = document.getElementById('register-form')
  const registerMessage = document.getElementById('register-message')

  if (registerForm) {
    registerForm.addEventListener('submit', (event) => {
      const email = registerForm.querySelector('[name="email"]').value.trim().toLowerCase()
      const password = registerForm.querySelector('[name="password"]').value
      const confirmPassword = registerForm.querySelector('[name="confirmPassword"]').value

      if (!validateEmail(email)) {
        event.preventDefault()
        showMessage(registerMessage, 'E-mail inválido. Informe um endereço de e-mail válido.')
        return
      }

      if (!validatePassword(password)) {
        event.preventDefault()
        showMessage(registerMessage, 'Senha fraca. Use pelo menos 8 caracteres, incluindo letras, números e símbolos.')
        return
      }

      if (password !== confirmPassword) {
        event.preventDefault()
        showMessage(registerMessage, 'As senhas não conferem, tente novamente.')
      }
    })
  }

  const profileForm = document.getElementById('profile-edit-form')
  const profileMessage = document.getElementById('profile-edit-message')

  if (profileForm) {
    profileForm.addEventListener('submit', (event) => {
      const email = profileForm.querySelector('[name="email"]').value.trim().toLowerCase()
      const password = profileForm.querySelector('[name="password"]').value
      const confirmPassword = profileForm.querySelector('[name="confirmPassword"]').value

      if (!validateEmail(email)) {
        event.preventDefault()
        showMessage(profileMessage, 'E-mail inválido. Informe um endereço de e-mail válido.')
        return
      }

      if (password) {
        if (!validatePassword(password)) {
          event.preventDefault()
          showMessage(profileMessage, 'Senha fraca. Use pelo menos 8 caracteres, incluindo letras, números e símbolos.')
          return
        }

        if (password !== confirmPassword) {
          event.preventDefault()
          showMessage(profileMessage, 'As senhas não conferem, tente novamente.')
        }
      }
    })
  }

  // Contador de caracteres para formulários de pensamentos
  const titleInput = document.querySelector('textarea[name="title"], input[name="title"]')
  const charCount = document.getElementById('char-count')

  if (titleInput && charCount) {
    titleInput.addEventListener('input', () => {
      // Contar apenas caracteres, ignorar quebras de linha
      const currentLength = titleInput.value.replace(/\n/g, '').length
      charCount.textContent = `${currentLength}/200 caracteres`
    })

    // Atualizar contador ao carregar a página (para edit form)
    const currentLength = titleInput.value.replace(/\n/g, '').length
    charCount.textContent = `${currentLength}/200 caracteres`
  }
})
