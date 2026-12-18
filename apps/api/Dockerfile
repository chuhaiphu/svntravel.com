# ==============================================================================
# cd-api.yml checks out svntravel.com/ and builds this file with `context: .`,
# so `COPY apps/api/start.sh ...` reads svntravel.com/apps/api/start.sh.
# STAGE 1 and STAGE 2 exist only while `docker build` runs.
#
#   STAGE 1 builder     npm ci, compile .ts ─► .js       ──┐
#   STAGE 2 deps        npm ci --omit=dev                ──┼──►  STAGE 3 production
#   svntravel.com/       apps/api/prisma.config.ts        ──┤
#                       apps/api/start.sh                ──┘
# ==============================================================================

# ==============================================================================
# STAGE 1: builder
# ==============================================================================
FROM node:24-alpine AS builder
WORKDIR /repo

# Start of STAGE 1:
# /                                       <-- node:24-alpine
# └── repo/                               <-- WORKDIR, empty

# STEP 1.1: Copy package-lock.json and the 4 package.json files except apps/web/package.json.
COPY package.json package-lock.json ./
COPY packages/contract/package.json ./packages/contract/
COPY packages/permission/package.json ./packages/permission/
COPY apps/api/package.json ./apps/api/

# STEP 1.2: Install every package package-lock.json lists for these 4 package.json files,
# devDependencies included. apps/web/package.json is not in /repo, so nothing for apps/web is installed.
RUN npm ci

# STEP 1.3: Copy svntravel.com/packages/ and svntravel.com/apps/api/ whole,
# minus what listed in svntravel.com/.dockerignore
COPY packages ./packages
COPY apps/api ./apps/api

# STEP 1.4: Compile TypeScript to JavaScript.
RUN cd apps/api && npx prisma generate

RUN npm run build:packages && npm run build --workspace=apps/api

# End of STAGE 1:
# /repo/                                  <-- WORKDIR
# ├── apps/
# │   └── api/
# │       ├── .gitignore
# │       ├── .prettierignore
# │       ├── .prettierrc
# │       ├── Dockerfile
# │       ├── README.md
# │       ├── dist/                       <-- new: src/ compiled to .js
# │       │   ├── main.js
# │       │   ├── persistence/
# │       │   │   └── prisma/
# │       │   │       └── generated/      <-- Prisma client, .js
# │       │   ├── reset-super-admin.js
# │       │   └── sync-reference-data.js
# │       ├── docker-compose.yml
# │       ├── eslint.config.mjs
# │       ├── jest.config.cjs
# │       ├── nest-cli.json
# │       ├── package.json
# │       ├── prisma.config.ts
# │       ├── src/
# │       │   └── persistence/
# │       │       └── prisma/
# │       │           ├── database.config.ts
# │       │           ├── generated/      <-- written again by prebuild
# │       │           ├── migrations/
# │       │           ├── prisma.module.ts
# │       │           ├── prisma.service.ts
# │       │           └── schema.prisma
# │       ├── start.sh
# │       ├── test/
# │       ├── tsconfig.build.json
# │       └── tsconfig.json
# ├── node_modules/
# ├── package-lock.json
# ├── package.json
# └── packages/
#     ├── contract/
#     │   ├── dist/                       <-- new: src/ compiled to .js
#     │   ├── eslint.config.mjs
#     │   ├── jest.config.cjs
#     │   ├── package.json
#     │   ├── src/
#     │   ├── test/
#     │   ├── tsconfig.build.json
#     │   └── tsconfig.json
#     └── permission/
#         ├── dist/                       <-- new: src/ compiled to .js
#         ├── eslint.config.mjs
#         ├── jest.config.cjs
#         ├── package.json
#         ├── src/
#         ├── tsconfig.build.json
#         └── tsconfig.json

# ==============================================================================
# STAGE 2: deps
# ==============================================================================
FROM node:24-alpine AS deps
WORKDIR /repo

# Start of STAGE 2:
# /                                       <-- node:24-alpine
# └── repo/                               <-- WORKDIR, empty

# STEP 2.1: Copy the same 5 files as STEP 1.1.
COPY package.json package-lock.json ./
COPY packages/contract/package.json ./packages/contract/
COPY packages/permission/package.json ./packages/permission/
COPY apps/api/package.json ./apps/api/

# STEP 2.2: Install what STEP 1.2 installs, minus the packages only devDependencies need.
RUN npm ci --omit=dev

