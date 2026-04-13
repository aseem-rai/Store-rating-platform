# Store Rating Platform

A full-stack web application for rating stores with role-based access control.

## Setup & Running

### 1. Create Admin User
```bash
cd backend
npm run create-admin
```

### 2. Seed Sample Data
```bash
cd backend
npm run seed-realistic
```

### 3. Start Backend
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:3000`

### 4. Start Frontend
```bash
cd frontend
npm start
```
Frontend runs on `http://localhost:3000`

---

## Admin Credentials

**Email:** `admin@example.com`  
**Password:** `Admin@12345`

---

## Store Owner Credentials

| Name | Email | Password |
|------|-------|----------|
| David Christopher Kumar | david.kumar@email.com | Password@123 |
| Jennifer Lee Washington | jennifer.lee@email.com | Password@123 |
| Marcus Antonio Rodriguez | marcus.rodriguez@email.com | Password@123 |

---

## Stores Assigned to Owners

**David Kumar owns:**
- Apple Premium Electronics Store
- Target Retail Superstore Downtown
- Starbucks Coffee Roastery

**Jennifer Lee owns:**
- Best Buy Electronics Outlet
- Walmart Supercenter Grand
- Costco Wholesale Membership Club

**Marcus Rodriguez owns:**
- Home Depot Home Improvement Center
- Nike Athletic Apparel Flagship

---

## Normal Users

**Email:** michael.johnson@email.com  
**Email:** sarah.anderson@email.com  
**Email:** james.brown@email.com  
**Email:** emily.davis@email.com  
**Email:** robert.wilson@email.com  

**Password (all):** `Password@123`

---

## Tech Stack

- **Backend:** Express.js + Node.js
- **Frontend:** React.js
- **Database:** PostgreSQL
- **Authentication:** JWT

---

## User Roles

### System Administrator
- Manage users and stores
- View dashboard statistics
- Create admins and store owners

### Store Owner
- View stores they own
- See all ratings for their stores
- See which customers rated them

### Normal User
- Browse all stores
- Submit and modify ratings
- Search stores by name/address
