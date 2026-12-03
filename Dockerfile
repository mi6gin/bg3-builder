FROM composer:2 AS composer
FROM php:8.3-apache AS php
FROM php AS dependencies

WORKDIR /var/www/html

COPY --from=composer /usr/bin/composer /usr/local/bin/composer
RUN apt-get update && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/*

COPY composer.json composer.lock ./
RUN COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && composer check-platform-reqs --no-dev

FROM php

WORKDIR /var/www/html
RUN sed -i 's|DocumentRoot /var/www/html|DocumentRoot /var/www/html/public|' /etc/apache2/sites-available/000-default.conf

COPY --from=dependencies /var/www/html/vendor/ vendor/
COPY bootstrap/ bootstrap/
COPY public/ public/
COPY resources/ resources/
COPY routes/ routes/
COPY artisan composer.json ./
RUN mkdir -p storage/framework/views \
    && chown -R www-data:www-data storage bootstrap/cache

HEALTHCHECK --interval=30s --start-period=10s --timeout=5s CMD curl -fsS --max-time 4 -o /dev/null http://127.0.0.1/ || exit 1

EXPOSE 80
