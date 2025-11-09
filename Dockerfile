# Multi-stage build for Addiante DashHub Prototype
# Stage 1: Dependencies and build
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies separately for better layer caching
# Copy only manifest first for caching (works if only one of these exists)
COPY package.json ./
# Optionally copy whichever lock file exists
COPY package-lock.json* ./
RUN npm install --legacy-peer-deps

# Copy source
COPY . .

# Build static assets
RUN npm run build

# Stage 2: Nginx to serve static files
FROM nginx:1.27-alpine AS runtime

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets
COPY --from=build /app/dist /usr/share/nginx/html

# Expose HTTP port
EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
