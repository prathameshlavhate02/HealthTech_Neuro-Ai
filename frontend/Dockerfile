FROM node:22-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5173

# Run Vite dev server exposed to host network
CMD ["npm", "run", "dev", "--", "--host"]
