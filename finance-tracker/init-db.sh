#!/bin/bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
    CREATE DATABASE auth_db;
    CREATE DATABASE user_db;
    CREATE DATABASE transaction_db;
    CREATE DATABASE budget_db;
    GRANT ALL PRIVILEGES ON DATABASE auth_db TO fintrack;
    GRANT ALL PRIVILEGES ON DATABASE user_db TO fintrack;
    GRANT ALL PRIVILEGES ON DATABASE transaction_db TO fintrack;
    GRANT ALL PRIVILEGES ON DATABASE budget_db TO fintrack;
EOSQL
