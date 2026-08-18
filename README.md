# 📦 Supply Chain Management System

A full-stack supply chain management system for demand forecasting with a producer-distributor-retailer hierarchy. Built with React, FastAPI, and PostgreSQL.

![Supply Chain System](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Material-UI](https://img.shields.io/badge/Material--UI-0081CB?style=for-the-badge&logo=material-ui&logoColor=white)

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

This Supply Chain Management System enables demand forecasting propagation from retailers through distributors to producers. The system provides a comprehensive solution for managing supply chain requirements with real-time forecasting capabilities.

### Core Functionality
- **Producer Level**: Aggregate demand from all distributors
- **Distributor Level**: Aggregate demand from all retailers
- **Retailer Level**: Individual demand forecasts

## ✨ Features

### 1. Distributor Management
- ✅ Add new distributors
- ✅ Remove existing distributors
- ✅ View distributor details (name, region, contact)
- ✅ Cascading delete (removes associated retailers and forecasts)

### 2. Retailer Management
- ✅ Add new retailers with distributor association
- ✅ Remove existing retailers
- ✅ View retailer details with distributor information
- ✅ Cascading delete (removes associated forecasts)

### 3. Forecast Management
- ✅ Update requirement forecasts for retailers
- ✅ View forecasts by retailer
- ✅ Period-based forecasting (monthly format)
- ✅ Product-wise demand tracking

### 4. Reports & Analytics
- ✅ Summary Report with charts
  - Total requirements
  - Distributor-wise breakdown
  - Bar chart visualization
  - Detailed breakdown table
- ✅ Distributor-wise Report
  - Retailer count per distributor
  - Total forecast per distributor
  - Detailed retailer forecasts

### 5. Data Management
- ✅ Export backup as JSON
- ✅ Import backup from JSON file
- ✅ Data integrity with foreign key constraints

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI Framework |
| Vite | 5.x | Build Tool |
| Material-UI | 5.x | UI Components |
| React Router DOM | 6.x | Routing |
| Recharts | 2.x | Charts & Graphs |
| React Hot Toast | 2.x | Notifications |
| Axios | 1.x | HTTP Client |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Python | 3.10+ | Programming Language |
| FastAPI | 0.104.x | Web Framework |
| SQLAlchemy | 2.x | ORM |
| Uvicorn | 0.24.x | ASGI Server |
| Pydantic | 2.x | Data Validation |
| PostgreSQL | 15+ | Database |

### Database
| Table | Description |
|-------|-------------|
| distributors | Stores distributor information |
| retailers | Stores retailer information with distributor relationship |
| products | Stores product catalog |
| forecasts | Stores demand forecasts |

## 🏗️ System Architecture
