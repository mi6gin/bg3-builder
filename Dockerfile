FROM composer:2 AS composer
FROM php:8.3-apache AS php
FROM php AS dependencies

WORKDIR /var/www/html

COPY --from=composer /usr/bin/composer /usr/local/bin/composer
RUN apt-get update && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/*

COPY composer.json ./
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
COPY artisan ./
RUN mkdir -p storage/framework/views \
    && chown -R www-data:www-data storage bootstrap/cache

EXPOSE 80
