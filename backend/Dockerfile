FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev || cd backend && npm install --omit=dev

COPY backend ./backend
COPY db ./db
COPY docs ./docs

ENV NODE_ENV=production
ENV NODE_PATH=/app/backend/node_modules
WORKDIR /app/backend
EXPOSE 4000

CMD ["node", "src/server.js"]
