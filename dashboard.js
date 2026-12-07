(async () => {
    const $ = selector => document.querySelector(selector);

    try {
        const response = await fetch('/api/dashboard', {
            credentials: 'same-origin'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Не удалось загрузить данные');
        }

        // Имя пользователя
        if ($('.user-name')) {
            $('.user-name').textContent = 'Привет, ' + data.name;
        }

        if ($('#welcomeName')) {
            $('#welcomeName').textContent = data.name;
        }

        // Статистика на главной странице
        if ($('#dashWorkouts')) {
            $('#dashWorkouts').textContent = data.workouts_today ?? 0;
        }

        if ($('#dashCalories')) {
            $('#dashCalories').textContent = Math.round(
                data.meals?.kcal ?? 0
            );
        }

        if ($('#dashProtein')) {
            $('#dashProtein').textContent =
                (Number(data.meals?.protein) || 0).toFixed(1) + ' г';
        }

        // Последние тренировки
        const body = $('#recentWorkouts');

        if (body) {
            body.replaceChildren();

            const workouts = data.recent_workouts || [];

            if (workouts.length === 0) {
                const row = document.createElement('tr');
                const cell = document.createElement('td');

                cell.colSpan = 3;
                cell.textContent = 'Тренировок пока нет';

                row.appendChild(cell);
                body.appendChild(row);
            } else {
                const statusLabels = {
                    'запланирована': 'Запланирована',
                    'выполнена': 'Выполнена',
                    'пропущена': 'Пропущена',
                    'отменена': 'Отменена'
                };

                workouts.forEach(workout => {
                    const row = document.createElement('tr');

                    const values = [
                        workout.scheduled_time || '—',
                        workout.actual_time || '—',
                        statusLabels[workout.status] || workout.status || '—'
                    ];

                    values.forEach(value => {
                        const cell = document.createElement('td');
                        cell.textContent = value;
                        row.appendChild(cell);
                    });

                    body.appendChild(row);
                });
            }
        }

    } catch (error) {
        console.error('Ошибка загрузки главной страницы:', error);

        if ($('.user-name')) {
            $('.user-name').textContent = 'Гость';
        }
    }
})();