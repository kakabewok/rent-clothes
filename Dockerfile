# syntax=docker/dockerfile:1
ARG PHP_VERSION=8.3
ARG NODE_VERSION=22

# ---------- Stage 1: PHP dependencies ----------
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist \
    --no-scripts --no-autoloader --ignore-platform-reqs
COPY . .
RUN composer dump-autoload --optimize --classmap-authoritative --no-dev --no-scripts

# ---------- Stage 2: build aset frontend (Vite + React + Wayfinder) ----------
FROM php:${PHP_VERSION}-cli-alpine AS assets
WORKDIR /app

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/
RUN apk add --no-cache nodejs npm \
    && install-php-extensions pdo_sqlite mbstring xml tokenizer dom fileinfo gd zip intl bcmath exif

# Env khusus saat build (hanya ada di stage ini, tidak masuk image akhir)
ENV APP_ENV=production \
    APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= \
    DB_CONNECTION=sqlite \
    DB_DATABASE=/app/database/database.sqlite \
    CACHE_STORE=array \
    SESSION_DRIVER=array \
    QUEUE_CONNECTION=sync

COPY package.json package-lock.json ./
RUN npm ci
COPY . .
COPY --from=vendor /app/vendor ./vendor

# Folder yang hilang karena .dockerignore + file SQLite kosong untuk build
RUN mkdir -p bootstrap/cache storage/logs database \
    storage/framework/cache/data storage/framework/sessions storage/framework/views \
    && touch database/database.sqlite

# Jalankan langsung agar error PHP asli terlihat (kalau gagal)
RUN php artisan wayfinder:generate --with-form

RUN npm run build

# ---------- Stage 3: runtime (nginx + php-fpm) ----------
FROM php:${PHP_VERSION}-fpm-alpine AS app

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

RUN apk add --no-cache nginx supervisor curl su-exec \
    && install-php-extensions pdo_mysql pdo_pgsql gd zip intl bcmath exif opcache pcntl \
    && mkdir -p /run/nginx

WORKDIR /var/www/html

COPY --chown=www-data:www-data . .
COPY --from=vendor --chown=www-data:www-data /app/vendor ./vendor
COPY --from=assets --chown=www-data:www-data /app/public/build ./public/build

COPY docker/nginx/default.conf /etc/nginx/http.d/default.conf
COPY docker/php/php.ini /usr/local/etc/php/conf.d/zz-app.ini
COPY docker/php/fpm-pool.conf /usr/local/etc/php-fpm.d/zz-app.conf
COPY docker/supervisor/supervisord.conf /etc/supervisor/supervisord.conf
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p storage/app/public storage/framework/cache/data storage/framework/sessions \
    storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD curl -fs http://127.0.0.1/up || exit 1

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
CMD ["supervisord", "-c", "/etc/supervisor/supervisord.conf"]