#BRAIN-STARK

# Quick Start Guide - Brain Stark

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies

**Backend:**
```bash
cd brain-stark-backend
npm install
```

**Frontend:**
```bash
cd Brain-stark
npm install
```

### Step 2: Configure Environment

**Backend (.env):**
```bash
cd brain-stark-backend
cp .env.example .env
# Edit .env file with your MongoDB URI and JWT secret
```

**Frontend (.env):**
```bash
cd Brain-stark
cp .env.example .env
# Make sure API URL is set to http://localhost:5000/api
```

### Step 3: Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: MongoDB Atlas**
- Create a free cluster at mongodb.com/atlas
- Copy connection string to backend .env

### Step 4: Run the Application

**Terminal 1 - Backend:**
```bash
cd brain-stark-backend
npm run dev
```
✅ Backend running at http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd Brain-stark
npm run dev
```
✅ Frontend running at http://localhost:5173

### Step 5: Access the Application

Open your browser and go to:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api

### Default Test Accounts

You'll need to register a new account, but here's the structure:

**Student Account:**
- Role: Student
- Access: Browse courses, take lessons, track progress

**Tutor Account:**
- Role: Tutor  
- Access: Create courses and lessons

**Admin Account:**
- Role: Admin
- Access: Full system control

---

## 📝 Testing the API with Postman

### Register a New User
```
POST http://localhost:5000/api/auth/register
Body (JSON):
{
  "name": "John Doe",
  "email": "admin@gmail.com",
  "password": "1234567890",
  "role": "student",
  "goal": "learn",
  "level": "beginner"
}
```

### Login
```
POST http://localhost:5000/api/auth/login
Body (JSON):
{
  "email": "admin@gmail.com",
  "password": "1234567890"
}
```

Copy the returned token for authenticated requests.

### Get Learning Paths (No auth needed)
```
GET http://localhost:5000/api/paths
```

### Get User Progress (Auth required)
```
GET http://localhost:5000/api/progress/dashboard
Headers:
Authorization: Bearer <your-token>
```

---

## 🐛 Common Issues

### Port Already in Use
```bash
# Kill process on port 5000 (Backend)
npx kill-port 5000

# Kill process on port 5173 (Frontend)
npx kill-port 5173
```

### MongoDB Connection Error
- Check if MongoDB is running
- Verify MONGO_URI in .env file
- Make sure network access is allowed (MongoDB Atlas)

### CORS Errors
- Verify CLIENT_URL in backend .env matches frontend URL
- Check if cors middleware is properly configured

---

## 📚 Next Steps

1. **Create Learning Paths** (Admin/Tutor)
2. **Add Lessons** with YouTube links
3. **Create Quizzes** for lessons
4. **Test Student Flow** - register, browse, learn
5. **Customize UI** - colors, branding, content

---

## 💡 Pro Tips

- Use **MongoDB Compass** for database visualization
- Install **React Developer Tools** for debugging
- Use **Postman** or **Thunder Client** for API testing
- Check console logs for errors
- Refer to main README.md for detailed documentation

---

**Happy Coding! 🎉**

Brain Stark Team
