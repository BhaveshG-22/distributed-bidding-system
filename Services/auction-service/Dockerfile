FROM node:18-alpine

WORKDIR /app

# Copy shared dependencies
COPY Services/shared /app/shared

# Copy service files
COPY Services/auction-service/package*.json ./

# Install dependencies
RUN npm install --production

# Copy service code
COPY Services/auction-service .

EXPOSE 3001

CMD ["node", "app.js"]
