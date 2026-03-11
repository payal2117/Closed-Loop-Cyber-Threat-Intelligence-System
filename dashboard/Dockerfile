FROM node:18-alpine

WORKDIR /app

# Copy dependency files first for caching
COPY package.json package-lock.json ./
RUN npm install

# Copy source explicitly
COPY . .

# Expose Vite Port
EXPOSE 5173

# Run Vite with network host binding so it's accessible externally
CMD ["npm", "run", "dev", "--", "--host"]
