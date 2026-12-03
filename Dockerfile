# syntax=docker/dockerfile:1

# ---- build: compile the SPA into static files ----
FROM node:22-alpine AS build
WORKDIR /app

# Lockfile first, so the install layer is reused until dependencies change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite writes these into the JavaScript bundle, so they are fixed when the
# image is built and cannot be changed when the container starts.
ARG VITE_API_URL
ARG VITE_USE_MOCKS=false
ENV VITE_API_URL=$VITE_API_URL \
    VITE_USE_MOCKS=$VITE_USE_MOCKS

# Without this the build passes and the app fails later, in the browser.
RUN test -n "$VITE_API_URL" \
    || (echo "VITE_API_URL is required: --build-arg VITE_API_URL=https://<domain>/api/v1" >&2; exit 1)

RUN npm run build

# ---- runtime: nginx serving the static files as a non-root user ----
FROM nginxinc/nginx-unprivileged:1.30-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 8080
