# Smart GST Billing System

A full-stack MERN application designed to simplify billing operations for small businesses. It helps manage products, customers, business details, and GST invoices through an easy-to-use interface.

## About the Project
Smart GST Billing System is a web-based billing application that helps small businesses manage their daily billing activities. It provides product and customer management, automatic GST calculations, invoice generation, and PDF invoice downloads.

The application uses JWT authentication to protect user accounts and MongoDB to store business data.

## Features:
- User Registration and Login
- Secure JWT Authentication
- Dashboard with Sales Statistics
- Monthly Sales Chart
- Product Management (Add, Edit, Delete)
- Customer Management (Add, Edit, Delete)
- Invoice Creation and History
- Automatic GST Calculation
- CGST and SGST Calculation for Intra-State Transactions
- IGST Calculation for Inter-State Transactions
- Invoice PDF Download
- Business Profile and GST Details Management
- Form Validation and Error Handling
- Responsive User Interface

## Tech Stack

**Frontend**
- React.js
- Vite
- HTML5
- CSS3
- JavaScript
- Axios
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- REST APIs

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcrypt

**Tools**
- VS Code
- Postman
- Git
- GitHub

## Project Structure

```text
smart-gst-billing-system/
├── client/
│   ├── src/
│   └── package.json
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

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `server` folder.

```env
PORT=5000
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Use the exact environment variable names expected by your backend code.

### 5. Start the Backend Server

```bash
npm run dev
```

### 6. Install Frontend Dependencies

Open a new terminal:

```bash
cd client
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Features

- Authentication APIs
- Product Management APIs
- Customer Management APIs
- Invoice Management APIs
- Business Settings APIs

## GST Calculation

The application supports:

- **CGST + SGST:** For intra-state transactions.
- **IGST:** For inter-state transactions.

GST is calculated automatically based on the selected product's GST rate and transaction type.

## Future Improvements
- Online Payment Integration
- Advanced GST Reports
- Cloud Deployment
- Enhanced Reporting and Analytics

## Author
**Rahul**

GitHub: [Rahul241407](https://github.com/Rahul241407)
---

This project was developed to demonstrate practical full-stack web development skills using the MERN stack.
