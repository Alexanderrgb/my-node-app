fetch('http://localhost:3000/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
        name: 'Судник Александр', 
        email: 'sasha_correct@test.com', 
        group_name: '477', 
        age: 20 
    })
})
.then(res => res.json())
.then(data => console.log('Успех:', data))
.catch(err => console.error('Ошибка:', err));