(() => {
  const $ = (selector) => document.querySelector(selector);
  const modal = $('#workoutModal');
  const form = $('#workoutForm');
  const pageNotice = $('#pageNotice');
  const formNotice = $('#formNotice');
  const dateInput = $('#workoutDate');
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  dateInput.value = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  $('#todayDate').textContent = `📅 ${now.toLocaleDateString('ru-RU')}`;

  function notice(node, message, isError = true) {
    node.textContent = message;
    node.hidden = !message;
    node.classList.toggle('alert-error', isError);
    node.classList.toggle('alert-success', !isError);
  }
  async function api(url, options = {}) {
    const response = await fetch(url, { credentials: 'same-origin', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Ошибка сервера (${response.status})`);
    return data;
  }
  function dateText(value) {
    if (!value) return '—';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? value : d.toLocaleString('ru-RU');
  }
  async function loadWorkouts() {
    const tbody = $('#workoutsBody');
    try {
      const data = await api('/api/workouts');
      tbody.replaceChildren();
      if (!data.items.length) {
        const tr = document.createElement('tr'); const td = document.createElement('td');
        td.colSpan = 4; td.textContent = 'Пока нет тренировок. Нажмите «Добавить тренировку».'; tr.append(td); tbody.append(tr);
      }
      const labels = {
    'запланирована': 'Запланирована',
    'выполнена': 'Выполнена',
    'пропущена': 'Пропущена',
    'отменена': 'Отменена'
};
      data.items.forEach((item) => {
        const tr = document.createElement('tr');
        [dateText(item.scheduled_time || item.actual_time), labels[item.status] || item.status, item.sets_count, item.details || '—'].forEach((value) => {
          const td = document.createElement('td'); td.textContent = value; tr.append(td);
        });
        tbody.append(tr);
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="4">Не удалось загрузить тренировки</td></tr>';
      notice(pageNotice, error.message + (error.message.includes('авторизац') ? '. Сначала войдите в аккаунт.' : ''));
      if (error.message.includes('авторизац')) $('#loginLink').hidden = false;
    }
  }
  async function loadStats() {
    try {
      const stats = await api('/api/progress');
      $('#statWorkouts').textContent = stats.workouts;
      $('#statSets').textContent = stats.sets;
      $('#statVolume').textContent = Number(stats.volume).toLocaleString('ru-RU');
    } catch (_) {
      $('#statWorkouts').textContent = '—'; $('#statSets').textContent = '—'; $('#statVolume').textContent = '—';
    }
  }
  async function loadExercises() {
    const data = await api('/api/exercises');
    const select = $('#exerciseSelect'); select.replaceChildren();
    data.items.forEach((exercise) => {
      const option = document.createElement('option'); option.value = exercise.id;
      option.textContent = `${exercise.name} — ${exercise.muscle_group}`; select.append(option);
    });
    if (!data.items.length) throw new Error('В справочнике пока нет упражнений.');
  }
  $('#openWorkoutForm').addEventListener('click', async () => {
    notice(formNotice, '');
    try {
      await loadExercises();
      modal.hidden = false;
      document.body.classList.add('modal-open');
    } catch (error) { notice(pageNotice, error.message); }
  });
  function closeModal() { modal.hidden = true; document.body.classList.remove('modal-open'); }
  $('#closeWorkoutForm').addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('#saveWorkoutButton'); button.disabled = true;
    notice(formNotice, '');
    try {
      const scheduled = dateInput.value ? new Date(dateInput.value).toISOString() : null;
      await api('/api/workouts', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({
          scheduled_time: scheduled,
          status: $('#workoutStatus').value,
          sets: Array.from({length: Math.min(30, Math.max(1, Number($('#setCountInput').value)))}, (_, i) => ({ exercise_id: Number($('#exerciseSelect').value), reps: Number($('#repsInput').value), weight: Number($('#weightInput').value), order_num: i + 1 }))
        })
      });
      closeModal(); form.reset();
      notice(pageNotice, 'Тренировка успешно сохранена.', false);
      await Promise.all([loadWorkouts(), loadStats()]);
    } catch (error) { notice(formNotice, error.message); }
    finally { button.disabled = false; }
  });

  $('#logoutButton').addEventListener('click', async () => {
    try { await api('/api/logout', {method:'POST'}); location.reload(); }
    catch (error) { notice(pageNotice, error.message); }
  });
  api('/api/session').then((data) => {
    $('#loginLink').hidden = true; $('#logoutButton').hidden = false; const name=document.querySelector('.user-name'); if(name) name.textContent='👋 '+data.user.name;
  }).catch(() => { $('#loginLink').hidden = false; });
  loadWorkouts(); loadStats();
})();
