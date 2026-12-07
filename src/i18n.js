import { createInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'

const options = {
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
            username: 'Ваш ник',
            submit: 'Войти',
            invalidCredentials: 'Неверные имя пользователя или пароль',
            error: 'Не удалось выполнить вход. Попробуйте позже',
            noAccount: 'Нет аккаунта?',
            signupLink: 'Зарегистрироваться',
          },
          signup: {
            title: 'Регистрация',
            submit: 'Зарегистрироваться',
            confirmPassword: 'Подтвердите пароль',
            confirmRequired: 'Подтвердите пароль',
            passwordsMismatch: 'Пароли должны совпадать',
            usernameLength: 'Имя пользователя должно содержать от 3 до 20 символов',
            passwordLength: 'Пароль должен содержать не менее 6 символов',
            passwordPlaceholder: 'Не менее 6 символов',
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
          loadError: 'Ошибка соединения',
          manageChannel: 'Управление каналом',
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
          renameTitle: 'Переименовать',
          deleteTitle: 'Удалить канал',
          name: 'Имя канала',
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
          offline: 'Ошибка соединения',
          online: 'Подключение к сети восстановлено.',
          loadError: 'Ошибка соединения',
          channelCreated: 'Канал создан',
          channelRenamed: 'Канал переименован',
          channelDeleted: 'Канал удалён',
        },
        errors: {
          unexpected: 'Произошла непредвиденная ошибка.',
          reload: 'Перезагрузить страницу',
        },
      },
    },
  },
}

export const createI18n = () => {
  const i18n = createInstance()
  i18n.use(initReactI18next).init(structuredClone(options))
  return i18n
}
