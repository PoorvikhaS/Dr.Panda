const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");

const pool = require("./database");

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// HOME
// ==========================================

app.get("/", (req, res) => {
    res.json({
        message: "Dr.Panda backend is running 🌿🐼"
    });
});

// ==========================================
// DATABASE TEST
// ==========================================

app.get("/api/database-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            success: true,
            message:
                "Dr.Panda PostgreSQL database is connected successfully 🐘🌿",
            databaseTime: result.rows[0].now
        });

    } catch (error) {
        console.error("Database test error:", error);

        res.status(500).json({
            success: false,
            message: "PostgreSQL connection failed."
        });
    }
});

// ==========================================
// GENERATE PATIENT ID
// ==========================================

function generatePatientId() {
    const randomNumber =
        Math.floor(100000 + Math.random() * 900000);

    return `DP${randomNumber}`;
}

// ==========================================
// PATIENT SIGNUP
// ==========================================

app.post("/api/patients/signup", async (req, res) => {
    try {

        const {
            name,
            age,
            gender,
            phone,
            email,
            password,
            address
        } = req.body;

        // --------------------------------------
        // VALIDATION
        // --------------------------------------

        if (
            !name ||
            !age ||
            !gender ||
            !phone ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        // --------------------------------------
        // CHECK PHONE
        // --------------------------------------

        const phoneCheck = await pool.query(
            "SELECT patient_id FROM patients WHERE phone = $1",
            [phone]
        );

        if (phoneCheck.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message:
                    "This phone number is already registered."
            });
        }

        // --------------------------------------
        // CHECK EMAIL
        // --------------------------------------

        if (email) {

            const emailCheck = await pool.query(
                "SELECT patient_id FROM patients WHERE email = $1",
                [email]
            );

            if (emailCheck.rows.length > 0) {
                return res.status(409).json({
                    success: false,
                    message:
                        "This email is already registered."
                });
            }
        }

        // --------------------------------------
        // HASH PASSWORD
        // --------------------------------------

        const hashedPassword =
            await bcrypt.hash(password, 10);

        // --------------------------------------
        // GENERATE PERMANENT PATIENT ID
        // --------------------------------------

        const patientId =
            generatePatientId();

        // --------------------------------------
        // INSERT PATIENT
        // --------------------------------------

        const result = await pool.query(
            `INSERT INTO patients
            (
                patient_id,
                name,
                age,
                gender,
                phone,
                email,
                password,
                address
            )
            VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8)
            RETURNING
                patient_id,
                name,
                age,
                gender,
                phone,
                email,
                address,
                created_at`,
            [
                patientId,
                name,
                Number(age),
                gender,
                phone,
                email || null,
                hashedPassword,
                address || null
            ]
        );

        const patient = result.rows[0];

        // --------------------------------------
        // SUCCESS
        // --------------------------------------

        res.status(201).json({
            success: true,
            message:
                "Patient profile created successfully! 🌿",
            patient
        });

    } catch (error) {

        console.error(
            "Signup error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Unable to create patient profile."
        });
    }
});

// ==========================================
// PATIENT LOGIN
// ==========================================

app.post("/api/patients/login", async (req, res) => {
    try {

        const {
            phone,
            password
        } = req.body;

        // --------------------------------------
        // CHECK REQUIRED FIELDS
        // --------------------------------------

        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message:
                    "Please enter phone number and password."
            });
        }

        // --------------------------------------
        // FIND PATIENT
        // --------------------------------------

        const result = await pool.query(
            `SELECT *
             FROM patients
             WHERE phone = $1`,
            [phone]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Patient not found."
            });
        }

        const patient = result.rows[0];

        // --------------------------------------
        // COMPARE PASSWORD
        // --------------------------------------

        const passwordMatch =
            await bcrypt.compare(
                password,
                patient.password
            );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password."
            });
        }

        // --------------------------------------
        // REMOVE PASSWORD
        // --------------------------------------

        delete patient.password;

        // --------------------------------------
        // SUCCESS
        // --------------------------------------

        res.json({
            success: true,
            message:
                "Login successful! 🌿",
            patient: patient
        });

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Server error during login."
        });
    }
});

// ==========================================
// SERVER
// ==========================================

// Render provides process.env.PORT.
// Locally, it will use port 5000.

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(
        `Dr.Panda backend running on port ${PORT}`
    );
});