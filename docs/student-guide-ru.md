# Green Horizon. Руководство к защите

## Как читать проект

1. Запустите приложение по [README](../README.md), сыграйте два раунда и посмотрите, как меняются показатели после действия и после завершения хода.
2. Откройте инструменты разработчика браузера, перейдите на вкладку **Network** и выберите запрос `/api/game/action`. Сравните тело запроса и ответа.
3. Проследите запрос через [`app.py`](../app.py), правила в [`game.py`](../game.py) и запись в [`storage.py`](../storage.py).
4. Найдите код, который отправляет запрос и показывает ответ в каталоге [`static/js/`](../static/js/). Объясните, когда состояние в браузере обновляется.
5. Разберите [правила игры](game-design.md) и прогоните [тесты](testing.md). Внесите одно собственное осмысленное изменение в отдельной ветке.

## Термины и полный путь действия

- **Flask** — библиотека Python для обработки HTTP-запросов. Декоратор маршрута связывает комбинацию метода и пути с функцией Python. **Endpoint** — адресуемая операция API, например `POST /api/game/action`.
- **GET** считывает данные. В этой игре `GET /api/game` получает состояние текущей партии или `null`. **POST** передаёт запрос на изменение состояния. Например, `POST /api/game/end-turn` запускает расчёт состояния города.
- **JSON** передаёт данные как текст: объекты с именованными полями, массивы, числа, строки, логические значения и `null`. JavaScript делает запрос через `fetch`, затем читает тело ответа через `response.json()`.
- **Promise** представляет будущий результат. `async` позволяет функции вернуть Promise, `await` ждёт результат в этой функции. Кнопки блокируются на время запроса, чтобы пользователь видел, что сервер обрабатывает запрос.
- **DOM** — представление HTML в виде дерева объектов. Код находит нужный элемент и меняет текст или создаёт новые элементы. Так интерфейс показывает новые значения без полной перезагрузки страницы.

Когда игрок выбирает солнечную электростанцию, клиент отправляет `solar` и текущий номер ревизии. Flask находит игру по cookie, проверяет состояние запроса и передаёт событие симуляции. Сервер проверяет бюджет и лимит действий, применяет эффекты к показателям, увеличивает ревизию и обновляет файл сохранения. Клиент отображает значения из ответа. Отправка придуманной суммы или очков с клиента не влияет на состояние, потому что эти значения вычисляются на сервере.

Cookie хранит непрозрачный идентификатор. Воспроизведите изоляцию, открыв обычное окно и отдельный приватный контекст. Состояние хранится в серверном JSON. Если перезагрузить страницу с той же cookie, клиент снова вызовет `GET /api/game`. Ревизия позволяет серверу заметить попытку применить второе изменение к старому состоянию, например из другой вкладки. На бесплатном Render сохранения могут исчезать при повторной публикации или замене экземпляра.

У партии 12 ходов и два решения на ход. Завершение хода запускает расчёт городского бюджета и метрик и иногда добавляет случайное событие. После двенадцатого хода сервер проверяет цели для экологии, счастья, энергии, загрязнения и бюджета, вычисляет очки и закрывает партию. Полное уравнение и примеры есть в [правилах игры](game-design.md).

## Запуск, изменения и отладка

В Windows запустите `.\.venv\Scripts\python.exe app.py` из каталога проекта по инструкции README. Gunicorn запускает приложение на Linux Render. GitHub хранит файлы и версии, а GitHub Pages публикует статические страницы и не запускает этот Flask-процесс.

Чтобы изменить стоимость действия, изучите каталог в `game.py`, замените стоимость, запустите тесты и перепройдите сценарий с ограниченным бюджетом. Чтобы добавить действие, выберите уникальный идентификатор, задайте расход, изменения показателей и связь с SDG, затем проверьте отображение и доступность в интерфейсе. Чтобы добавить событие, опишите его влияние в серверном каталоге событий и проверьте воспроизводимый результат с фиксированной случайностью. Актуальный формат конкретных записей смотрите в коде.

При ошибке запуска проверьте рабочую директорию, путь Python и зависимости. Если кнопка отвечает ошибкой, сравните HTTP-статус и тело ответа на вкладке Network и найдите соответствующий маршрут. Если проблема возникает после обновления страницы, сравните cookie, ответ `GET /api/game` и каталог сохранений. Для регрессионной проверки запускайте автоматические и браузерные тесты из [инструкции тестирования](testing.md).

Git — локальная система истории изменений. GitHub хранит общий репозиторий. Ветка позволяет разрабатывать изменение независимо. Pull request — предложение включить ветку в основную с описанием и проверкой. Создайте свою ветку, покажите `git diff`, сохраните тематический коммит, опубликуйте ветку и получите настоящую обратную связь. [Командный процесс](team-contributions.md)

## Возможные вопросы преподавателя

