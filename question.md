# VaultSearch Clarifying Questions

1. The repository currently contains no visible `README.md`. Was it renamed, missing, or should I wait for you to add it?
2. Is there an existing Next.js application or project scaffold that should be preserved, or should I create it from scratch?
3. Which authentication strategy should VaultSearch use: NextAuth/Auth.js, Clerk, Auth0, a custom session system, or demo-only authentication?
4. What MongoDB setup should be used for local development: MongoDB Atlas, a local MongoDB instance, or Docker Compose?
5. Please provide or define the environment-variable names and required values for database access, authentication, and any document/search providers.
6. Should Prisma use MongoDB with the MongoDB provider, and will each workspace have a separate database or logical workspace isolation only?
7. What should the demo workspace, users, roles, groups, and sample documents contain?
8. Which document formats must be supported in the initial implementation (for example PDF, DOCX, TXT, and Markdown)?
9. Should document indexing be synchronous, use a local search implementation, or integrate an external service such as Azure AI Search, Elastic, or OpenSearch?
10. What UI/visual design preferences should I follow, including branding, theme, colors, font, and desktop/mobile layout priorities?
11. Are there any seed data or fixtures that must be included for the initial demo?
12. Are Docker and Docker Compose available in the environment for local MongoDB and supporting services?
13. Should tests be written with a specific framework (for example Jest/Vitest and React Testing Library), or should I add and configure one?
