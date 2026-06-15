FROM richarvey/nginx-php-fpm:latest

# Set directory root inside container
ENV LARA_APP_DIR="/var/www/html"
WORKDIR $LARA_APP_DIR

# Copy application files
COPY . .

# Setup production php.ini settings
ENV PHP_UPLOAD_MAX_FILESIZE="50M"
ENV PHP_POST_MAX_SIZE="50M"

# Configure Nginx document root for Laravel (requires public folder)
ENV WEBROOT="/var/www/html/public"

# Run composer installation
RUN composer install --no-dev --optimize-autoloader

# Run standard Laravel storage permissions setup
RUN chmod -R 775 storage bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache

# Expose port (Render sets $PORT, richarvey image handles standard ports dynamically)
EXPOSE 80

# The base image already has a start script that boots Nginx & PHP-FPM
