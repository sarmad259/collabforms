FROM python:3.10-slim

# ── System dependencies required by OpenCV and ONNX Runtime ──────────────────
# libgl1 / libglib2.0-0 → OpenCV headless display stub
# build-essential → native C extensions (psycopg2 binary doesn't need it but included for safety)
RUN apt-get update && apt-get install -y \
    libgl1 \
    libglib2.0-0 \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# ── Application working directory ──────────────────────────────────────────────
WORKDIR /app

# Install Python dependencies first (Docker layer cache optimization)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy entire backend codebase
COPY . .

# Collect static files for Django admin / whitenoise serving
RUN python manage.py collectstatic --noinput --settings=Backend.settings

# Expose the port (Hugging Face Spaces uses 7860)
EXPOSE 7860

# ── Production server ──────────────────────────────────────────────────────────
# Run migrations automatically, then start gunicorn
CMD ["sh", "-c", "python manage.py migrate && gunicorn Backend.wsgi:application --bind 0.0.0.0:7860 --workers 2 --timeout 120 --log-level info"]
