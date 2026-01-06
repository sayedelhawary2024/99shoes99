FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# أهم سطر: تأكد إن المجلد uploads موجود وله صلاحيات كتابة
RUN mkdir -p uploads

EXPOSE 3002

CMD ["node", "index.js"]
