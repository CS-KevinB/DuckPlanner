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

- Copy .env.example and create a new file called .env, adding your postgresql database url connection string and Better-Auth secret, which can be generated here: https://www.better-auth.com/docs/installation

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

# Contributing

When you are ready to contribute, you can create a pull request

# Deployment

To deploy this project, from the root directory, run the following command:

```
vercel --prod
```

# Authors

- Kinsey Williams - kinseyaw@email.sc.edu
- Risha Patel - rishap@email.sc.edu
- Kevin Buie - buiek@email.sc.edu / 2kevinbe@gmail.com
- Carson Sessoms - sessomsc@email.sc.edu
- Christian Ruff- cr67@email.sc.edu
