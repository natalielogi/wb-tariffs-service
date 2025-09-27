FROM node:20-slim

WORKDIR /app

# proper signal handling
RUN apt-get update && apt-get install -y --no-install-recommends tini && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./

# RUN npm config set registry https://registry.npmjs.org/
RUN npm ci || npm install

COPY tsconfig.json ./
COPY knexfile.ts ./
COPY src ./src

# Build TypeScript
RUN npm run build

RUN cp dist/knexfile.js knexfile.js

# entrypoint
COPY docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/usr/bin/tini","--"]
CMD ["/entrypoint.sh"]
