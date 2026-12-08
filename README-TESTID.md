# 2048 mängu UI testimine

Скопируй содержимое ZIP в **корень своего форка** рядом с `index.html`.
Исходники игры из [оригинального репозитория](https://github.com/akshiit02/2048-Game) менять не нужно.

## В Codespaces

1. На GitHub нажми **Fork → Create fork**, затем в своём форке **Code → Codespaces → Create codespace on main**.
2. Добавь файлы из ZIP в проект. Открой **Terminal → New Terminal**.
3. В терминале:

```bash
npm install
npx playwright install --with-deps chromium
npm test
node repro.cjs
npx playwright show-report
```

- `npm test` запускает 4 обязательных теста. HTML-отчёт создаётся в `playwright-report/`.
- `node repro.cjs` после запуска тестов сохраняет реальные скриншоты в `evidence/`: `game.png`, `report.png`, `bug-before.png` и `bug-after.png`. Этот скрипт дополнительно проверяет четыре направления и перезагрузку страницы.
- `node verify-logic.cjs` проверяет логику оригинального `script.js` без браузера. Это отдельная проверка, она не заменяет Playwright.

## Перед сдачей

- Вставь в Word ссылку на **свой** форк и скриншоты игры, Codespaces, установки, результата в терминале и HTML-отчёта. Вставь скриншоты до/после для BUG-001. Обнови в документе фактический результат своего запуска.
- В Word есть ответы на вопросы и описание BUG-001. Восьмой ответ самоанализа указан как пример, его лучше поправить по своему опыту.
- В GitHub закоммить код, `package.json`, созданный `package-lock.json`, конфиг и тесты. Сообщение: `Added Playwright UI tests for 2048 game`. Нажми **Sync Changes** или **Push**.
- Загрузи файл «2048 mängu UI testimine.docx» в OneDrive.
