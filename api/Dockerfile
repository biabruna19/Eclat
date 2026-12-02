# Imagem da API Éclat. O "contexto" do build é a raiz do repositório,
# porque a carga inicial lê o catálogo do site em js/catalogo.js.
#   docker build -f api/Dockerfile -t eclat-api .

# ---------- etapa 1: compila o TypeScript ----------
FROM node:22-alpine AS build
WORKDIR /app/api
COPY api/package.json api/package-lock.json ./
RUN npm ci
COPY api/ ./
RUN npm run build

# ---------- etapa 2: imagem final, só com o necessário ----------
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/api
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/api/dist ./dist
COPY --from=build /app/api/src/generated ./src/generated
COPY api/prisma ./prisma
COPY api/prisma.config.ts ./
COPY api/src ./src
COPY js/catalogo.js /app/js/catalogo.js

USER node
EXPOSE 3333
# aplica as migrations, preenche o banco se estiver vazio e liga a API
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/seed.ts --se-vazio && node dist/server.js"]
