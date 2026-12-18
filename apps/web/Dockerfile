# ==============================================================================
# cd-web.yml checks out svntravel.com/ and builds this file with `context: .`,
# so `COPY apps/web ./apps/web` reads svntravel.com/apps/web/.
# STAGE 1 exists only while `docker build` runs.
#
#   STAGE 1 builder     npm ci, next build               ─────►  STAGE 2 production
# ==============================================================================

# ==============================================================================
# STAGE 1: builder
# ==============================================================================
FROM node:24-alpine AS builder
WORKDIR /repo

# Start of STAGE 1:
# /                                       <-- node:24-alpine
# └── repo/                               <-- WORKDIR, empty

# STEP 1.1: Copy package-lock.json and the 4 package.json files except apps/api/package.json.
COPY package.json package-lock.json ./
COPY packages/contract/package.json ./packages/contract/
COPY packages/permission/package.json ./packages/permission/
COPY apps/web/package.json ./apps/web/

# STEP 1.2: Install every package package-lock.json lists for these 4 package.json files,
# devDependencies included. apps/api/package.json is not in /repo, so nothing for apps/api is installed.
RUN npm ci

# STEP 1.3: Copy svntravel.com/packages/ and svntravel.com/apps/web/ whole,
# minus what listed in svntravel.com/apps/web/Dockerfile.dockerignore
COPY packages ./packages
COPY apps/web ./apps/web

# STEP 1.4: Set the build args cd-web.yml passes, as ENV for `next build`.
#   VERSION                      read by apps/web/next.config.ts for deploymentId
#   NEXT_PUBLIC_VERSION          VERSION again; next build writes it into the .js files the browser loads
#   API_URL                      read while next build prerenders pages
#   NEXT_PUBLIC_SITE_BASE_URL    next build writes it into the .js files the browser loads
#   NEXT_TELEMETRY_DISABLED=1    turns off Next.js telemetry for next build
# server.js reads API_URL again from apps/web/docker-compose.yml.
ARG VERSION
ARG API_URL
ARG NEXT_PUBLIC_SITE_BASE_URL
ENV VERSION=$VERSION
ENV NEXT_PUBLIC_VERSION=$VERSION
ENV API_URL=$API_URL
ENV NEXT_PUBLIC_SITE_BASE_URL=$NEXT_PUBLIC_SITE_BASE_URL
ENV NEXT_TELEMETRY_DISABLED=1

# STEP 1.5: Compile TypeScript to JavaScript.
RUN npm run build:packages && npm run build --workspace=apps/web

# End of STAGE 1:
# /repo/                                  <-- WORKDIR
# ├── apps/
# │   └── web/
# │       ├── .gitignore
# │       ├── .next/                      <-- new: next build output
# │       │   ├── standalone/
# │       │   │   ├── apps/
# │       │   │   │   └── web/
# │       │   │   │       ├── .next/
# │       │   │   │       ├── package.json
# │       │   │   │       └── server.js
# │       │   │   ├── node_modules/
# │       │   │   └── packages/           <-- new: copied by outputFileTracingRoot
# │       │   │       ├── contract/
# │       │   │       └── permission/
# │       │   └── static/
# │       ├── Dockerfile
# │       ├── Dockerfile.dockerignore
# │       ├── docker-compose.yml
# │       ├── eslint.config.mjs
# │       ├── global.d.ts
# │       ├── jest.config.js
# │       ├── next-env.d.ts
# │       ├── next.config.ts
# │       ├── package.json
# │       ├── public/
# │       ├── src/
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
# STAGE 2: production
# ==============================================================================
FROM node:24-alpine AS production
WORKDIR /repo
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# cd-web.yml passes the build arg VERSION=v1.2.3 for the git tag web/v1.2.3.
# ENV writes it into the image: `docker inspect` shows VERSION=v1.2.3 under Config.Env.
ARG VERSION
ENV VERSION=$VERSION

# Start of STAGE 2:
# /                                       <-- node:24-alpine
# └── repo/                               <-- WORKDIR, empty

# STEP 2.1: Copy apps/web/.next/standalone/ of STAGE 1 into /repo,
# then apps/web/.next/static/ and apps/web/public/ of STAGE 1 into /repo/apps/web/.
# .next/standalone/ holds neither of them, and server.js serves both from /repo/apps/web/.
COPY --from=builder /repo/apps/web/.next/standalone ./
COPY --from=builder /repo/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /repo/apps/web/public ./apps/web/public

# STEP 2.2: The container runs `node server.js` in /repo/apps/web.
# server.js listens on PORT=3000 and HOSTNAME=0.0.0.0. EXPOSE 3000 matches PORT.
WORKDIR /repo/apps/web
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000
CMD ["node", "server.js"]

# End of STAGE 2:
# /repo/
# ├── apps/
# │   └── web/                            <-- WORKDIR
# │       ├── .next/
# │       ├── package.json
# │       ├── public/
# │       └── server.js
# ├── node_modules/
# └── packages/                           <-- new: copied from standalone
#     ├── contract/
#     └── permission/