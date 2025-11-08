# Database Setup with Podman

This project uses PostgreSQL 16 running in a Podman container.

## Prerequisites

Make sure you have Podman installed:

```bash
# Fedora
sudo dnf install podman
```

## Database Management Commands

```bash
# Start PostgreSQL 16 container
npm run db:start

# Stop the database
npm run db:stop

# Restart the database
npm run db:restart

# View logs
npm run db:logs

# Check container status
npm run db:status

# Connect to PostgreSQL shell
npm run db:connect

# Clean up (remove container and volumes)
npm run db:clean
```

## Database Connection Details

- **Host**: localhost
- **Port**: 5432
- **Database**: nestjs_db
- **Username**: nestjs_user
- **Password**: nestjs_password

## Environment Variables

The database configuration is stored in `.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=nestjs_user
DB_PASSWORD=nestjs_password
DB_DATABASE=nestjs_db
```

## First Time Setup

1. Start the database:
   ```bash
   npm run db:start
   ```

2. Wait for the container to be healthy (check with `npm run db:status`)

3. Your NestJS application can now connect to the database

## Connecting from your NestJS Application

To connect from your NestJS app, you'll need to install a PostgreSQL adapter like TypeORM:

```bash
npm install --save @nestjs/typeorm typeorm pg
npm install --save-dev @types/pg
```