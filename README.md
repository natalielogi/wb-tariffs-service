# WB Tariffs Service (boxes)

Сервис, который каждый час получает тарифы WB для **коробов** и:
1) накапливает их в PostgreSQL с **срезом на каждый день** (данные в течение дня **апдейтятся**, а не дублируются);
2) обновляет вкладку **stocks_coefs** в одном или нескольких Google Sheets (по ID файла), сортируя строки **по возрастанию коэффициента**.

## Что именно сохраняем
Используем метод **GET `/api/v1/tariffs/box?date=YYYY-MM-DD`** (WB Common API).
Храним по каждому складу на дату: `boxDeliveryCoefExpr`, `boxDeliveryBase/Liter`, аналогичные поля для marketplace и storage, `warehouseName`, `geoName`, а также `dtNextBox`, `dtTillMax`.
Уникальность строки — `(for_date, warehouse_name)`. Внутри суток при каждом получении делаем *upsert* строк (обновляем), а не вставляем новые.

Документация WB по тарифам и структуре ответа: см. **Pricing Plans → Box tariffs** (ссылка в обсуждении задания).

## Быстрый старт (Docker)
> **Важно:** тестовые конфиги уже в репозитории (`.env.example`). Секреты не коммитим.

1. Скопировать `.env.example` в `.env` и заполнить при необходимости:
   - `WB_API_TOKEN` — токен WB (можно начать с `MOCK_MODE=true` без токена).
   - `SHEET_IDS` — через запятую ID нужных Google-таблиц. Лист будет `stocks_coefs` (меняется переменной `SHEET_TAB`).
   - Для Google-аутентификации либо укажите путь к JSON-ключу сервисного аккаунта (`GOOGLE_APPLICATION_CREDENTIALS=/app/keys/service_account.json`) и положите файл в папку `./keys`, либо вставьте содержимое JSON в переменную `GOOGLE_SA_JSON`.
2. Запуск:
   ```bash
   docker compose up --build
   ```
3. Приложение применит миграции, запустит cron‑задачу (**ежечасно** по `CRON_SCHEDULE`, по умолчанию `0 * * * *`, TZ берется из `TZ`).

## Проверка без реального токена и без Google
- Установите `MOCK_MODE=true` — сервис будет генерировать правдоподобные данные и писать их в БД, а этап выгрузки в Google пропустит, если `SHEET_IDS` пуст.
- Посмотреть данные в БД можно любым клиентом PostgreSQL. Таблица: `tariffs_box`.

## Архитектура
- **Scheduler:** `node-cron` (раз в час). 
- **WB API client:** `axios`, с автоматическим фолбэком заголовка `Authorization` (пробуем `Bearer <token>`, затем просто `<token>` — обе схемы встречаются в WB‑материалах).
- **БД:** PostgreSQL + `knex`. Уникальный индекс `(for_date, warehouse_name)` и upsert.
- **Google Sheets:** `googleapis` — очищаем лист и кладём свежий срез, отсортированный по полю коэффициента (по умолчанию `boxDeliveryCoefExpr`, можно сменить через `SORT_BY_COEF_FIELD`).

## Команды (локально без Docker)
```bash
npm i
cp .env.example .env
# при необходимости заполнить .env
npm run build
npm run start
```

## Переменные окружения
См. `.env.example`. Минимально для продакшена:
- `WB_API_TOKEN`
- `SHEET_IDS`
- `GOOGLE_APPLICATION_CREDENTIALS` **или** `GOOGLE_SA_JSON`

## Примечания по данным
- Метод требует параметр `date` (YYYY-MM-DD) и отдаёт список складов с тарифами и коэффициентами. Примеры полей: `boxDeliveryCoefExpr`, `boxStorageCoefExpr`, `warehouseName`, `geoName`, `dtNextBox`, `dtTillMax`.
- В ответе WB числа могут приходить строками и с запятыми как десятичным разделителем — мы их нормализуем перед записью.

