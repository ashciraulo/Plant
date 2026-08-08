# --- Plant Care Tracker ---
# Minimal single-process Node.js image. better-sqlite3 needs native build
# tools at install time (python3/make/g++), so we install them, build, then
# they stay in the image (fine for a home-server single-arch build; switch
# to a multi-stage build later if image size matters).
FROM node:20-alpine

RUN apk add --no-cache python3 make g++

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install --omit=dev

COPY . .

# SQLite file lives here; mounted as a volume in docker-compose.yml so data
# survives container rebuilds.
RUN mkdir -p /app/data
VOLUME ["/app/data"]

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/server.js"]
