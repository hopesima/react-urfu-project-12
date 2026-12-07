import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'

i18next.use(initReactI18next).init({
  lng: 'ru',
  fallbackLng: 'ru',
  supportedLngs: ['ru'],
  initAsync: false,
  interpolation: { escapeValue: false },
  resources: {
    ru: {
      translation: {
        common: {
          brand: 'Hexlet Chat',
          cancel: 'Отмена',
          delete: 'Удалить',
          save: 'Сохранить',
          retry: 'Повторить',
        },
        auth: {
          username: 'Имя пользователя',
          password: 'Пароль',
          usernameRequired: 'Введите имя пользователя',
          passwordRequired: 'Введите пароль',
          missingToken: 'В ответе сервера отсутствует токен',
          logout: 'Выйти',
          login: {
            title: 'Вход',
            submit: 'Войти',
            invalidCredentials: 'Неверные имя пользователя или пароль',
            error: 'Не удалось выполнить вход. Попробуйте позже',
            noAccount: 'Нет аккаунта?',
            signupLink: 'Зарегистрироваться',
          },
          signup: {
            title: 'Регистрация',
            submit: 'Зарегистрироваться',
            confirmPassword: 'Подтверждение пароля',
            confirmRequired: 'Подтвердите пароль',
            passwordsMismatch: 'Пароли не совпадают',
            usernameLength: 'Имя пользователя должно содержать от 3 до 20 символов',
            passwordLength: 'Пароль должен содержать не менее 6 символов',
            usernameTaken: 'Пользователь с таким именем уже существует',
            error: 'Не удалось зарегистрироваться. Попробуйте позже',
            hasAccount: 'Уже есть аккаунт?',
            loginLink: 'Войти',
          },
        },
        chat: {
          title: 'Чат',
          channels: 'Каналы',
          messages: 'Сообщения',
          connectionLost: 'Соединение с чатом прервано. Новые сообщения появятся после восстановления связи.',
          loadError: 'Не удалось загрузить чат.',
          manageChannel: 'Управление каналом {{name}}',
          manageChannelTitle: 'Управление каналом',
          noMessages: 'Пока нет сообщений',
          sendError: 'Не удалось отправить сообщение',
          newMessage: 'Новое сообщение',
          messagePlaceholder: 'Введите сообщение',
          send: 'Отправить',
          you: 'Вы',
        },
        channels: {
          addTitle: 'Добавить канал',
          renameTitle: 'Переименовать канал',
          deleteTitle: 'Удалить канал',
          name: 'Название канала',
          namePlaceholder: 'От 3 до 20 символов',
          nameLength: 'Название должно содержать от 3 до 20 символов',
          nameTaken: 'Канал с таким названием уже существует',
          saveError: 'Не удалось сохранить канал. Попробуйте ещё раз.',
          deleteError: 'Не удалось удалить канал. Попробуйте ещё раз.',
          add: 'Добавить',
          deleteConfirmation: 'Удалить канал «{{name}}» и все его сообщения?',
        },
        notFound: {
          title: '404',
          message: 'Страница не найдена',
          home: 'На главную',
        },
        notifications: {
          offline: 'Нет подключения к сети. Проверьте соединение.',
          online: 'Подключение к сети восстановлено.',
          loadError: 'Не удалось загрузить данные чата. Попробуйте ещё раз.',
          channelCreated: 'Канал создан.',
          channelRenamed: 'Канал переименован.',
          channelDeleted: 'Канал удалён.',
        },
        errors: {
          unexpected: 'Произошла непредвиденная ошибка.',
          reload: 'Перезагрузить страницу',
        },
      },
    },
  },
})

export default i18next
