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

# Expose the default gunicorn port
EXPOSE 8000

# ── Production server ──────────────────────────────────────────────────────────
# gunicorn: production WSGI server
# workers: 2 is safe for a 512MB–1GB RAM instance
# timeout: extended for ONNX model cold-start inference (~30s first load)
CMD ["gunicorn", "Backend.wsgi:application", \
     "--bind", "0.0.0.0:8000", \
     "--workers", "2", \
     "--timeout", "120", \
     "--log-level", "info"]
