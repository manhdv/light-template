# syntax=docker/dockerfile:1
# Build the static site, then serve it from nginx with gzip + brotli.
FROM node:24-alpine AS build

WORKDIR /app

# Public build-time configuration. Never pass secrets here.
ARG PUBLIC_SHOW_SAMPLES=""
ARG PUBLIC_NEWSLETTER_ACTION=""
ARG PUBLIC_ADS_DISABLED="true"
ARG PUBLIC_ADSENSE_CLIENT=""
ARG PUBLIC_AD_SLOT_IN_ARTICLE_1=""
ARG PUBLIC_AD_SLOT_IN_ARTICLE_2=""
ARG PUBLIC_AD_SLOT_SIDEBAR=""
ARG PUBLIC_GSC_VERIFICATION=""
ARG PUBLIC_STYLEGUIDE=""

ENV PUBLIC_SHOW_SAMPLES=$PUBLIC_SHOW_SAMPLES \
    PUBLIC_NEWSLETTER_ACTION=$PUBLIC_NEWSLETTER_ACTION \
    PUBLIC_ADS_DISABLED=$PUBLIC_ADS_DISABLED \
    PUBLIC_ADSENSE_CLIENT=$PUBLIC_ADSENSE_CLIENT \
    PUBLIC_AD_SLOT_IN_ARTICLE_1=$PUBLIC_AD_SLOT_IN_ARTICLE_1 \
    PUBLIC_AD_SLOT_IN_ARTICLE_2=$PUBLIC_AD_SLOT_IN_ARTICLE_2 \
    PUBLIC_AD_SLOT_SIDEBAR=$PUBLIC_AD_SLOT_SIDEBAR \
    PUBLIC_GSC_VERIFICATION=$PUBLIC_GSC_VERIFICATION \
    PUBLIC_STYLEGUIDE=$PUBLIC_STYLEGUIDE

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

# Build, index with Pagefind, and enforce the performance budget (in npm run build).
RUN npm run build

FROM alpine:3.22 AS runtime

# A plain Alpine base keeps nginx and the packaged ngx_brotli module on the
# exact same version, which the official nginx image does not guarantee.
RUN apk add --no-cache nginx nginx-mod-http-brotli \
 && mkdir -p /run/nginx

COPY docker/nginx.conf /etc/nginx/http.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
