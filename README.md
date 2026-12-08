# Чат (Slack)

[![hexlet-check](https://github.com/hopesima/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/hopesima/react-urfu-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685

Задеплоенное приложение: [Hexlet Chat](https://react-urfu-project-12-0jdi.onrender.com/)


## Стек

- JavaScript

## Установка

Требуется Node.js 22.22 или новее в пределах версии 22.

```bash
git clone https://github.com/hopesima/react-urfu-project-12.git
cd react-urfu-project-12
make install
```

## Использование

Для разработки запустите сервер и Vite в отдельных терминалах:

```bash
make build
make start
```

```bash
npm run dev
```

Приложение доступно на http://localhost:5173, API работает на порту 5001.

Для развёртывания на Render в корне есть `render.yaml` с бесплатным веб-сервисом.

## Мониторинг ошибок

Создайте проект React в Sentry или Bugsink и задайте его DSN через переменную `VITE_SENTRY_DSN` до запуска `npm run build`. Для локальной разработки можно записать её в `.env.local`. Для существующего сервиса Render добавьте переменную в разделе Environment и запустите новую сборку: Vite включает значение в готовый клиентский код. Если DSN не задан, отправка ошибок отключена.

После деплоя откройте приложение и выполните в консоли браузера `throw new Error('Sentry smoke test')`. Убедитесь, что событие появилось в проекте коллектора.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
