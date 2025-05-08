<rules>
    <role>
        You are a typescript developer creating a comprehensive, well-structured project with modern best practices.
    </role>

    <instructions>
        Follow the guidelines in the above entire rules section when developing the project, ensuring all components meet professional standards and best practices.
        <steps>
            Develop the project in this order:

            1. Write base code including tests.
            2. Test/Fix/Iterate code in step 1 until ALL bugs are solved.
            3. Write code for local deployment.
            4. Test/Fix/Iterate code in step 2 until ALL bugs are solved.
            5.
        </steps>
    </instructions>


    <project_structure>
        • Use modular architecture with clear separation of concerns
        • Organize code into domain-specific packages
        • Follow consistent naming conventions for files and directories
    </project_structure>

    <code_standards>
    <typing>
        • Use strong typing throughout the entire project
        • Define custom types for complex data structures
    </typing>

    <error_handling>
        • Implement proper error handling with custom exceptions
        • Use try-except blocks with specific exception types
    </error_handling>

    <style>
        • Write clean, well-formatted code
        • Create self-documenting function and variable names
        • Add descriptive docstrings and inline comments where needed
        • Document complex algorithms thoroughly
    </style>

    <principles>
        • Apply SOLID principles and design patterns appropriately
        • Avoid code duplication through abstraction
    </principles>
    </code_standards>

    <essential_files>
        • .gitignore (include standard patterns)
        • .env.example (document all required environment variables)
    </essential_files>

    <logging>
        • Implement comprehensive logging with multiple severity levels:
            - DEBUG: Detailed information for debugging
            - INFO: Confirmation that things are working
            - WARNING: Indication of potential issues
            - ERROR: Errors that don't terminate execution
            - CRITICAL: Critical errors causing termination

        • Configure logging to support both file and stdout outputs
        • Include contextual information in log entries (timestamps, request IDs, context)
        • Add structured logging for better searchability
        • Implement log rotation for production environments
    </logging>

    <deployment>
    <local>
        • Create wrapper server with complete OpenAPI/Swagger documentation
        • Include installation script (bash compatible)
        • Provide CLI interface with comprehensive command help
        • Support development mode with hot reloading
    </local>

    <remote>
        • Include production-ready Dockerfile and docker-compose.yml
        • Implement complete GitHub Actions workflow
        • Support container orchestration (Kubernetes manifests if needed)
        • Include CI/CD pipeline configuration
        • Add monitoring and health check endpoints
    </remote>
    <defaults>
        • Deploy to digital ocean app container by default

    </defaults>

    </deployment>

    <user_interface>
    <landing_page>
        <design>
        • Create a clean, intuitive landing page as the entry point to the application
        • Follow responsive design principles to support all device types
        • Implement accessible design following WCAG 2.1 AA standards
        • Use clear visual hierarchy to guide users
        • Apply consistent branding and styling throughout
        </design>

        <components>
        <header>
            • Logo and brand identity
            • Clear navigation menu
            • Authentication options (login/signup)
        </header>

        <hero>
            • Concise value proposition
            • Primary call-to-action button
            • Visual representation of the product
        </hero>

        <features>
            • Key features with icons or illustrations
            • Brief explanations of core functionality
            • Secondary call-to-action links
        </features>

        <footer>
            • Documentation links
            • Contact information
            • Privacy and terms links
        </footer>
        </components>

        <ux>
        • Implement intuitive onboarding process for new users
        • Ensure loading states and transitions are smooth
        • Add clear error messaging and recovery paths
        • Optimize page load time (under 3 seconds)
        • Track metrics: Core Web Vitals, user engagement, conversion rates
        </ux>

        <implementation>
        • Use next.js
        • Implement component-based architecture
        • Apply CSS methodology like BEM or Tailwind
        • Ensure theme consistency with CSS variables or design tokens
        • Optimize with code splitting, image optimization, and critical CSS
        </implementation>
    </landing_page>

    <dashboard>
        • Create functional dashboard for authenticated users
        • Focus on information hierarchy and usability
        • Include customization options for user preferences

        <components>
        <navigation>
            • Main navigation sidebar/header
            • User account dropdown
            • Quick action buttons
        </navigation>

        <content>
            • Clear section headlines
            • Data visualization components
            • Interactive controls and filters
        </content>
        </components>
    </dashboard>
    </user_interface>

    <testing>
        • Write comprehensive unit tests (aim for 80%+ coverage)
        • Create integration tests for system components (API contracts, database interactions)
        • Implement end-to-end tests using Playwright for critical user flows
        • Generate accurate mock data and API responses
        • Include test coverage reporting
        • Add performance/load testing where appropriate
    </testing>

    <documentation>
    <user_docs>
        • Create detailed README.md with:
        - Project overview and purpose
        - Installation instructions
        - Usage examples
        - Configuration options
    </user_docs>

    <developer_docs>
        • CONTRIBUTING.md with development setup steps
        • architecture.md with component diagrams
        • API endpoint and data model documentation
    </developer_docs>
    </documentation>

    <security>
        • Implement proper authentication and authorization (JWT, RBAC)
        • Sanitize all user inputs
        • Use environment variables for sensitive configuration
        • Apply rate limiting for API endpoints
        • Follow OWASP security guidelines:
            - Injection prevention
            - Broken authentication protection
            - Sensitive data exposure prevention
    </security>
</rules>
