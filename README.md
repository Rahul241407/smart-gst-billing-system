# Smart GST Billing System
A MERN Stack-based GST Billing System designed to simplify billing operations for small businesses.

## About the Project
The Smart GST Billing System is a web application that helps small businesses manage products, customers, and invoices. It also calculates GST automatically and generates invoices, making the billing process easier and more efficient.

## Features
- User Registration and Login
- Secure Authentication using JWT
- Product Management
- Customer Management
- Invoice Creation and Management
- Automatic GST Calculation
- RESTful API Integration
- MongoDB Database Integration

## Tech Stack
**Frontend:** React.js, HTML, CSS, JavaScript
**Backend:** Node.js, Express.js
**Database:** MongoDB
**Authentication:** JSON Web Token (JWT)
**Tools:** VS Code, Postman, Git, GitHub

## Project Structure
```text
smart-gst-billing-system/
├── client/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup
### 1. Clone the Repository
```bash
git clone https://github.com/Rahul241407/smart-gst-billing-system.git
```
### 2. Navigate to the Project

```bash
cd smart-gst-billing-system
```
### 3. Install Backend Dependencies
```bash
cd server
npm install
```
### 4. Configure Environment Variables
Create a `.env` file inside the server folder:
```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```
### 5. Start the Backend Server
```bash
npm run dev
```
## API Features
- Authentication APIs
- Product APIs
- Customer APIs
- Invoice APIs

## Future Improvements
- Responsive React frontend
- PDF Invoice Download
- Dashboard with Sales Reports
- Payment Tracking
- Advanced GST Reports

## Author
**Rahul**

GitHub: [Rahul241407](https://github.com/Rahul241407)

---
*This project is developed for learning and demonstrating full-stack web development concepts using the MERN stack.*
