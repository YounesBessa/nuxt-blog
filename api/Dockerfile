FROM node:25-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src
COPY scripts ./scripts
COPY schema.sql ./
USER node
EXPOSE 4000
# Apply pending migrations (idempotent), then start the API
CMD ["sh", "-c", "node scripts/migrate.js && node src/server.js"]
