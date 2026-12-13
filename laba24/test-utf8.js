fetch('http://localhost:3000/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
        name: 'Судник Александр', // Тут русские буквы
        email: 'sasha_utf8@test.com', // Новый email!
        group_name: '477', 
        age: 20 
    })
})
.then(res => res.json())
.then(data => console.log('Успех! Сервер вернул:', data))
.catch(err => console.error('Ошибка:', err));