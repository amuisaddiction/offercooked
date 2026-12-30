FROM node:22-bookworm-slim AS web
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.js postcss.config.cjs ./
COPY src ./src
RUN npm run build

FROM python:3.14-slim-bookworm
WORKDIR /app
ENV APP_ENV=production PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
COPY requirements.txt ./
RUN pip install --no-cache-dir --only-binary=:all: -r requirements.txt
COPY backend ./backend
COPY --from=web /app/dist ./dist
USER 10001:10001
CMD ["sh","-c","exec python -m uvicorn backend.site:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
