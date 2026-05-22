FROM node:22-alpine

# Install Python for symptom analysis script
RUN apk add --no-cache python3

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
