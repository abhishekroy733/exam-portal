import express from "express";
import cors from "cors";
import pg from "pg";
import nodemailer from "nodemailer";

const { Pool } = pg;

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// PostgreSQL Connection
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "exam",
  password: "my_new_password",
  port: 5432,
});

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  : null;

const sendCredentialsEmail = async ({ email, password, firstName }) => {
  if (!email || !password) {
    return { sent: false, reason: "Missing email or password" };
  }

  if (!transporter) {
    console.warn("SMTP is not configured. Skipping email notification.");
    return { sent: false, reason: "SMTP not configured" };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: "Your exam portal login details",
      html: `
        <p>Hello ${firstName || "there"},</p>
        <p>Your account has been created successfully.</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <p>Please keep this information safe.</p>
      `,
    });

    return { sent: true };
  } catch (err) {
    console.error("Failed to send registration email:", err);
    return { sent: false, reason: err.message };
  }
};

const initializeDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        firstname VARCHAR(50) NOT NULL UNIQUE,
        lastname VARCHAR(50) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        phone VARCHAR(15) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        exam_name VARCHAR(100) NOT NULL,
        question_text TEXT NOT NULL,
        option_a TEXT NOT NULL,
        option_b TEXT NOT NULL,
        option_c TEXT NOT NULL,
        option_d TEXT NOT NULL,
        correct_answer CHAR(1) NOT NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS exam_attempts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        exam_name VARCHAR(100) NOT NULL,
        score INTEGER NOT NULL,
        correct_count INTEGER NOT NULL,
        wrong_count INTEGER NOT NULL,
        unanswered_count INTEGER NOT NULL,
        attempted_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    const questionCount = await pool.query("SELECT COUNT(*)::int AS count FROM questions");

    if (questionCount.rows[0].count === 0) {
      await pool.query(`
        INSERT INTO questions (exam_name, question_text, option_a, option_b, option_c, option_d, correct_answer)
        VALUES
          ('JEE Mock Test 1', 'What is 2 + 2?', '3', '4', '5', '6', 'B'),
          ('JEE Mock Test 1', 'Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Mercury', 'B'),
          ('JEE Mock Test 1', 'What is the capital of France?', 'Berlin', 'Madrid', 'Paris', 'Rome', 'C')
      `);
    }

    console.log("Database ready.");
  } catch (err) {
    console.error("Database initialization failed:", err);
  }
};

initializeDatabase();

// Registration Route
app.post("/register", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      mobileNumber,
      email,
      password,
      sendEmail = false,
    } = req.body;

    // Check if any field is empty
    if (!firstName || !lastName || !mobileNumber || !email || !password) {
      return res.status(400).json({
        message: "Please fill all fields.",
      });
    }

    // Check if email already exists
    const emailCheck = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (emailCheck.rows.length > 0) {
      return res.status(400).json({
        message: "Email already registered.",
      });
    }

    // Check if phone already exists
    const phoneCheck = await pool.query(
      "SELECT * FROM users WHERE phone = $1",
      [mobileNumber]
    );

    if (phoneCheck.rows.length > 0) {
      return res.status(400).json({
        message: "Mobile number already registered.",
      });
    }
    const firstNameCheck = await pool.query(
  "SELECT * FROM users WHERE firstname = $1",
  [firstName]
);

if (firstNameCheck.rows.length > 0) {
  return res.status(400).json({
    message: "First name already exists.",
  });
}

    // Insert new user (store password as provided)
    await pool.query(
      `INSERT INTO users
      (firstname, lastname, email, phone, password)
      VALUES ($1, $2, $3, $4, $5)`,
      [firstName, lastName, email, mobileNumber, password]
    );

    let emailResult = { sent: false };
    if (sendEmail) {
      emailResult = await sendCredentialsEmail({ email, password, firstName });
    }

    res.status(201).json({
      message: emailResult.sent
        ? "Registration successful! Login details sent to your email."
        : "Registration successful!",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Login Route
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter email and password." });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const user = result.rows[0];
    // Compare plaintext passwords
    if (password !== user.password) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.status(200).json({ message: "Login successful!" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
});

app.get("/questions", async (req, res) => {
  try {
    const examName = req.query.exam || "JEE Mock Test 1";
    const result = await pool.query(
      "SELECT id, exam_name, question_text, option_a, option_b, option_c, option_d, correct_answer FROM questions WHERE exam_name = $1 ORDER BY id",
      [examName]
    );

    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.post("/submit-attempt", async (req, res) => {
  try {
    const { email, examName, answers = {} } = req.body;

    if (!email || !examName) {
      return res.status(400).json({ message: "Email and exam name are required." });
    }

    const userResult = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: "Invalid user." });
    }

    const userId = userResult.rows[0].id;
    const questionResult = await pool.query(
      "SELECT id, correct_answer FROM questions WHERE exam_name = $1 ORDER BY id",
      [examName]
    );

    let correct = 0;
    let wrong = 0;
    let unanswered = 0;

    for (const question of questionResult.rows) {
      const selected = answers[question.id];
      const normalizedSelected = typeof selected === 'string' && selected.startsWith('option_')
        ? selected.replace('option_', '').toUpperCase()
        : typeof selected === 'string'
          ? selected.toUpperCase()
          : '';

      if (!normalizedSelected) {
        unanswered += 1;
      } else if (normalizedSelected === question.correct_answer) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }

    const score = correct * 4 + wrong * -1;

    await pool.query(
      `INSERT INTO exam_attempts (user_id, exam_name, score, correct_count, wrong_count, unanswered_count)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, examName, score, correct, wrong, unanswered]
    );

    res.status(201).json({ score, correct, wrong, unanswered, total: questionResult.rows.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.get("/last-attempts", async (req, res) => {
  try {
    const email = req.query.email;
    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const userResult = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: "Invalid user." });
    }

    const userId = userResult.rows[0].id;
    const attempts = await pool.query(
      `SELECT DISTINCT ON (exam_name) exam_name, score, correct_count, wrong_count, unanswered_count, attempted_at
       FROM exam_attempts
       WHERE user_id = $1
       ORDER BY exam_name, attempted_at DESC`,
      [userId]
    );

    res.status(200).json(attempts.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// Test route
app.get("/", (req, res) => {
  res.send("Server is running...");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});