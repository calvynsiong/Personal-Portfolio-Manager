<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Canadian Portfolio Tracker - Copilot Instructions

## Project Overview
This is a React Native mobile app for Canadian investment portfolio tracking with the following key components:

- **Frontend**: React Native with TypeScript and Expo
- **Backend**: Express.js API with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Google OAuth 2.0

## Key Technologies
- React Native with Expo
- TypeScript throughout the project
- Express.js for backend API
- PostgreSQL database
- Prisma ORM for database operations
- Google OAuth for authentication
- JWT for session management

## Canadian-Specific Features
- TFSA (Tax-Free Savings Account) contribution room calculations
- RRSP (Registered Retirement Savings Plan) contribution limits
- FHSA (First Home Savings Account) tracking
- Support for Canadian brokers and stock symbols

## Code Style Guidelines
- Use TypeScript strictly with proper type definitions
- Follow React Native best practices
- Implement proper error handling and validation
- Use async/await for asynchronous operations
- Follow REST API conventions for backend endpoints
- Implement proper security measures (JWT, input validation, rate limiting)

## File Structure Conventions
- Frontend components in `frontend/src/components/`
- Screens in `frontend/src/screens/`
- Backend controllers in `backend/src/controllers/`
- Database models in `backend/src/models/`
- Type definitions in respective `types/` directories

## Security Considerations
- Always validate user inputs
- Use environment variables for sensitive data
- Implement proper authentication middleware
- Use HTTPS in production
- Follow OWASP security guidelines

When generating code, ensure it follows these patterns and integrates well with the existing Canadian portfolio tracking functionality.
