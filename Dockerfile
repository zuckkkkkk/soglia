FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=80 \
    HOSTNAME=0.0.0.0 \
    VOCE_CACHE_DIR=/app/data/voce
COPY --from=build /app/.next/standalone ./
RUN mkdir -p /app/data/voce
# monta qui un volume per non rigenerare la voce a ogni deploy
VOLUME /app/data
EXPOSE 80
CMD ["node", "server.js"]
