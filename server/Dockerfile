# ---- Stage 1: build. Compile TypeScript to JavaScript ----
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# ---- Stage 2: run. Keep only what the app needs at runtime ----
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
# Install production dependencies only (no TypeScript, no dev tools)
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# Run as the non-root "node" user for safety
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]