# Лабораторная работа № 24: REST API для работы с пользователями (MongoDB + Koa.js)

Группа: **ББМО-01-23**

## Реализованная функциональность (Задания 1–5)

1. **Задание 1 (Базовый уровень)**:
   - Подключение к MongoDB (`bbmo_01_23`, коллекция `users`) через `src/db.js` и `dbMiddleware`.
   - CRUD-эндпоинты: `GET /api/users`, `GET /api/users/:id`, `POST /api/users`, `PUT /api/users/:id`, `DELETE /api/users/:id`.
   - Централизованная обработка ошибок (`400`, `404`, `409`, `500`) и заголовок `X-Group: BBMO-01-23`.

2. **Задание 2 (Средний уровень — MVC)**:
   - Слой моделей: `src/models/user.js` (`User.findAll`, `findById`, `findByEmail`, `create`, `update`, `delete`, `search`, `getStats`).
   - Слой сервисов: `src/services/userService.js`, `src/services/authService.js`.
   - Слой контроллеров: `src/controllers/userController.js`, `src/controllers/authController.js`.
   - Middleware: `dbMiddleware`, `errorMiddleware`, `loggerMiddleware`, `validationMiddleware`.

3. **Задание 3 (Продвинутый уровень)**:
   - Пагинация (`?page=1&limit=10`), фильтрация (`?group_name=...&course=...&age_min=...&age_max=...`), сортировка (`?sort=name`, `-name`, `age`, `-created_at`).
   - Поиск с текстовым индексом (`GET /api/users/search?q=...`).
   - Агрегация статистики (`GET /api/users/stats`).
   - Экспорт в CSV/JSON (`GET /api/users/export`).

4. **Задание 4 (Сложный уровень — Безопасность и JWT)**:
   - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`.
   - Access token (15m) + Refresh token (7d), подпись HS256.
   - Хэширование паролей (`bcryptjs`, 10 раундов).
   - Роли (`user`, `admin`, `moderator`), `requireRole('admin')`, `GET /api/admin/users`.
   - `koa-helmet`, `@koa/cors`, `koa-ratelimit` (100 req/min).

5. **Задание 5 (Экспертный уровень)**:
   - Swagger UI: `/api-docs`
   - Мониторинг: `/health`, `/ready`, `/metrics` (Prometheus)
   - WebSocket-уведомления (`src/utils/ws.js`)
   - Docker (`docker/Dockerfile`, `docker/docker-compose.yml`)
   - CI/CD (`.github/workflows/ci.yml`)
   - Тесты: `tests/unit/`, `tests/integration/`, `tests/e2e/` (15/15 passed)

## Скриншоты

### Swagger UI (`/api-docs`)
![Swagger UI](screenshots/swagger-ui.png)

### Healthcheck (`/health`)
![Healthcheck](screenshots/health.png)

### Prometheus Metrics (`/metrics`)
![Prometheus Metrics](screenshots/metrics.png)
