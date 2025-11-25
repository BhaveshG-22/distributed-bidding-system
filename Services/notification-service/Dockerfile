FROM node:18-alpine

WORKDIR /app

# Copy shared dependencies
COPY Services/shared /app/shared

# Copy service files
COPY Services/notification-service/package*.json ./

# Install dependencies
RUN npm install --production

# Copy service code
COPY Services/notification-service .

EXPOSE 3003

CMD ["node", "app.js"]
