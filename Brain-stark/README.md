# Welcome to your Brain-stark  project
    -------- GENESIS 1:1 -----------

## Project info :

(SOFTWARE DEVELOPMENT,NEATWORKING AND INTERNET TECHNOLOGY ,MULTIMEDIA PRODUCTION) 
    - FROM BEGINER TO HERO(ADVANCED)
    -
## Frontend Environment Setup (React.js)

The frontend of Brain Stark is built using React.js. This section explains all requirements and setup steps.

1.1 Required Tools
- Node.js (version 18 or later recommended)
- npm or yarn package manager
- Code editor (VS Code recommended)
- Modern browser (Chrome, Edge, Firefox)
- Git for version control

1.2 Frontend Project Setup
1. Clone the frontend repository from GitHub.
2. Navigate into the project directory.
3. Install all dependencies using npm install.
4. Start the development server using npm run dev or npm start.

1.3 Environment Variables (.env)
Frontend environment variables are stored in a .env file at the root of the frontend project.

Example variables:
VITE_API_BASE_URL=http://localhost:5000/api
VITE_APP_NAME=BrainStark

These variables control API connection and application-level configuration.

1.4 Frontend Folder Structure Overview

The frontend follows a modular structure including:
- assets: images, icons, videos
- components: reusable UI components
- pages: route-level screens
- context: authentication and global state
- services: API calls
- routes: protected and role-based routing

## 2. Backend Environment Setup (Node.js + Express + MongoDB)

The backend of Brain Stark is built using Node.js with Express framework and MongoDB as the database.

2.1 Required Tools
- Node.js (version 18 or later)
- MongoDB (local or cloud – MongoDB Atlas)
- Postman (API testing)
- Git
- Cloudinary or AWS account (for media storage – optional)

2.2 Backend Project Setup

1. Clone the backend repository.
2. Navigate to the backend directory.
3. Install dependencies using npm install.
4. Create a .env file.
5. Run the server using npm run dev or node server.js.

2.3 Backend Environment Variables (.env)
Backend environment variables are critical for security and configuration.

Example variables:
PORT=5000
MONGO_URI=mongodb://localhost:27017/brainstark
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_NAME=xxxxx
CLOUDINARY_API_KEY=xxxxx
CLOUDINARY_API_SECRET=xxxxx

2.4 Backend Folder Structure Overview
The backend follows a clean architecture structure:
- config: database and environment configs
- models: MongoDB schemas
- controllers: request handling logic
- routes: API endpoints
- middlewares: auth, roles, error handling
- services: business logic
- utils: helper functions

2.5 Roles and Access Control
Brain Stark supports three roles:
- Admin: full system control
- Tutor: create and manage courses
- Student: access and consume learning content

JWT-based authentication and role-based middleware enforce access control.

3. Development Best Practices
- Always keep .env files out of GitHub.
- Use meaningful commit messages.
- Validate user inputs on backend.
- Protect admin routes strictly.
- Optimize media uploads.
- Keep frontend and backend repositories separate.

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS


## Developers :

    - TUYISENGE Emmy
    - GIDEON Dieudeux
    - SANGWA Bonte'
    - MUCYO Christian 

## Thank you lord JESUS we believe In, Amen 