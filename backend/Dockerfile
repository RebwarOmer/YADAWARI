FROM serversideup/php:8.4-fpm-nginx

# Switch to root to configure permissions and install additional dependencies if needed
USER root

# Setup document root to point to Laravel's public directory
ENV MIX_CONTENT_PATH="public"
ENV NGINX_WEBROOT="/var/www/html/public"

# Copy application files and set ownership to www-data (the user that runs PHP/Nginx in this image)
COPY --chown=www-data:www-data . /var/www/html

# Run composer installation as www-data to avoid permission issues
USER www-data
RUN composer install --no-dev --optimize-autoloader

# Switch back to root to set folder permissions
USER root
RUN chmod -R 775 /var/www/html/storage /var/www/html/bootstrap/cache \
    && chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

# Switch back to www-data for running the application
USER www-data
