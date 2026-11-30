
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));

app.use(cors({
  origin: process.env.ALLOWED_ORIGIN
    ? process.env.ALLOWED_ORIGIN.split(",").map(x => x.trim())
    : false,
  methods: ["POST", "GET"],
  allowedHeaders: ["Content-Type"]
}));

app.get("/", (_req, res) =>
  res.send("Starlink Data Solution registration service is running.")
);

app.get("/health", (_req, res) =>
  res.json({ ok: true })
);

app.post("/register", async (req, res) => {
  try {
    const { fullName, phone, email, county, town, reason } = req.body || {};

    if (!fullName || !phone || !county) {
      return res.status(400).json({
        ok: false,
        message: "Please provide your full name, phone number and county."
      });
    }

    const clean = v => String(v || "").trim().slice(0, 500);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const message = `
NEW STARLINK DATA SOLUTION REGISTRATION

Full name: ${clean(fullName)}
Phone: ${clean(phone)}
Email: ${clean(email) || "Not provided"}
County: ${clean(county)}
Town/area: ${clean(town) || "Not provided"}
Service interested in: ${clean(reason) || "Not provided"}
`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO,
      subject: "New Starlink Data Solution Registration",
      text: message
    });

    res.json({
      ok: true,
      message: "Registration received successfully."
    });

  } catch (e) {
    console.error("Email delivery error:", e.message);

    res.status(500).json({
      ok: false,
      message: "Something went wrong. Please try again later."
    });
  }
});

app.listen(PORT, () =>
  console.log(`Registration service listening on ${PORT}`)
);
