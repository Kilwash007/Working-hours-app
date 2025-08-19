// app.js
const express = require("express");
const path = require("path");

const TIMEZONE = process.env.TIMEZONE || "Africa/Nairobi";
const WORK_START = parseInt(process.env.WORK_START || "9", 10); // 9
const WORK_END = parseInt(process.env.WORK_END || "17", 10); // 17

const app = express();
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// serve static assets
app.use(express.static(path.join(__dirname, "public")));

// helper: get time in configured timezone (fallbacks to server time)
function getTimeInfo(now = new Date()) {
  try {
    const day = new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE,
      weekday: "short",
    }).format(now);
    const hourStr = new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE,
      hour: "2-digit",
      hour12: false,
    }).format(now);
    const minuteStr = new Intl.DateTimeFormat("en-US", {
      timeZone: TIMEZONE,
      minute: "2-digit",
      hour12: false,
    }).format(now);
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);
    return { day, hour, minute, formatted: `${hourStr}:${minuteStr}` };
  } catch (e) {
    // Fallback if Intl with timezone isn't available
    const day = now.toLocaleString("en-US", { weekday: "short" });
    const hour = now.getHours();
    const minute = now.getMinutes();
    const formatted = `${String(hour).padStart(2, "0")}:${String(
      minute
    ).padStart(2, "0")}`;
    return { day, hour, minute, formatted };
  }
}

// middleware: allow only Mon-Fri and between WORK_START (inclusive) and WORK_END (exclusive)
app.use((req, res, next) => {
  const { day, hour, minute, formatted } = getTimeInfo();
  const allowedDays = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const isWorking =
    allowedDays.includes(day) && hour >= WORK_START && hour < WORK_END;

  if (isWorking) {
    return next();
  }

  // Render closed page when out of hours
  res.status(503).render("closed", {
    title: "Closed",
    currentDay: day,
    currentTime: formatted,
    timezone: TIMEZONE,
    workStart: WORK_START,
    workEnd: WORK_END,
  });
});

// ROUTES
app.get("/", (req, res) => res.render("index", { title: "Home" }));
app.get("/services", (req, res) =>
  res.render("services", { title: "Our Services" })
);
app.get("/contact", (req, res) =>
  res.render("contact", { title: "Contact Us" })
);

// 404
app.use((req, res) => res.status(404).render("404", { title: "Not found" }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT} (timezone: ${TIMEZONE})`
  );
});
