require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const Booking = require("./src/models/Booking");
const Table = require("./src/models/Table");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 5001;
const restaurants = [
  { id: "amber", name: "Amber Table", cuisine: "North Indian", area: "Main Dining", description: "Comforting Indian favourites in a warm, elegant setting.", price: "₹₹", rating: 4.7 },
  { id: "coast", name: "Coastal Leaf", cuisine: "Coastal", area: "Window & Patio", description: "Fresh coastal flavours and relaxed patio dining.", price: "₹₹₹", rating: 4.6 },
  { id: "rooftop", name: "Sky & Spice", cuisine: "Fusion", area: "Rooftop Lounge", description: "Creative small plates with a beautiful rooftop atmosphere.", price: "₹₹₹", rating: 4.8 }
];

app.get("/api/health", (_, res) => res.json({ status: "ok", project: "TableTrail" }));
app.get("/api/restaurants", (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  const cuisine = (req.query.cuisine || "").toLowerCase();
  res.json(restaurants.filter(r => (!q || `${r.name} ${r.description} ${r.cuisine}`.toLowerCase().includes(q)) && (!cuisine || r.cuisine.toLowerCase() === cuisine)));
});
app.get("/api/tables", async (req, res) => {
  try {
    const filter = req.query.restaurantId ? { restaurantId: req.query.restaurantId } : {};
    if (mongoose.connection.readyState === 1) {
      const rows = await Table.find(filter).sort({ zone: 1, number: 1 });
      return res.json(rows);
    }
    res.json(seedTables.filter(t => !req.query.restaurantId || t.restaurantId === req.query.restaurantId));
  } catch (e) { res.status(500).json({ message: "Could not load tables." }); }
});

const seedTables = ["amber","coast","rooftop"].flatMap((restaurantId, ri) =>
  Array.from({length: 8}, (_, i) => ({ _id: `${restaurantId}-${i+1}`, restaurantId, number: i+1, zone: ["Main Dining","Window & Patio","Rooftop Lounge","VIP Corner"][i%4], seats: i%3===0?2: i%3===1?4:6, status:"available" }))
);

app.post("/api/bookings", async (req, res) => {
  const { name, phone, email, date, time, guests, restaurantId, tableId, requests, occasion } = req.body;
  if (!name || !phone || !date || !time || !guests || !restaurantId || !tableId) return res.status(400).json({ message: "Please complete all required booking details." });
  const restaurant = restaurants.find(r => r.id === restaurantId);
  if (!restaurant) return res.status(400).json({ message: "Please choose a valid restaurant." });
  const code = "DE-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const data = { code, name, phone, email, date, time, guests: Number(guests), restaurantId, restaurantName: restaurant.name, tableId, requests: requests || "", occasion: occasion || "", status: "confirmed" };
  try {
    if (mongoose.connection.readyState === 1) {
      const clash = await Booking.findOne({ restaurantId, tableId, date, time, status: "confirmed" });
      if (clash) return res.status(409).json({ message: "That table is already booked for this time. Please choose another." });
      const saved = await Booking.create(data);
      return res.status(201).json(saved);
    }
    res.status(201).json({ ...data, _id: code, demoMode: true });
  } catch (e) { res.status(500).json({ message: "Booking could not be saved." }); }
});
app.get("/api/bookings", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json([]);
    const filter = {};
    if (req.query.email) filter.email = req.query.email;
    if (req.query.date) filter.date = req.query.date;
    if (req.query.status) filter.status = req.query.status;
    res.json(await Booking.find(filter).sort({ createdAt: -1 }));
  } catch (e) { res.status(500).json({ message: "Could not load bookings." }); }
});
app.patch("/api/bookings/:id/cancel", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: "Connect MongoDB to manage saved bookings." });
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status: "cancelled" }, { new: true });
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json(booking);
  } catch (e) { res.status(400).json({ message: "Invalid booking ID." }); }
});
app.post("/api/admin/login", (req, res) => {
  const email = process.env.ADMIN_EMAIL || "admin@tabletrail.com";
  const password = process.env.ADMIN_PASSWORD || "change-this-password";
  if (req.body.email === email && req.body.password === password) return res.json({ success: true, message: "Login successful." });
  res.status(401).json({ message: "Incorrect admin email or password." });
});
app.get("/api/admin/stats", async (_, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json({ total: 0, confirmed: 0, cancelled: 0, demoMode: true });
    const [total, confirmed, cancelled] = await Promise.all([
      Booking.countDocuments(), Booking.countDocuments({status:"confirmed"}), Booking.countDocuments({status:"cancelled"})
    ]);
    res.json({ total, confirmed, cancelled });
  } catch (e) { res.status(500).json({ message: "Could not load statistics." }); }
});
app.get("/api/admin/bookings", async (_, res) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.json([]);
    res.json(await Booking.find().sort({createdAt:-1}));
  } catch (e) { res.status(500).json({message:"Could not load reservations."}); }
});

app.get("*", (_, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tabletrail")
  .then(() => console.log("MongoDB connected"))
  .catch(() => console.log("MongoDB unavailable: demo mode is active; bookings are not persisted."));
app.listen(PORT, () => console.log(`TableTrail running at http://localhost:${PORT}`));