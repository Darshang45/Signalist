
# Signalist

### AI-Powered Stock Market Tracking & Insights Platform

Track market movements, explore company information, manage watchlists,
and receive personalized stock alerts and AI-powered market summaries.

**Built with Next.js · TypeScript · MongoDB · Better Auth · Inngest**
:::

🌐 **Live Demo:** [Explore Signalist](http://signalist-phi-bice.vercel.app/)
------------------------------------------------------------------------

## Overview

Signalist is a modern stock market application designed to bring market
data, company insights, watchlists, notifications, and automated
workflows into one place.

The project is built with Next.js and TypeScript. It uses Finnhub for
financial market data, MongoDB for application data, Better Auth for
authentication, Inngest for event-driven background workflows, Gemini
for AI-powered insights, and Nodemailer for email delivery.

> **Project status:** This repository may contain features at different
> stages of implementation. Refer to the current application and the
> project audit notes before treating every feature listed below as
> production-ready.

## Features

The project is intended to support the following capabilities:

-   **Stock dashboard:** View stock prices, market movements, and
    stock-related information.
-   **Interactive charts:** Explore stock performance through line and
    candlestick charts, including historical data where available.
-   **Stock search:** Search for stocks and navigate to their details.
-   **Watchlists:** Organize and track selected stocks.
-   **Price alerts:** Configure alert thresholds and receive
    notifications when supported conditions are met.
-   **Company insights:** Explore financial metrics, company
    information, analyst ratings, and related news where data is
    available.
-   **AI-powered insights:** Generate market summaries and other
    AI-assisted insights using Gemini.
-   **Automated workflows:** Use Inngest for background jobs,
    notifications, scheduled tasks, and event-driven processing.
-   **Email notifications:** Deliver supported application notifications
    using Nodemailer.
-   **Authentication:** Support account access and session management
    through Better Auth.

## Tech Stack

  -----------------------------------------------------------------------------------
  Technology                                      Purpose
  ----------------------------------------------- -----------------------------------
  [Next.js](https://nextjs.org/)                  Full-stack React framework and App
                                                  Router

  [TypeScript](https://www.typescriptlang.org/)   Static typing

  [Tailwind CSS](https://tailwindcss.com/)        Styling and responsive UI

  [shadcn/ui](https://ui.shadcn.com/)             Customizable UI components

  [Better Auth](https://www.better-auth.com/)     Authentication and session
                                                  management

  [MongoDB](https://www.mongodb.com/)             Database

  [Mongoose](https://mongoosejs.com/)             MongoDB object modeling

  [Inngest](https://www.inngest.com/)             Background jobs and event-driven
                                                  workflows

  [Finnhub](https://finnhub.io/)                  Financial market data API

  [Google Gemini](https://ai.google.dev/)         AI-powered insights

  [Nodemailer](https://nodemailer.com/)           Email delivery
  -----------------------------------------------------------------------------------

## Getting Started

### Prerequisites

Make sure the following tools are installed:

-   [Node.js](https://nodejs.org/) (use a version compatible with the
    dependencies in `package.json`)
-   npm
-   [Git](https://git-scm.com/)
-   A MongoDB database, such as MongoDB Atlas
-   API credentials for the external services you intend to use

### 1. Clone the repository

``` bash
git clone (https://github.com/Darshang45/Signalist.git)
cd signalist
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root. Add the variables required by
your local implementation:

``` env
NODE_ENV=development
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Finnhub
NEXT_PUBLIC_FINNHUB_API_KEY=
FINNHUB_BASE_URL=https://finnhub.io/api/v1

# MongoDB
MONGODB_URI=

# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# Google Gemini
GEMINI_API_KEY=

# Nodemailer
NODEMAILER_EMAIL=
NODEMAILER_PASSWORD=
```

**Important:**

-   Confirm the exact environment variable names by checking the
    project's source code. The names above are based on the project
    setup described in the original README and may need to match the
    current implementation.
-   Never commit `.env` files or expose API keys, database connection
    strings, email passwords, or authentication secrets.
-   Keep server-only credentials out of variables prefixed with
    `NEXT_PUBLIC_`.
-   If a credential has been exposed, rotate it with the relevant
    provider and update your local environment.

### 4. Start the development server

``` bash
npm run dev
```

### 5. Start Inngest locally

In a separate terminal, run:

``` bash
npx inngest-cli@latest dev
```

The local Inngest development interface is generally available at:

``` text
http://localhost:8288
```

Open the application at:

``` text
http://localhost:3000
```

## Available Scripts

The available scripts depend on the current `package.json`. Common
commands include:

``` bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run start     # Start the production server
npm run lint      # Run lint checks, if configured
npx tsc --noEmit  # Check TypeScript types
```

If a script is not defined in `package.json`, use the project's
configured equivalent.

## Project Structure

The exact structure may evolve as the application grows. The main areas
to look for are:

``` text
.
├── app/                  # App Router pages, layouts, and route handlers
├── components/           # Reusable UI components
├── lib/                  # Shared utilities, integrations, and application logic
├── models/               # Database models, if organized separately
├── public/               # Static assets
├── types/                # Shared TypeScript types
├── .env                  # Local environment variables (not committed)
├── next.config.ts        # Next.js configuration
└── package.json          # Dependencies and scripts
```

Use the actual repository structure as the source of truth; folders may
differ depending on the implementation.

## Integrations

### Finnhub

Used to retrieve stock market information. Add a valid API key to the
environment and follow Finnhub's usage limits.

### MongoDB

Stores application data. Keep the connection string private and ensure
the database user has only the permissions required by the application.

### Better Auth

Handles authentication-related functionality. Review the configured
providers, session settings, and protected routes in the application
source.

### Inngest

Runs event-driven background functions. During local development, run
the Inngest CLI in a separate terminal and verify that the application's
Inngest endpoint and functions are registered.

### Google Gemini

Provides AI capabilities used by the application. Keep the API key
server-side and handle API errors and quota limits.

### Nodemailer

Sends application emails through the configured mail transport. Store
mail credentials securely and never log passwords or authentication
tokens.

## Security Notes

-   Do not commit `.env`, private keys, tokens, or credentials.
-   Use `.env.example` with blank placeholders to document required
    variables.
-   Validate user input on the server.
-   Protect private routes and server actions with appropriate
    authorization checks.
-   Avoid logging passwords, session tokens, API keys, or full database
    connection strings.
-   Apply appropriate rate limits and error handling to external API
    integrations.
-   Rotate credentials immediately if they are accidentally exposed.

## Development and Contribution

1.  Create a branch for your change.
2.  Keep changes focused and consistent with the existing architecture.
3.  Avoid introducing dependencies without a clear need.
4.  Run the available lint, type-check, and build commands.
5.  Test affected application flows before opening a pull request.

## Future Improvements

Potential areas for further development include:

-   More comprehensive stock screening and filtering.
-   Expanded portfolio and watchlist analytics.
-   Additional alert conditions and notification preferences.
-   More detailed AI-generated company and market summaries.
-   Improved automated testing and monitoring.
-   Further accessibility and responsive-design refinements.


------------------------------------------------------------------------

**Signalist --- Stock market information and insights in one place.**
