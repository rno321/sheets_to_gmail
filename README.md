# sheets_to_gmail

This project uses [TypeScript](https://www.typescriptlang.org/), [Next.js](https://nextjs.org/), ESLint, and Prettier for code quality and consistency.

## Development Setup

### Prerequisites
- Node.js (v18.x or later recommended)
- npm

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Development Server
To start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the main page by modifying `src/pages/index.tsx`. The page auto-updates as you edit the file.

### Project Structure
The project follows a standard Next.js structure within the `src` directory:
- **`src/pages/`**: Contains the application's routes.
    - `_app.tsx`: Custom App component to initialize pages.
    - `index.tsx`: The main landing page.
    - `api/`: Contains API route handlers.
        - `hello.ts`: A sample API route.
- **`src/components/`**: For React components used across multiple pages.
- **`src/lib/` or `src/utils/`**: For utility functions and helpers.
- **`src/styles/`**: Contains global styles and CSS modules.
    - `globals.css`: Global stylesheets, including Tailwind CSS setup.
- **`public/`**: For static assets like images and fonts.
- **`next.config.js`**: Configuration file for Next.js.
- **`tailwind.config.ts`**: Configuration file for Tailwind CSS.
- **`postcss.config.js`**: Configuration file for PostCSS.

### Linting and Formatting

- **ESLint**: For identifying and reporting on patterns in JavaScript and TypeScript. Configuration is in [`.eslintrc.js`](.eslintrc.js).
- **Prettier**: An opinionated code formatter. Configuration is in [`.prettierrc.js`](.prettierrc.js).

You can run linting and formatting using the following npm scripts:
- `npm run lint`: Lints the codebase using `next lint`.
- `npm run format`: Formats the codebase with Prettier.

### Building for Production
To build the application for production:
```bash
npm run build
```

### Testing

This project uses [Jest](https://jestjs.io/) with [ts-jest](https://kulshekhar.github.io/ts-jest/) for running tests and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) for testing React components.

**Configuration Files:**
- `jest.config.js`: Jest configuration.
- `jest.setup.js`: Setup file for Jest, used here to import `@testing-library/jest-dom`.
- `__mocks__/`: Directory for manual mocks (e.g., for static assets).

**Running Tests:**

Before running tests for the first time, or after adding new dependencies, ensure all packages are installed:
```bash
npm install
```

To run all tests:
```bash
npm test
```

To run tests in watch mode (re-runs tests on file changes):
```bash
npm run test:watch
```

**Test File Locations:**
Test files are co-located with the source files they are testing, using the `.test.ts` or `.test.tsx` extension.
Examples:
- `src/lib/contactSync.test.ts`
- `src/pages/api/syncContacts.test.ts`
- `src/components/Dashboard.test.tsx`
- `src/components/GoogleAuthButton.test.tsx`
- `src/pages/index.test.tsx`

### CI/CD

A basic CI/CD pipeline is configured using GitHub Actions. The workflow is defined in [`.github/workflows/main.yml`](.github/workflows/main.yml). It includes steps for:
- Linting
- Running tests (now configured with `npm test`)
- Building the project (`npm run build`)