# Green Horizon. Руководство для выступающего

Презентация рассчитана на **10 минут**, из них две с половиной минуты занимает показ игры. Английский текст вместе с точными переходами находится в [сценарии](presentation-script.md). [Памятку](speaker-notes.md) можно распечатать, а для демонстрации есть [отдельный план](live-demo.md).

## Что объяснить на каждом слайде

| Слайд | Время | Главная мысль | Что делать на экране |
| --- | ---: | --- | --- |
| 01 · Green Horizon | 0:25 | Это учебная браузерная игра об управлении городом. | Нажмите **Start Presentation**, дождитесь появления названия и представьтесь как Bogdan Verkhovod. |
| 02 · The Challenge | 0:30 | Доход, энергия, загрязнение и качество жизни требуют разных решений. Промышленность даёт 2 000 кредитов и сразу повышает загрязнение на 12 пунктов. | Подвиньте ползунок между двумя игровыми примерами. |
| 03 · The Game Concept | 0:30 | Игрок ведёт город 12 ходов. Цели проверяются вместе в конце срока, а карта реагирует на принятые проекты. | Укажите на карту и цели. |
| 04 · Sustainable Development | 0:25 | SDG 11 проявляется в парках, транспорте и общественных проектах. Солнечная энергия, переработка и энергоэффективность связывают игру с целями 7, 12 и 13. | Начните с цели 11, затем приведите по одному примеру для остальных. |
| 05 · The Gameplay Loop | 0:30 | Игрок проверяет город, утверждает до двух проектов и завершает ход. Сервер применяет доходы, расходы и возможное событие. | Нажмите по очереди **Observe**, **Decide**, **Act**, **Evaluate**, **Continue**. |
| 06 · Every Action Has Consequences | 0:30 | Первый солнечный проект стоит 2 350 кредитов. Энергия растёт на 18, среда на 3, загрязнение падает на 6. | Нажмите **Build Solar Power Plant**, дождитесь обновления показателей. |
| 07 · User Experience | 0:35 | Интерфейс показывает цели, последствия проектов, карту, журнал, итог партии и мобильную компоновку. | Переключите изображения галереи и покажите один итог. |
| 08 · Technology Stack | 0:25 | HTML и CSS отвечают за страницу. JavaScript взаимодействует с API. Python и Flask выполняют серверную часть. GitHub хранит код, Render запускает приложение. | Пройдите по группам технологий. |
| 09 · System Architecture | 0:45 | Браузер посылает решение. Flask узнаёт сессию, применяет правила и сохраняет состояние. Ответ возвращает обновлённые данные. | Выберите узел и нажмите **Replay Animation**, затем проследите обратный путь ответа. |
| 10 · From Click to Response | 0:55 | Запрос содержит `action` и `revision`. Сервер выдаёт авторитетное состояние и увеличивает ревизию после успешного изменения. | Покажите фрагменты JavaScript и Python. Нажмите **↓** для ответа. |
| 11 · Data and Game State | 0:35 | Cookie хранит идентификатор сохранения. Само состояние лежит в JSON-файле на сервере. | Переключите **Before** и **After**. Объясните, когда временное хранилище Render может очиститься. |
| 12 · Design Decisions | 0:30 | Лимит проектов создаёт выбор, сервер проверяет ход, сохранение можно восстановить после обновления. | Нажмите **↓**, чтобы показать пример с солнечной станцией и парком. |
| 13 · Testing and Reliability | 0:35 | 49 тестов Python прошли. Отдельно проверены настольный сценарий и мобильная компоновка в Edge через Playwright. | Объясните разбивку тестов и нажмите **↓**, чтобы раскрыть браузерные проверки. |
| 14 · Experience Green Horizon | 2:30 | Один настоящий ход показывает изменения интерфейса и восстановление сохранения. | Начните игру, постройте солнечную станцию и парк, завершите ход, откройте тренды и обновите вкладку. |
| 15 · The Future Is in Our Hands | 0:20 | У слушателей остаются ссылки на приложение и исходный код. | Укажите на QR-коды, предложите задать вопросы и оставьте слайд открытым. |

Чтобы перейти на следующий слайд, используйте **→**. Содержимое раскрывается клавишей **↓** на слайдах 10, 12 и 13. В режиме докладчика видно время, рекомендуемый остаток и подсказки. В проверенной демонстрации игра открывается в новой вкладке.

## Произношение технических терминов

