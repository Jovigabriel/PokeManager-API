# Etapa 1 — Compilação do TypeScript
FROM node:20-alpine AS builder

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY src ./src

RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder?schema=public" npx prisma generate
RUN npm run build


# Etapa 2 — Dependências de produção
FROM node:20-alpine AS production-deps

WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./

RUN npm ci --omit=dev
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder?schema=public" npx prisma generate


# Etapa 3 — Imagem final da API
FROM node:20-alpine AS runner

WORKDIR /app

RUN apk add --no-cache openssl

ENV NODE_ENV=production
ENV PORT=3333

COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

COPY prisma ./prisma
COPY prisma.config.ts ./

# O TypeScript não copia automaticamente arquivos JSON.
# Incluímos a documentação gerada para o Swagger funcionar.
COPY src/main/config/swagger-output.json \
  ./dist/src/main/config/swagger-output.json

# Executar a API com usuário sem privilégios
RUN chown -R node:node /app

USER node

EXPOSE 3333

CMD ["node", "dist/src/main/server.js"]
