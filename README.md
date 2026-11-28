# TableTrail – Smart Restaurant Booking System

**Student:** MD Mesba Uddin  
**Student ID:** BWU/BCA/24/370  
**Project type:** Full-stack web development project

TableTrail is an original restaurant reservation application inspired by common restaurant-booking workflows. It is not a copy of the reference repository.

## Main features
- Restaurant discovery and cuisine search
- Reservation form with guest, date, time, dining zone and table selection
- Unique reservation confirmation code
- Optional occasion and special-request fields
- Customer booking lookup and cancellation (MongoDB mode)
- Admin sign-in, booking overview and summary statistics
- MongoDB persistence using Mongoose
- Responsive customer interface

## Additional features
- Cuisine filtering
- Occasion selection (birthday, anniversary, family gathering)
- Dietary needs / seating preference field for special requests
- Dashboard statistics

## Technology
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js and Express
- Database: MongoDB with Mongoose

## Requirements
Install Node.js (LTS) and MongoDB, or use a MongoDB Atlas connection string.

## Run the project
1. Extract the ZIP and open the `TableTrail` folder in VS Code.
2. Open a terminal in this folder and run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to a new file named `.env`.
4. Set `MONGO_URI` to your local MongoDB URI or MongoDB Atlas connection string.
5. Change `ADMIN_PASSWORD` in `.env` to a password of your own.
6. Start the application:
   ```bash
   npm start
   ```
7. Open `http://localhost:5001`.

## Demo admin credentials
- Email: `admin@tabletrail.com`
- Password: `change-this-password`

These are development defaults only. Change them before sharing or deploying the project.

## Important notes
- The interface and booking confirmation can be previewed without MongoDB.
- Without MongoDB, bookings are demo-only and are not permanently saved. Customer booking history, cancellation, and admin booking lists require a working MongoDB connection.
- The current admin login is a basic academic-project demonstration. Before public deployment, add secure password hashing, session/JWT authentication, authorization middleware, rate limiting, validation, and HTTPS.
- The sample restaurants and table inventory are demonstration data.

## Project structure
```text
TableTrail/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   └── models/
│       ├── Booking.js
│       └── Table.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server health |
| GET | `/api/restaurants` | Restaurant search |
| GET | `/api/tables` | Table inventory |
| POST | `/api/bookings` | Create reservation |
| GET | `/api/bookings?email=` | Find reservations |
| PATCH | `/api/bookings/:id/cancel` | Cancel reservation |
| POST | `/api/admin/login` | Admin login |
| GET | `/api/admin/stats` | Dashboard counts |
| GET | `/api/admin/bookings` | Admin reservation list |

## Academic project note
This project is prepared as a learning starter. Review the code, understand each module, test it, and be ready to explain the database, API routes, booking flow and limitations during your project evaluation.
