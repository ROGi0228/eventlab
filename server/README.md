# EventLab — backend

Node.js + Express + Socket.IO + Postgres. Обслуживает REST API мероприятий/мест
и (на следующем шаге) real-time блокировку мест при выборе на схеме зала.

## Первый запуск

```bash
# из корня репозитория — поднимает Postgres в Docker
docker compose up -d

cd server
cp .env.example .env      # один раз, потом можно менять локально
npm install
npm run migrate:up        # применяет схему БД
npm run seed               # заполняет тестовыми мероприятиями (те же, что во фронтенде)
npm run dev                 # http://localhost:4000
```

Postgres поднимается на порту **5433** (не 5432 — на машине уже был нативный
Windows-сервис Postgres на 5432, порт сдвинут во избежание конфликта).

## Проверка

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/events?status=upcoming
curl http://localhost:4000/api/events/artem-sychev-solo
```

## Структура БД

- `events` — мероприятия (upcoming / past / cancelled)
- `seat_zones` — ценовые зоны на мероприятие (VIP / Стандарт)
- `seats` — статичная раскладка мест (ряд + номер + зона)
- `bookings` — брони (pending_payment / paid / cancelled); у оплаченных есть `ticket_code` и флаг `used_at` после скана на входе
- `booking_seats` — какие места входят в бронь

Занятость места вычисляется на лету: место занято, если есть активная
(`pending_payment` или `paid`) бронь, в которую оно входит. Отменённые брони
не блокируют место — оно снова доступно.

- `hall_layouts` — готовые схемы зала (JSON: этажи, ряды, блоки, зоны). При создании
  мероприятия схема выбирается из списка, места копируются в `seats`.

Сиюминутный "выбор места другим пользователем" (до нажатия «Забронировать»)
не хранится в Postgres — это отдельный слой в памяти WebSocket-сервера
(будет добавлен на следующем шаге), рассылается всем зрителям конкретного
мероприятия через Socket.IO и снимается при отключении сокета.
