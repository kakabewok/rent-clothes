#!/bin/sh
set -e
cd /var/www/html

# Volume storage bisa kosong saat pertama kali di-mount, jadi struktur dibuat ulang
mkdir -p storage/app/public storage/framework/cache/data storage/framework/sessions \
         storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

if [ "${RUN_SETUP:-true}" = "true" ]; then
    su-exec www-data php artisan storage:link --force || true

    if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
        su-exec www-data php artisan migrate --force
    fi

    # config/route/view/event cache (tidak fatal kalau ada route closure)
    su-exec www-data php artisan optimize || true
fi

exec "$@"