(() => {
  const form = document.querySelector('.auth-card form');
  if (!form) return;
  const notice = document.createElement('p');
  notice.setAttribute('role', 'status');
  notice.style.marginTop = '14px';
  notice.style.color = '#e94560';
  form.after(notice);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const inputs = [...form.querySelectorAll('input')];
    const isRegister = location.pathname.endsWith('register.html');
    const [first, second, third, fourth] = inputs;
    if (isRegister && third.value !== fourth.value) { notice.textContent = 'Пароли не совпадают'; return; }
    const payload = isRegister
      ? {name:first.value.trim(), email:second.value.trim(), password:third.value}
      : {email:first.value.trim(), password:second.value};
    try {
      const response = await fetch(isRegister ? '/api/register' : '/api/login', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) { notice.textContent = data.error || 'Не удалось выполнить операцию'; return; }
      location.href = 'index.html';
    } catch (_) { notice.textContent = 'Сервер недоступен. Запустите backend/app.py'; }
  });
})();
