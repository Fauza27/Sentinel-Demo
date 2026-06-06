FROM oven/bun:latest as builder

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
RUN bun install

COPY . .

# Build the application
RUN bun run build

FROM nginx:alpine

COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
