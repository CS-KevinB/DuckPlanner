# Duck Planner

This is a react webapp with an express.js backend that allows users to create and plan their trips. For more information about this project, please visit the [wiki](https://github.com/SCCapstone/rubber-duck-debuggers/wiki).

## External Requirements

In order to build this project you first have to install:

- [Node.js](https://nodejs.org/en/)
- [Yarn](https://classic.yarnpkg.com/en/)

```
npm install -g yarn
```

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) - download and run the following commands

```
docker pull postgres
docker run --name postgres -e POSTGRES_PASSWORD=<password> -d -p 5432:5432 postgres
# your database url connection string will follow this format:
# postgres://postgres:<password>@localhost:5432/postgres
```

## Setup

- From the root directory, run:

```
yarn
```

### Backend

- Copy .env.example and create a new file called .env, adding your PostgreSQL database URL, Better-Auth secret, Gemini API key, and Unsplash access key.
  - Better-Auth secret: https://www.better-auth.com/docs/installation
  - Gemini API key: https://aistudio.google.com/api-keys
  - Unsplash access key: https://unsplash.com/developers

- Run the following commands in the backend directory

```
npx prisma migrate dev --name init
yarn build
yarn dev
```

### Frontend

run the following commang in the frontend directory

```
yarn dev
```

## Running

### Backend

Run the following commands:

```
cd backend
yarn dev
```

### Frontend

Run the following command:

```
yarn start
```

## Linting & Formatting

This project uses [eslint](https://eslint.org/) and [prettier](https://prettier.io/) for linting and formatting. Eslint is configured using [tanstack/eslint-config](https://tanstack.com/config/latest/docs/eslint). The following scripts are available:

```bash
yarn run lint
yarn run format
yarn run check
```

ESLint and Prettier are set up to run automatically as pre-commit hooks with Husky.

# Testing

The unit tests are in `/frontend/test` and `/backend/test`.

The behavioral tests are in `/cypress/e2e`.

## Testing Technology

This repo uses [Vitest](https://vitest.dev/) for unit tests and [Cypress](https://www.cypress.io/) for behavioral tests. Both will be installed automatically when you run `yarn` or `yarn install`.

For the backend unit tests, we need a setup file to ensure the tests have access to environment variables. Copy the `vitest.setup.example.ts` file to `vitest.setup.ts` and add the values from your `.env` file.

## Running Tests

Run the command `yarn test` to run all unit tests.

To run backend unit tests only, run `yarn test:backend`.

To run frontend unit tests only, run `yarn test:frontend`.

To run behavioral tests, run `yarn cypress open` while your local development server is running to open the Cypress UI, select end-to-end tests, your testing browser (we use Chrome), and select the test schemes you want to run.

# Contributing

When you are ready to contribute, you can create a pull request.

# Deployment

To deploy this project, from the root directory, run the following command:

```
vercel --prod
```

# Authors

- Kinsey Williams - kinseyaw@email.sc.edu
- Risha Patel - rishap@email.sc.edu
- Kevin Buie - buiek@email.sc.edu
- Carson Sessoms - sessomsc@email.sc.edu
- Christian Ruff- cr67@email.sc.edu
