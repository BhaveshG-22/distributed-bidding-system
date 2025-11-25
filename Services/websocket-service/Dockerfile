FROM node:18-alpine

WORKDIR /app

# Copy shared dependencies
COPY Services/shared /app/shared

# Copy service files
COPY Services/websocket-service/package*.json ./

# Install dependencies
RUN npm install --production

# Copy service code
COPY Services/websocket-service .

EXPOSE 3002

CMD ["node", "server.js"]
