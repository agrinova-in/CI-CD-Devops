FROM node:20

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 4000

HEALTHCHECK CMD curl --fail http://localhost:4000/health || exit 1

CMD ["node", "index.js"]