| Термин | Как произнести | Что означает |
| --- | --- | --- |
| Sustainable development | сэ-стэй́-нэ-бэл ди-вэ́-лэп-мэнт | Устойчивое развитие. |
| Environment | ин-ва́й-рэн-мэнт | Показатель состояния окружающей среды. |
| Pollution | пэ-лу́-шэн | Загрязнение. Чем меньше показатель, тем ближе город к цели. |
| Budget | ба́-джит | Бюджет. В интерфейсе показан со знаком доллара, в правилах используется условная игровая единица. |
| SDG | эс-ди-джи́ | Sustainable Development Goal. |
| Vanilla JavaScript | вэ-ни́-лэ джа́-вэ-скрипт | Обычный JavaScript браузера без фреймворка. |
| Flask | флэск | Библиотека Python для веб-приложения и HTTP-маршрутов. |
| HTTP API | эйч-ти-ти-пи́ эй-пи-а́й | Веб-интерфейс, который принимает запросы и возвращает ответы. |
| JSON | джэ́й-сон | Текстовый формат структурированных данных. |
| Revision | ри-ви́-жэн | Версия сохранения, которую браузер посылает при изменении игры. |
| Cookie | ку́-ки | В этой игре обозначает связь браузера с конкретным сохранением. |
| Gunicorn | га́-ни-корн | Сервер, запускающий Flask-приложение на Render. |
| Playwright | пле́й-райт | Инструмент автоматизации браузера. |
| Ephemeral storage | и-фэ́-мэ-рэл сто́-ридж | Временное хранилище. Сохранение зависит от жизненного цикла экземпляра сервера. |

## Вопросы, которые могут задать

1. **What is the main goal?** Meet all four sustainability targets and keep a nonnegative budget by the end of turn twelve.
2. **Why would a player develop industry?** It provides immediate income and raises future income, while increasing pollution and reducing available energy.
3. **Which goal from the UN framework does the game focus on?** SDG 11, Sustainable Cities and Communities. Parks, public transport and community programs support the city's livability.
4. **What does End Turn actually do?** The city report applies income, upkeep and indicator changes. Eligible turns may have an event. The server records the result and evaluates whether the game continues.
5. **How does the frontend update numbers without refreshing?** JavaScript awaits the JSON response and replaces the relevant text and graphics on the page.
6. **Can the client set its own budget?** The action endpoint accepts a project identifier and the save revision. Python gets the budget change from the server's own project rules.
7. **What happens when two requests use the same revision?** The first successful update increments the revision. The second sees a stale version, receives HTTP 409 and must read the updated state.
8. **Does the cookie contain the game?** It contains the save identifier. The server keeps the state in its own JSON file.
9. **How does a refresh recover the game?** The browser sends the same cookie and the frontend reads `GET /api/game`. The current save is returned if it is still available.
10. **Why can the free deployment lose saves?** Render uses an ephemeral filesystem on this plan. A restart or deployment can clear the server's JSON files.
11. **What makes the file write reliable?** The application writes and flushes a temporary file before replacing the save. A process lock keeps concurrent updates from overwriting one another, and production uses one Gunicorn worker.
12. **What did the tests verify?** The 49 Python tests cover rules, API behavior and storage. The separate desktop and mobile browser scenarios check the interface and game flow.
13. **How can the project be extended?** A new game action would need a server rule, matching interface controls and tests for its cost and effects.
14. **How does the game score a city?** It adds the three positive indicators and the inverse of pollution. It adds capped reserve-budget points and gives a 100-point victory bonus.
15. **Can the event be predicted in a live game?** The normal game uses random choices. Automated tests can supply a controlled sequence to exercise particular events.

## Репетиция

1. На компьютере для показа проверьте клавиши, полноэкранный режим и открытие игры. Оставьте отдельную вкладку для демонстрации.
2. Проговорите сложные термины и замерьте 10 минут по [заметкам выступающего](speaker-notes.md). На слайдах 9 и 10 указывайте на один объект во время каждой фразы.
3. Подготовьте локальный сервер, если Render долго отвечает, и потренируйте переход на записанные кадры. [Инструкция демонстрации](live-demo.md)
4. Проверьте инструкции в Oma и прорепетируйте переход от слайдов к живой демонстрации.

Для технической защиты удобно проследить один щелчок по кнопке солнечной станции от JavaScript до JSON-сохранения. [Архитектура](../../docs/architecture.md) · [HTTP API](../../docs/api.md) · [Русское руководство по игре](../../docs/student-guide-ru.md)
