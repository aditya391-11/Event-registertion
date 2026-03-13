// -----------------------------
// 📦 Required Modules
// -----------------------------
const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");
const nodemailer = require("nodemailer");

// -----------------------------
// ⚙️ App Setup
// -----------------------------
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serves HTML/CSS/JS files

// -----------------------------
// 📁 File Setup
// -----------------------------
const DATA_FILE = path.join(__dirname, "registrations.json");

// Helper: Read existing data
function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]", "utf8");
    }
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading data:", err);
    return [];
  }
}

// Helper: Save data
function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error saving data:", err);
  }
}

// -----------------------------
// ✉️ Email Setup (Nodemailer)
// -----------------------------
// ⚠️ You must replace these with your Gmail & App Password.
// ⚠️ To create an App Password: 
// Go to Google Account → Security → App Passwords → Generate one for "Mail"
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "YOUR_EMAIL@gmail.com", // 👉 Replace this
    pass: "YOUR_APP_PASSWORD"     // 👉 Replace this
  }
});

// -----------------------------
// 🟢 POST /register — Add new registration
// -----------------------------
app.post("/register", async (req, res) => {
  const { name, email, phone, event } = req.body;

  if (!name || !email || !phone || !event) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const registrations = readData();
  const newRegistration = {
    id: Date.now(),
    name,
    email,
    phone,
    event,
    dateTime: new Date().toLocaleString()
  };

  registrations.push(newRegistration);
  saveData(registrations);

  // ✉️ Send confirmation email
  const mailOptions = {
    from: "YOUR_EMAIL@gmail.com",
    to: email,
    subject: `Registration Confirmed for ${event}`,
    text: `Hello ${name},\n\nYou have successfully registered for "${event}".\n\nThank you!\nEvent Management Team`
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${email}`);
  } catch (err) {
    console.error("⚠️ Email sending failed:", err.message);
  }

  res.status(201).json({ message: "Registration saved successfully." });
});

// -----------------------------
// 🟡 GET /registrations — View all
// -----------------------------
app.get("/registrations", (req, res) => {
  const data = readData();
  res.json(data);
});

// -----------------------------
// 🔴 DELETE /registrations/:id — Remove one
// -----------------------------
app.delete("/registrations/:id", (req, res) => {
  const id = parseInt(req.params.id);
  let registrations = readData();
  const exists = registrations.some(r => r.id === id);

  if (!exists) {
    return res.status(404).json({ message: "Registration not found" });
  }

  registrations = registrations.filter(r => r.id !== id);
  saveData(registrations);

  res.json({ message: "Registration deleted successfully" });
});

// -----------------------------
// 🚀 Start the server
// -----------------------------
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
