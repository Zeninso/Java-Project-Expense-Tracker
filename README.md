# 💰 Expense Tracker

A full-stack personal finance management application designed to help users track income and expenses, manage budgets, monitor savings goals, and gain insights into their financial activities.

Built using **Java Spring Boot** for the backend and **React** for the frontend, with **MySQL** as the database.

## ✨ Features

### 📊 Dashboard
- View an overview of your financial activities.
- Monitor total income and expenses.
- Track monthly financial summaries.
- View budget progress and savings goals.

### 💸 Transaction Management
- Add, edit, and delete transactions.
- Record income and expenses.
- Organize transactions by category.
- Track transaction dates and descriptions.

### 🎯 Budget Management
- Create and manage personal budgets.
- Set spending limits.
- Monitor budget utilization.
- Track remaining budget amounts.

### 🐷 Savings Goals
- Create personalized savings goals.
- Set target amounts and target dates.
- Track current savings progress.
- Monitor remaining amounts and completion percentages.

### 📈 Reports and Analytics
- Visualize income and expenses.
- Analyze financial activities through charts.
- Review financial summaries and spending patterns.

### ⚙️ Settings
- Manage application preferences and account settings.

### 🔐 User Authentication
- User registration and login.
- User-specific financial records.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- Recharts
- Lucide React

### Backend
- Java
- Spring Boot
- Spring Data JPA
- Maven
- RESTful APIs
- Hibernate

### Database
- MySQL

### Development Tools
- Visual Studio Code
- IntelliJ IDEA
- Git
- GitHub
- Postman

## 🏗️ System Architecture

The application follows a client-server architecture:

```text
       REACT FRONTEND
       (JavaScript / JSX)
              |
              | HTTP Requests
              | REST API
              |
       SPRING BOOT BACKEND
             (Java)
              |
              | Spring Data JPA
              | Hibernate
              |
          MYSQL DATABASE
```

The React frontend communicates with the Spring Boot backend through REST APIs. The backend processes requests, handles application logic, and interacts with the MySQL database.

## 📂 Project Structure

```text
expense-tracker/
│
├── expense-tracker-frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/expensetracker/
│       │       ├── controller/
│       │       ├── entity/
│       │       ├── repository/
│       │       ├── service/
│       │       └── ...
│       │
│       └── resources/
│           └── application.properties
│
├── pom.xml
└── README.md
```

*Note: The structure above is a general overview. Actual folders and packages may vary depending on your implementation.*

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Java JDK
- Maven
- Node.js and npm
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Zeninso/Java-Project-Expense-Tracker.git
```

Navigate to the project directory:

```bash
cd Java-Project-Expense-Tracker
```

### 2. Configure the MySQL Database

Create a MySQL database for the application:

```sql
CREATE DATABASE expense_tracker;
USE expense_tracker;

-- 1. USERS
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(150) UNIQUE,
    password_hash VARCHAR(255),
    google_id VARCHAR(255) UNIQUE,
    auth_provider ENUM('LOCAL', 'GOOGLE') DEFAULT 'LOCAL',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- 2. CATEGORIES
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL,
    name VARCHAR(100) NOT NULL,
    type ENUM('EXPENSE', 'INCOME') NOT NULL,
    icon VARCHAR(50),
    color VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

-- 3. TRANSACTIONS
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT NULL,
    type ENUM('EXPENSE', 'INCOME') NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description VARCHAR(255),
    transaction_date DATE NOT NULL,
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE SET NULL
);

-- 4. BUDGETS
CREATE TABLE budgets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

-- 5. BUDGET CATEGORIES
CREATE TABLE budget_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    budget_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    allocated_amount DECIMAL(12,2) NOT NULL,

    FOREIGN KEY (budget_id) REFERENCES budgets(id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE CASCADE,

    UNIQUE (budget_id, category_id)
);

-- 6. SAVINGS GOALS
CREATE TABLE savings_goals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    target_amount DECIMAL(12,2) NOT NULL,
    current_amount DECIMAL(12,2) DEFAULT 0.00,
    target_date DATE,
    status ENUM('IN_PROGRESS', 'COMPLETED')
        DEFAULT 'IN_PROGRESS',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);


--FOR CATEGORIES
INSERT INTO categories (user_id, name, type, icon, color, is_default)
VALUES
(NULL, 'Food', 'EXPENSE', 'utensils', '#F59E0B', 1),
(NULL, 'Transportation', 'EXPENSE', 'car', '#3B82F6', 1),
(NULL, 'Shopping', 'EXPENSE', 'shopping-bag', '#EC4899', 1),
(NULL, 'Bills', 'EXPENSE', 'receipt', '#8B5CF6', 1),
(NULL, 'Entertainment', 'EXPENSE', 'gamepad-2', '#14B8A6', 1),
(NULL, 'Health', 'EXPENSE', 'heart-pulse', '#EF4444', 1),
(NULL, 'Salary', 'INCOME', 'wallet', '#22C55E', 1),
(NULL, 'Business', 'INCOME', 'briefcase', '#0EA5E9', 1),
(NULL, 'Allowance', 'INCOME', 'coins', '#A855F7', 1),
(NULL, 'Other Income', 'INCOME', 'plus-circle', '#64748B', 1);
```

Configure your database credentials in the backend's `application.properties` file.

Example:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/expense_tracker
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

*Use your actual database credentials. Do not commit passwords or other sensitive information to GitHub.*

### 3. Run the Backend

From the project root directory, run:

```bash
mvn spring-boot:run
```

The Spring Boot backend should run at:

```text
http://localhost:8080
```

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd expense-tracker-frontend
```

Install the dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The frontend should be accessible at:

```text
http://localhost:5173
```

## 🔄 Application Workflow

1. Users access the application through the React frontend.
2. Users register or log in to their accounts.
3. Financial information is submitted through the frontend.
4. Spring Boot processes requests through REST API endpoints.
5. Spring Data JPA communicates with the MySQL database.
6. The frontend displays updated financial information and reports.

## 🎯 Project Objectives

- Develop a full-stack web application using Java and React.
- Apply object-oriented programming and backend development concepts.
- Implement RESTful API communication between frontend and backend.
- Practice database management using MySQL.
- Provide users with an organized way to manage personal finances.
- Develop practical experience in full-stack application development.

## 👨‍💻 Developer

**Developed by:** Zeninso

**Project:** Java Project – Expense Tracker

**Repository:** [Java-Project-Expense-Tracker](https://github.com/Zeninso/Java-Project-Expense-Tracker)

---

⭐ If you find this project interesting, feel free to explore the repository!
