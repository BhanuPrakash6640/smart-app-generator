# Smart App Generator

An AI-powered low-code platform that generates database schemas, forms, and record management interfaces from natural language descriptions.

## Live Demo

Application: https://smart-app-generator-9yy2ks6xr-bhanuprakash6640s-projects.vercel.app/

## Overview

Smart App Generator enables users to describe an application in plain English and automatically generates:

* Structured database schemas
* Dynamic forms
* Data tables
* Record management interfaces
* CRUD operations
* Project dashboards

The goal is to reduce development time by transforming business requirements into functional application structures.

## Features

### Authentication

* User registration and login
* Protected routes
* Session-based authentication with NextAuth

### AI-Powered Schema Generation

* Converts natural language descriptions into structured application schemas
* Automatically generates entities, fields, and relationships
* Supports rapid prototyping of business applications

### Dynamic Form Builder

* Auto-generated forms based on schema definitions
* Field validation
* Record creation and updates

### Record Management

* Create, read, update, and delete records
* Dynamic table rendering
* Search and filtering capabilities

### Dashboard

* Project overview
* Record statistics
* Form and table summaries

## Tech Stack

### Frontend

* Next.js 15
* React
* TypeScript
* Tailwind CSS

### Backend

* Next.js API Routes
* NextAuth
* Prisma ORM

### Database

* PostgreSQL

### AI Integration

* Google Gemini API

### Deployment

* Vercel

## Architecture

User → Next.js Frontend → API Routes → Prisma ORM → PostgreSQL

AI Generation Flow:

User Prompt → Gemini API → Schema Generator → Dynamic Forms & Tables

## Project Structure

src/
├── app/
│ ├── api/
│ ├── dashboard/
│ ├── builder/
│ ├── login/
│ └── register/
├── components/
├── lib/
└── types/

prisma/
├── schema.prisma
└── migrations/

## Setup

Clone the repository:

git clone https://github.com/BhanuPrakash6640/smart-app-generator.git

Install dependencies:

npm install

Configure environment variables:

DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GEMINI_API_KEY=

Run development server:

npm run dev

Build for production:

npm run build

## Key Technical Challenges Solved

* Dynamic schema generation from natural language input
* Runtime form rendering based on generated schemas
* Generic record management system
* Prisma database integration
* Authentication and protected routing
* Production deployment on Vercel

## Future Improvements

* Multi-tenant workspaces
* Drag-and-drop form editor
* Role-based access control
* Export to SQL and JSON
* Advanced schema relationship support
* Application templates

## Author

Bhanu Prakash

Built as part of a software engineering and full-stack development assessment demonstrating:

* Full-stack application development
* TypeScript proficiency
* Database design
* API development
* Authentication implementation
* AI integration
* Cloud deployment
