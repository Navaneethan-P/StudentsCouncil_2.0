<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=5,15,25&height=200&section=header&text=🎓%20Student%20Council%20OS&fontSize=48&fontColor=fff&animation=twinkling&desc=Comprehensive%20University%20Management%20Backend" width="100%"/>
</div>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express" />
  <img src="https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white" />
</p>

# 🎓 Student Council OS (Backend)

**Student Council OS** is a robust, modular backend architecture designed to handle all core operations for a modern university or student council system. Built with **TypeScript**, **Express**, and **Prisma ORM**, it provides secure, scalable APIs for everything from academic tracking to canteen management.

## ✨ Core Modules

- 📚 **Academic & Assignment Engine:** Track grades, schedules, and assignment submissions.
- 🍔 **Canteen POS System:** Manage digital orders, inventory, and menus for campus dining.
- 🗳️ **Voting & Elections:** Secure, immutable API endpoints for student council elections.
- 💳 **Payment Gateway:** Handle event ticketing, dues, and canteen transactions.
- 📱 **Social Feed:** A campus-wide announcement and social feed system.
- 🔐 **Authentication & Security:** Robust JWT-based auth with strict role-based access control (RBAC).

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database ORM:** Prisma
- **Database:** SQLite (Development) / PostgreSQL (Production)

## 🚀 Getting Started

To run the backend infrastructure locally:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Navaneethan-P/StudentsCouncil_2.0.git
   ```

2. **Install dependencies:**
   ```bash
   cd StudentsCouncil_2.0
   npm install
   ```

3. **Initialize the Database:**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

<p align="center">
  <i>Built with ❤️ by Navaneethan P</i><br/>
  <a href="https://navaneethan-p.netlify.app/">Portfolio</a> • <a href="https://linkedin.com/in/navaneethan-p">LinkedIn</a>
</p>