# End of STAGE 2:
# /repo/                                  <-- WORKDIR
# ├── apps/
# │   └── api/
# │       └── package.json
# ├── node_modules/                       <-- new: dependencies only, devDependencies left out
# ├── package-lock.json
# ├── package.json
# └── packages/
#     ├── contract/
#     │   └── package.json
#     └── permission/
#         └── package.json

# ==============================================================================
# STAGE 3: production
# ==============================================================================
FROM node:24-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production

# cd-api.yml passes the build arg VERSION=v1.2.3 for the git tag api/v1.2.3.
# ENV writes it into the image: `docker inspect` shows VERSION=v1.2.3 under Config.Env.
ARG VERSION
ENV VERSION=$VERSION

# Start of STAGE 3:
# /                                       <-- node:24-alpine
# └── repo/                               <-- WORKDIR, empty

# STEP 3.1: Install netcat-openbsd. start.sh runs `nc -z db 5432` until port 5432 of service db
# (postgres:17 in apps/api/docker-compose.yml) accepts connections.
RUN apk add --no-cache netcat-openbsd

# STEP 3.2: Copy /repo of STAGE 2 whole: node_modules/, package-lock.json, the 4 package.json files.
# `npm ci` can also create /repo/apps/api/node_modules/: STAGE 1 and STAGE 2 do not have it today.
# Copying /repo whole takes /repo/apps/api/node_modules/ along the day STAGE 2 has it.
COPY --from=deps /repo ./

# STEP 3.3: Copy /repo/packages/ of STAGE 1 whole, dist/ included, over the 2 package.json files from STEP 3.2.
COPY --from=builder /repo/packages ./packages

# STEP 3.4: Copy dist/, package.json, schema.prisma, migrations/ and generated/ from STAGE 1,
# and prisma.config.ts and start.sh from svntravel.com/apps/api/.
COPY --from=builder /repo/apps/api/dist ./apps/api/dist
COPY --from=builder /repo/apps/api/package.json ./apps/api/package.json
COPY --from=builder /repo/apps/api/src/persistence/prisma/schema.prisma ./apps/api/src/persistence/prisma/schema.prisma
COPY --from=builder /repo/apps/api/src/persistence/prisma/migrations ./apps/api/src/persistence/prisma/migrations
COPY --from=builder /repo/apps/api/src/persistence/prisma/generated ./apps/api/src/persistence/prisma/generated
COPY apps/api/prisma.config.ts ./apps/api/prisma.config.ts
COPY apps/api/start.sh ./apps/api/start.sh
RUN chmod +x ./apps/api/start.sh

RUN mkdir -p /repo/apps/api/storage

# STEP 3.5: The container runs `sh ./start.sh` in /repo/apps/api.
# EXPOSE 8000 matches app.listen(appConf.port) in apps/api/src/main.ts: apps/api/src/app.config.ts
# falls back to 8000, and apps/api/docker-compose.yml sets no PORT.
#
#   start.sh
#     1. nc -z db 5432                       wait until db:5432 accepts connections
#     2. npx prisma migrate deploy           apply the migrations/ the database lacks
#     3. node dist/sync-reference-data.js    write the permission cells, then the default roles
#                                            when the role table is empty
#     4. npm run start:prod                  NODE_ENV=production node dist/main.js
WORKDIR /repo/apps/api
EXPOSE 8000
CMD ["sh", "./start.sh"]

# End of STAGE 3:
# /repo/
# ├── apps/
# │   └── api/                            <-- WORKDIR
# │       ├── dist/
# │       ├── package.json
# │       ├── prisma.config.ts
# │       ├── src/
# │       │   └── persistence/
# │       │       └── prisma/
# │       │           ├── generated/
# │       │           ├── migrations/
# │       │           └── schema.prisma
# │       ├── start.sh                    <-- executable since STEP 3.4
# │       └── storage/                    <-- empty, created by `RUN mkdir -p /repo/apps/api/storage`
# ├── node_modules/
# ├── package-lock.json
# ├── package.json
# └── packages/
#     ├── contract/
#     │   ├── dist/
#     │   ├── eslint.config.mjs
#     │   ├── jest.config.cjs
#     │   ├── package.json
#     │   ├── src/
#     │   ├── test/
#     │   ├── tsconfig.build.json
#     │   └── tsconfig.json
#     └── permission/
#         ├── dist/
#         ├── eslint.config.mjs
#         ├── jest.config.cjs
#         ├── package.json
#         ├── src/
#         ├── tsconfig.build.json
#         └── tsconfig.json
