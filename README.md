# English Daily

<img src="./english-daily-icon.png" alt="Иконка English Daily" width="160">

Приложение для изучения английского. Уроки, озвучивание, карточки и интервальные повторения.

## Скачать

- [APK для Android](https://github.com/DenisZhutaev/english-daily/releases/download/v0.1.0-preview/English-Daily-personal-dictionary-debug.apk)
- [Полный архив исходников](https://github.com/DenisZhutaev/english-daily/releases/download/v0.1.0-preview/English-Daily-public-source.zip)
- [Страница релиза](https://github.com/DenisZhutaev/english-daily/releases/tag/v0.1.0-preview)

## Свой словарь

Откройте «Словарь» и нажмите «Добавить свой словарь». Переводы можно вводить вручную или импортировать из CSV в UTF-8. Используйте собственные переводы или материалы, на использование которых у вас есть разрешение.

```csv
word,translation
good morning,доброе утро
book,"книга, записывать"
```

Карточки и прогресс хранятся на устройстве. В сборку входит учебная подборка. Импортированной частотной базы и автоматического переводчика в этой версии нет.

## Сборка

```sh
npm ci
npm test
npm run build
npm run android:apk
```

Для сборки APK нужны Android SDK и JDK. Установочный файл появится в `android/app/build/outputs/apk/debug/`.
