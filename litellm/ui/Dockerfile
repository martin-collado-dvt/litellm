# syntax=docker/dockerfile:1.7

# UI-only image: the Next.js static export served by nginx. Upstream ships the
# UI inside the single image (litellm/deploy/docker/Dockerfile, component `ui`);
# this keeps a small nginx image for deployments that run the UI on its own and
# serves it under a runtime URL prefix (SERVER_ROOT_PATH).

ARG UI_BUILD_IMAGE=node:24.19-alpine3.24@sha256:d32cdf619f63fe0471182d08996dd516c6275bb5fd31ae06e55a570bd9e1ad43
ARG NGINX_VERSION=1.31.10-alpine3.24-slim@sha256:c293b28729906d97fa5302fce3bd79bd27a3ea9a5d9604e21c6ff0ebf14549fc

# The export is static HTML and JS, the same on every architecture: build it once
# on the build platform and only run the nginx stage per target platform, so an
# arm64 image does not pay for a Next.js build under emulation.
FROM --platform=$BUILDPLATFORM ${UI_BUILD_IMAGE} AS builder

ENV NEXT_TELEMETRY_DISABLED=1 \
    npm_config_fund=false \
    npm_config_audit=false

WORKDIR /ui

COPY litellm/ui/litellm-dashboard/package.json litellm/ui/litellm-dashboard/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --prefer-offline

COPY litellm/ui/litellm-dashboard/ ./
# The dashboard exceeds Node's default ~2 GB heap on a 7 GB runner.
RUN NODE_OPTIONS=--max-old-space-size=4096 npm run build

FROM nginx:${NGINX_VERSION} AS runtime

RUN apk add --no-cache 'zlib=1.4-r0' && rm -f /etc/nginx/conf.d/default.conf

# Same web root and routing rules as the single image.
COPY --from=builder /ui/out /var/lib/litellm/ui
COPY litellm/ui/nginx.conf /etc/nginx/nginx.conf
COPY litellm/ui/docker-entrypoint.d/40-litellm-runtime-config.sh /docker-entrypoint.d/

COPY --chmod=755 litellm/ui/prepare-root-path.sh /usr/local/bin/prepare-ui-root-path
COPY --chmod=755 litellm/ui/docker-entrypoint.sh /usr/local/bin/litellm-ui-entrypoint

RUN nginx -t

EXPOSE 3000/tcp
ENTRYPOINT ["/usr/local/bin/litellm-ui-entrypoint"]
CMD ["nginx", "-g", "daemon off;"]
