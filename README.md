# AI App Generator

Generate full-stack applications from natural language prompts on the fly using Google's Gemini AI. This project utilizes dynamic form and table rendering governed explicitly through AI-provisioned JSON Schemas against a strict relational authorization perimeter.

## Architecture Overview

- **Core Stack**: Next.js 15 App Router, React 19, TypeScript.
- **Authentication**: NextAuth.js mapping credentials securely to Postgres overriding standard JWT bounds via BCrypt hashes natively.
- **Database Layer**: PostgreSQL strictly driven through Prisma capturing 3 primary tables: `User`, `Project`, and `Record`. Record objects handle JSON data-blocks independently mapped from active project schema attributes. 
- **AI Integration**: `@google/generative-ai` interacting securely overriding natural NLP language properties locally by enforcing exact structural mapping representations mapped later. 
- **Dynamic Renderers**:
  - `DynamicForm.tsx`: Infers rigid `zod` constraints matching JSON-emitted definitions intercepting forms via `react-hook-form` and writing valid raw states directly into tracking tables.
  - `DynamicTable.tsx`: Display dynamically mapped `Record.data` tables allowing comprehensive variable fuzzy string matching against cross-variable bi-directional sorts gracefully handling boolean flags, timestamps, empty-states with structural multi-page sizing boundaries.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   Ensure your `.env` contains the keys necessary:
   ```env
   DATABASE_URL="postgresql://user:password@hostname:5432/dbname"
   NEXTAUTH_SECRET="your-secure-random-phrase"
   NEXTAUTH_URL="http://localhost:3000"
   GEMINI_API_KEY="your-google-ai-api-key"
   ```

3. **Database Initialization**
   Apply the Prisma schema to your actual PostgreSQL database to initialize bindings:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   *(Optionally use `npx prisma migrate dev` if you prefer tracked migration histories)*

4. **Launch Application**
   ```bash
   npm run dev
   ```
   Navigate to [http://localhost:3000/login](http://localhost:3000/login), register your root account securely, and securely begin building your projects directly through the Dashboard hub interacting securely bridging AI parameters down to visual forms logically mapping to active memory blocks instantly.
