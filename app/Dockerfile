# Build the Nuxt app, then run the self-contained Nitro server (.output)
FROM node:25-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:25-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --from=build /app/.output ./.output
USER node
EXPOSE 3000
# NUXT_PUBLIC_API_URL / NUXT_API_URL_SERVER / NUXT_PUBLIC_DEMO are read at runtime
CMD ["node", ".output/server/index.mjs"]
