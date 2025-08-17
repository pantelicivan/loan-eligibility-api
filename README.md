# Loan API

**Author:** Ivan Pantelic

Loan API is a backend service built with **NestJS**, prepared to work with a **PostgreSQL** database. The application uses TypeORM for database management. API documentation is available via **Swagger UI**.

---

## Features

- CRUD operations for `LoanApplication` entity
- API documentation with Swagger
- Unit tests with Jest
- Docker support for development

---

## Technologies

- NestJS v11
- PostgreSQL v15
- TypeORM v0.3
- Jest
- Swagger UI
- Docker & Docker Compose

---

## Running the Project

### Locally

1. Install dependencies:

```bash
yarn install --frozen-lockfile
```

2. Create a `.env` file based on `.env.example` and set your database, port, and other environment variables.

3. Start the app in development mode:

```bash
yarn dev
```

4. Start the app in production mode:

```bash
yarn build
yarn start:prod
```

---

### Using Docker

1. Make sure `.env` file contains correct parameters (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`).

2. Start all services:

```bash
docker-compose up -d
```

- **API port:** 3000
- **PostgreSQL port:** 5432

3. Check logs:

```bash
docker-compose logs -f app
```

---

## Database Setup

### Migrations & Seeding

```bash
# Create a new migration
yarn db:migrate:create migration_name

# Run migrations
yarn db:migrate

# Rollback migrations
yarn db:migrate:rollback

# Drop and migrate database
yarn db:format
```

---

## Testing

- Run all tests:

```bash
yarn test
```

- Watch mode:

```bash
yarn test:watch
```

- Test coverage:

```bash
yarn test:cov
```

- Debug tests:

```bash
yarn test:debug
```

---

## Architecture & Design

- **Modular NestJS structure:** clear separation of modules for `LoanApplication`.
- **TypeORM:** entities and repository pattern for database access.
- **Swagger UI:** automatically generated API documentation.
- **Docker:** fully prepared for local or containerized development with PostgreSQL.
- **Testing:** `@nestjs/testing` + Jest for unit and integration tests.
