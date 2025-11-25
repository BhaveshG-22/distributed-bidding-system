FROM node:18-alpine

WORKDIR /app

# Copy shared dependencies
COPY Services/shared /app/shared

# Copy service files
COPY Services/scheduler-service/package*.json ./

# Install dependencies
RUN npm install --production

# Copy service code
COPY Services/scheduler-service .

EXPOSE 3004

CMD ["node", "app.js"]