| # | Question | Answer in English | Пояснение |
| --- | --- | --- | --- |
| 1 | What is the objective? | Meet the city's targets by the end of twelve turns. | Назовите экологию, счастье, энергию и предел загрязнения. |
| 2 | How many decisions can you make each turn? | The game allows up to two decisions before ending a turn. | Покажите счётчик решений. |
| 3 | Can players end a turn without taking an action? | Yes. The city still runs its end-of-turn simulation. | Стратегия без действий проверяет последствия пассивной игры. |
| 4 | How does the game represent SDG 11? | Parks, transport, and community programmes change city quality and resident happiness. | Приведите минимум один ход и видимый эффект. |
| 5 | What does SDG 7 change? | Solar projects and energy efficiency improve the city's energy position. | Сравните источники энергии и спрос. |
| 6 | How do SDGs 12 and 13 appear? | Recycling reduces environmental pressure and clean decisions influence pollution and resilience. | Объясните связь практического решения с метриками. |
| 7 | What is the industry trade-off? | Industry improves the budget at the cost of environmental and energy pressure. | Это выбор бюджета с долгосрочными последствиями. |
| 8 | What is Flask responsible for? | Flask routes requests, validates inputs, calls the game logic, and formats responses. | Откройте `app.py`. |
| 9 | What is a route? | It maps a method and URL path to a handler. | Пример — `GET /api/game`. |
| 10 | Why are GET and POST separate? | GET reads a resource. POST requests a state change. | Сравните чтение игры и действие, которое меняет сохранение. |
| 11 | What is JSON? | It is a text representation for structured values exchanged by browser and server. | Покажите объект с вложенными полями в Network. |
| 12 | Why use Fetch? | Fetch lets the browser request data and update the interface without navigating away. | Найдите вызов в JavaScript. |
| 13 | What does `await` do? | It pauses the current async function until a promise settles. | Сеть продолжается асинхронно. |
| 14 | What is the DOM? | It is the browser's object tree for the page. | Число бюджета изменяется в элементе DOM. |
| 15 | Where are authoritative resources stored? | The server stores and updates the game's resources in its save. | Браузер показывает результат вычислений. |
| 16 | How do we avoid client-supplied scores? | The move API takes a known action and a revision. The simulation computes the result and score. | Покажите допустимые поля запроса. |
| 17 | Why is there an action allowlist? | It limits requests to the seven game decisions the server can apply. | Для нового действия нужен серверный идентификатор. |
| 18 | How are players separated? | Each browser session receives its own random cookie identifier and corresponding save. | Покажите независимые профили браузера. |
| 19 | What does HttpOnly do? | It prevents page JavaScript from reading the session cookie directly. | Браузер всё равно передаёт cookie при запросе. |
| 20 | Why use one Gunicorn worker? | The JSON store uses an in-process lock, so all save updates share one synchronization point. | Несколько процессов потребуют общей координации. |
| 21 | What is an atomic save? | The store prepares a complete replacement and switches it into place as a unit. | Такой подход не оставляет частично записанный JSON при обычном сбое между шагами. |
| 22 | Why return a revision? | It identifies the version on which a decision was based and detects stale writes. | Попробуйте открыть две вкладки одной игры. |
| 23 | How does reload work? | The browser sends the same cookie and fetches the latest saved city. | Покажите ход и бюджет до и после обновления. |
| 24 | What does HTTP 409 mean here? | The request conflicts with the current game state, for example after a newer action changed the revision. | Прочитайте сообщение сервера и повторите действие только на актуальном состоянии. |
| 25 | What does `/api/health` check? | It checks that the Flask server is reachable and responding. | Это отдельный маршрут для Render и диагностики. |
| 26 | How is randomness tested? | The simulation accepts controlled randomness for repeatable test cases. | Сравните повторяемый тест с обычной партией. |
| 27 | How do you know the game is winnable? | A tested sequence reaches the thresholds by turn twelve. | Сошлитесь на воспроизводимый маршрут в правилах игры. |
| 28 | How do you know the game can end in failure? | A tested sequence misses the final city targets and produces Game Over. | Покажите причины на экране результата. |
| 29 | Where is the score calculated? | The game engine calculates the score from the final city metrics and budget. | Откройте формулу и объясните вклад каждого показателя. |
| 30 | How would you change a project cost? | Edit the server's action definition, then run budget tests and replay a full path. | Сделайте маленький коммит с проверкой. |
| 31 | How would you add an event? | Define its impact in the event catalogue, then test it with controlled randomness. | Покажите новое событие и запись журнала. |
| 32 | Why can Render lose a game? | The free web service does not provide permanent storage for the application's files. | После redeploy может понадобиться новая партия. |
| 33 | Why is GitHub Pages insufficient? | It serves static files, while the game also needs a running Python process. | Render запускает Flask через Gunicorn. |
| 34 | What does a pull request show? | It shows the code comparison, rationale, test evidence, and review for a proposed change. | Покажите реальный PR после командного ревью. |
| 35 | How can you demonstrate your contribution? | Show a change you made, explain the decision behind it, and demonstrate how you verified it. | Используйте реальные материалы: коммит, отзыв на pull request, результат теста или решение команды. |

## Практические задания для четырёх участников

Распределение ниже — упражнение. Согласуйте реальные зоны ответственности с командой и фиксируйте только выполненную работу.

1. **Правила игры.** Измените один параметр, специально проверив на тесте пограничное значение бюджета. Объясните влияние на стратегию.
2. **Интерфейс.** Проверьте переходы клавиатурой, найдите конкретную проблему на мобильной ширине, исправьте её и покажите сравнение.
3. **Связь клиента и сервера.** Воспроизведите конфликт ревизии в двух вкладках, объясните полученный JSON и улучшите один сценарий обратной связи.
4. **Тестирование и deployment.** Выполните локальные и браузерные проверки, задокументируйте найденный дефект, добавьте тест или исправление и помогите команде проверить опубликованный URL.

Затем поменяйтесь ролями для ревью. Каждый должен уметь объяснить весь путь от нажатия кнопки до сохранения и обновления интерфейса.
