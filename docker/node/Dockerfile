FROM node:20-alpine

WORKDIR /workspace

COPY ./frontend/package*.json ./

# Install dependencies
RUN yarn install

EXPOSE 5173

# Default command to start the development server
# CMD ["yarn", "run", "dev", "--", "3000"]