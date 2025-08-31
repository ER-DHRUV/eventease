require('dotenv').config();
const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const path = require("path");
const cookieParser = require("cookie-parser");
const app = express();
const { isLoggedIn } = require("./midleware.js");
const User = require(".//models/user");
const Event = require(".//models/event");
const e = require("express");
const eventRoute = require("./routes/event");
const userRoute = require("./routes/user");

const reviewRouter= require('./routes/review.js');
const ejsMate = require('ejs-mate');
app.engine('ejs', ejsMate);
const methodOverride = require('method-override');
app.use(methodOverride('_method'));

const fileupload = require("express-fileupload");

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(cookieParser());
const mongoose = require("mongoose");
// ...existing code...
mongoose
  .connect("mongodb://localhost:27017/createuser", {})
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
// Middleware to check login

// app.get("/", (req, res) => {
//   res.render("login", { error: undefined }); // Pass error as undefined
// });

app.use(
  fileupload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
  })
);
app.use((req, res, next) => {
    
    res.locals.curUser = req.user;
    next();
});
app.use("/", userRoute);

app.use("/", eventRoute);
app.use('/event/:id/reviews', reviewRouter);


const fetch = require("node-fetch");

// Chatbot API route (Google Gemini)
// Chatbot API route (Google Gemini)
app.post("/api/chat", async (req, res) => {
  try {
    const userMessage = (req.body?.message || "").toString();
    if (!userMessage) return res.status(400).json({ error: "No message provided." });

    // --- Scope Guard ---
    const allowedKeywords = ["user", "users", "event", "events"]; // whitelist
    const isRelevant = allowedKeywords.some(word =>
      userMessage.toLowerCase().includes(word)
    );

    if (!isRelevant) {
      return res.json({
        reply: "I can only help with users or events stored in our database."
      });
    }

    // --- Database Read-Only Logic ---
    let dbReply = "";
    if (userMessage.toLowerCase().includes("user")) {
      const users = await User.find({}, "name email").limit(5);
      dbReply = "Here are some users:\n" + users.map(u => `${u.name} (${u.email})`).join("\n");
    } else if (userMessage.toLowerCase().includes("event")) {
      const events = await Event.find({}, "eventname eventdate").limit(5);
      dbReply = "Here are some events:\n" + events.map(e => `${e.eventname} on ${e.eventdate}`).join("\n");
    }

    if (dbReply) {
      return res.json({ reply: dbReply });
    }

    // --- (Optional) Fallback to Gemini if needed ---
    const GEMINI_KEY = process.env.GEMINI_API_KEY;
    const MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_KEY}`;
    const payload = { contents: [{ role: "user", parts: [{ text: userMessage }] }] };

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const txt = await resp.text();
      return res.status(502).json({ error: "Gemini API error", detail: txt });
    }

    const data = await resp.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No reply";
    res.json({ reply });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error", detail: err.message });
  }
});



app.listen(3000, () => {
  console.log("Welcome to our website");
});
