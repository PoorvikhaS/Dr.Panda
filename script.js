/* =========================================================
   DR.PANDA - MAIN JAVASCRIPT
   Complete Authentication + Patient + Doctor System
   Backend: Node/Express + PostgreSQL
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const API_URL = "https://dr-panda.onrender.com";


/* =========================================================
   GENERAL HELPERS
========================================================= */

function getJSON(key) {

    const value = localStorage.getItem(key);

    if (!value) {
        return null;
    }

    try {
        return JSON.parse(value);
    } catch (error) {

        console.error(
            `Error reading ${key}:`,
            error
        );

        return null;
    }
}


function setJSON(key, value) {

    localStorage.setItem(
        key,
        JSON.stringify(value)
    );
}


function showMessage(
    element,
    text,
    color = "#c62828"
) {

    if (!element) {
        return;
    }

    element.textContent = text;
    element.style.color = color;
}


/* =========================================================
   PATIENT SESSION
========================================================= */

function getPatient() {

    return getJSON("patient");
}


function getSugarRecords() {

    const records =
        localStorage.getItem("values");

    if (!records) {
        return [];
    }

    try {

        return JSON.parse(records);

    } catch (error) {

        console.error(
            "Sugar records error:",
            error
        );

        return [];
    }
}


/* =========================================================
   PATIENT LOGIN
========================================================= */

const patientLoginForm =
    document.getElementById(
        "patientLoginForm"
    );


if (patientLoginForm) {

    patientLoginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const phoneInput =
                document.getElementById(
                    "loginPhone"
                );

            const passwordInput =
                document.getElementById(
                    "loginPassword"
                );

            const message =
                document.getElementById(
                    "loginMessage"
                );


            const phone =
                phoneInput.value.trim();

            const password =
                passwordInput.value;


            if (!phone || !password) {

                showMessage(
                    message,
                    "Please enter phone number and password."
                );

                return;
            }


            showMessage(
                message,
                "Logging in...",
                "#2e7d32"
            );


            try {

                const response =
                    await fetch(
                        `${API_URL}/api/patients/login`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({
                                phone: phone,
                                password: password
                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showMessage(
                        message,
                        data.message ||
                        "Invalid phone number or password."
                    );

                    return;
                }


                /* SAVE PATIENT */

                if (data.patient) {

                    setJSON(
                        "patient",
                        data.patient
                    );

                    localStorage.setItem(
                        "patientId",
                        data.patient.patient_id
                    );

                    localStorage.setItem(
                        "user",
                        data.patient.name
                    );
                }


                localStorage.setItem(
                    "userRole",
                    "patient"
                );

                localStorage.setItem(
                    "loggedIn",
                    "true"
                );


                showMessage(
                    message,
                    "Login successful! 🌿🐼",
                    "#2e7d32"
                );


                setTimeout(
                    function () {

                        window.location.href =
                            "home.html";

                    },
                    600
                );


            } catch (error) {

                console.error(
                    "Patient login error:",
                    error
                );


                showMessage(
                    message,
                    "Cannot connect to Dr.Panda server. Make sure the backend is running."
                );
            }

        }
    );
}


/* =========================================================
   PATIENT SIGNUP
========================================================= */

const patientSignupForm =
    document.getElementById(
        "patientSignupForm"
    );


if (patientSignupForm) {

    patientSignupForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "signupMessage"
                );


            const name =
                document.getElementById(
                    "signupName"
                ).value.trim();


            const age =
                document.getElementById(
                    "signupAge"
                ).value;


            const gender =
                document.getElementById(
                    "signupGender"
                ).value;


            const phone =
                document.getElementById(
                    "signupPhone"
                ).value.trim();


            const email =
                document.getElementById(
                    "signupEmail"
                ).value.trim();


            const address =
                document.getElementById(
                    "signupAddress"
                ).value.trim();


            const password =
                document.getElementById(
                    "signupPassword"
                ).value;


            /* VALIDATION */

            if (
                !name ||
                !age ||
                !gender ||
                !phone ||
                !password
            ) {

                showMessage(
                    message,
                    "Please fill all required fields."
                );

                return;
            }


            if (password.length < 6) {

                showMessage(
                    message,
                    "Password must contain at least 6 characters."
                );

                return;
            }


            showMessage(
                message,
                "Creating your patient account...",
                "#2e7d32"
            );


            try {

                const response =
                    await fetch(
                        `${API_URL}/api/patients/signup`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                name: name,

                                age: Number(age),

                                gender: gender,

                                phone: phone,

                                email:
                                    email || null,

                                password:
                                    password,

                                address:
                                    address || null

                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showMessage(
                        message,
                        data.message ||
                        "Patient registration failed."
                    );

                    return;
                }


                /* SAVE PATIENT */

                if (data.patient) {

                    setJSON(
                        "patient",
                        data.patient
                    );

                    localStorage.setItem(
                        "patientId",
                        data.patient.patient_id
                    );

                    localStorage.setItem(
                        "user",
                        data.patient.name
                    );
                }


                localStorage.setItem(
                    "userRole",
                    "patient"
                );

                localStorage.setItem(
                    "loggedIn",
                    "true"
                );


                message.innerHTML = `
                    🎉 Account created successfully!<br><br>

                    Your Patient ID:<br>

                    <strong>
                        ${data.patient?.patient_id || "Generated"}
                    </strong>

                    <br><br>

                    Redirecting to dashboard...
                `;

                message.style.color =
                    "#1b5e20";


                setTimeout(
                    function () {

                        window.location.href =
                            "home.html";

                    },
                    2000
                );


            } catch (error) {

                console.error(
                    "Patient signup error:",
                    error
                );


                showMessage(
                    message,
                    "Cannot connect to Dr.Panda server. Make sure the backend is running."
                );
            }

        }
    );
}


/* =========================================================
   PATIENT LOGIN PAGE UI
========================================================= */

function showSignup() {

    const login =
        document.getElementById(
            "patientLoginSection"
        );

    const signup =
        document.getElementById(
            "patientSignupSection"
        );


    if (login) {

        login.classList.add(
            "hidden"
        );
    }


    if (signup) {

        signup.classList.remove(
            "hidden"
        );
    }
}


function showPatientLogin() {

    const login =
        document.getElementById(
            "patientLoginSection"
        );

    const signup =
        document.getElementById(
            "patientSignupSection"
        );


    if (signup) {

        signup.classList.add(
            "hidden"
        );
    }


    if (login) {

        login.classList.remove(
            "hidden"
        );
    }
}


function goToDoctorLogin() {

    window.location.href =
        "doctor-login.html";
}


function goToPatientLogin() {

    window.location.href =
        "index.html";
}


/* =========================================================
   DOCTOR AUTH UI
========================================================= */

function showDoctorLogin() {

    const login =
        document.getElementById(
            "doctorLoginSection"
        );

    const signup =
        document.getElementById(
            "doctorSignupSection"
        );

    const verification =
        document.getElementById(
            "doctorVerificationSection"
        );


    if (login) {

        login.classList.remove(
            "hidden"
        );
    }


    if (signup) {

        signup.classList.add(
            "hidden"
        );
    }


    if (verification) {

        verification.classList.add(
            "hidden"
        );
    }
}


function showDoctorSignup() {

    const login =
        document.getElementById(
            "doctorLoginSection"
        );

    const signup =
        document.getElementById(
            "doctorSignupSection"
        );

    const verification =
        document.getElementById(
            "doctorVerificationSection"
        );


    if (login) {

        login.classList.add(
            "hidden"
        );
    }


    if (signup) {

        signup.classList.remove(
            "hidden"
        );
    }


    if (verification) {

        verification.classList.add(
            "hidden"
        );
    }
}


function showDoctorVerification() {

    const login =
        document.getElementById(
            "doctorLoginSection"
        );

    const signup =
        document.getElementById(
            "doctorSignupSection"
        );

    const verification =
        document.getElementById(
            "doctorVerificationSection"
        );


    if (login) {

        login.classList.add(
            "hidden"
        );
    }


    if (signup) {

        signup.classList.add(
            "hidden"
        );
    }


    if (verification) {

        verification.classList.remove(
            "hidden"
        );
    }
}


/* =========================================================
   DOCTOR SIGNUP
========================================================= */

const doctorSignupForm =
    document.getElementById(
        "doctorSignupForm"
    );


if (doctorSignupForm) {

    doctorSignupForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "doctorSignupMessage"
                );


            const name =
                document.getElementById(
                    "doctorName"
                ).value.trim();


            const phone =
                document.getElementById(
                    "doctorPhone"
                ).value.trim();


            const email =
                document.getElementById(
                    "doctorEmail"
                ).value.trim();


            const specialization =
                document.getElementById(
                    "doctorSpecialization"
                ).value;


            const registrationNumber =
                document.getElementById(
                    "medicalRegistrationNumber"
                ).value.trim();


            const qualification =
                document.getElementById(
                    "doctorQualification"
                ).value.trim();


            const password =
                document.getElementById(
                    "doctorPassword"
                ).value;


            const confirmPassword =
                document.getElementById(
                    "doctorConfirmPassword"
                ).value;


            /* VALIDATION */

            if (
                !name ||
                !phone ||
                !email ||
                !specialization ||
                !registrationNumber ||
                !qualification ||
                !password ||
                !confirmPassword
            ) {

                showMessage(
                    message,
                    "Please fill all doctor registration fields."
                );

                return;
            }


            if (password.length < 6) {

                showMessage(
                    message,
                    "Password must contain at least 6 characters."
                );

                return;
            }


            if (
                password !==
                confirmPassword
            ) {

                showMessage(
                    message,
                    "Passwords do not match."
                );

                return;
            }


            if (
                registrationNumber.length < 4
            ) {

                showMessage(
                    message,
                    "Please enter a valid medical registration number."
                );

                return;
            }


            showMessage(
                message,
                "Submitting doctor registration for verification...",
                "#287d35"
            );


            /*
             * IMPORTANT
             *
             * Doctor verification should happen
             * through the backend.
             *
             * The backend should verify the
             * medical registration number before
             * creating an active doctor account.
             */

            try {

                const response =
                    await fetch(
                        `${API_URL}/api/doctors/signup`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                name: name,

                                phone: phone,

                                email: email,

                                specialization:
                                    specialization,

                                registrationNumber:
                                    registrationNumber,

                                qualification:
                                    qualification,

                                password:
                                    password

                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showMessage(
                        message,
                        data.message ||
                        "Doctor registration failed."
                    );

                    return;
                }


                /*
                 * Backend should return a
                 * pending registration.
                 */

                setJSON(
                    "pendingDoctor",
                    data.doctor || data
                );


                /* DISPLAY VERIFICATION DATA */

                const verificationName =
                    document.getElementById(
                        "verificationDoctorName"
                    );

                const verificationRegistration =
                    document.getElementById(
                        "verificationRegistrationNumber"
                    );

                const verificationSpecialization =
                    document.getElementById(
                        "verificationSpecialization"
                    );


                if (verificationName) {

                    verificationName.textContent =
                        name;
                }


                if (verificationRegistration) {

                    verificationRegistration.textContent =
                        registrationNumber;
                }


                if (verificationSpecialization) {

                    verificationSpecialization.textContent =
                        specialization;
                }


                showDoctorVerification();


            } catch (error) {

                console.error(
                    "Doctor signup error:",
                    error
                );


                showMessage(
                    message,
                    "Cannot connect to Dr.Panda server. Make sure the backend is running."
                );
            }

        }
    );
}


/* =========================================================
   DOCTOR VERIFICATION
========================================================= */

async function verifyDoctor() {

    const codeInput =
        document.getElementById(
            "doctorVerificationCode"
        );


    const message =
        document.getElementById(
            "doctorVerificationMessage"
        );


    const code =
        codeInput
            ? codeInput.value.trim()
            : "";


    const pendingDoctor =
        getJSON(
            "pendingDoctor"
        );


    if (!pendingDoctor) {

        showMessage(
            message,
            "Doctor registration information was not found."
        );

        return;
    }


    if (!code) {

        showMessage(
            message,
            "Please enter the verification code."
        );

        return;
    }


    showMessage(
        message,
        "Verifying doctor credentials...",
        "#287d35"
    );


    try {

        const response =
            await fetch(
                `${API_URL}/api/doctors/verify`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        doctorId:
                            pendingDoctor.doctorId ||
                            pendingDoctor.id ||
                            null,

                        registrationNumber:
                            pendingDoctor.registrationNumber,

                        verificationCode:
                            code

                    })
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            showMessage(
                message,
                data.message ||
                "Doctor verification failed."
            );

            return;
        }


        /*
         * Backend has successfully verified
         * the doctor.
         */

        const doctor =
            data.doctor ||
            data;


        setJSON(
            "doctorAccount",
            doctor
        );


        localStorage.removeItem(
            "pendingDoctor"
        );


        const doctorId =
            doctor.doctor_id ||
            doctor.doctorId ||
            data.doctorId;


        showMessage(
            message,
            `Doctor verified successfully! Your Doctor ID is ${doctorId}`,
            "#287d35"
        );


        setTimeout(
            function () {

                showDoctorLogin();


                const loginId =
                    document.getElementById(
                        "doctorLoginId"
                    );


                if (loginId && doctorId) {

                    loginId.value =
                        doctorId;
                }

            },
            1800
        );


    } catch (error) {

        console.error(
            "Doctor verification error:",
            error
        );


        showMessage(
            message,
            "Cannot connect to Dr.Panda server. Make sure the backend is running."
        );
    }
}


/* =========================================================
   DOCTOR LOGIN
========================================================= */

const doctorLoginForm =
    document.getElementById(
        "doctorLoginForm"
    );


if (doctorLoginForm) {

    doctorLoginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const doctorId =
                document
                    .getElementById(
                        "doctorLoginId"
                    )
                    .value
                    .trim()
                    .toUpperCase();


            const password =
                document
                    .getElementById(
                        "doctorLoginPassword"
                    )
                    .value;


            const message =
                document.getElementById(
                    "doctorLoginMessage"
                );


            if (
                !doctorId ||
                !password
            ) {

                showMessage(
                    message,
                    "Please enter Doctor ID and password."
                );

                return;
            }


            showMessage(
                message,
                "Logging in...",
                "#287d35"
            );


            try {

                const response =
                    await fetch(
                        `${API_URL}/api/doctors/login`,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body: JSON.stringify({

                                doctorId:
                                    doctorId,

                                password:
                                    password

                            })
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showMessage(
                        message,
                        data.message ||
                        "Invalid Doctor ID or password."
                    );

                    return;
                }


                const doctor =
                    data.doctor ||
                    data;


                /*
                 * Save doctor session.
                 */

                setJSON(
                    "doctorAccount",
                    doctor
                );


                localStorage.setItem(
                    "doctorLoggedIn",
                    "true"
                );


                localStorage.setItem(
                    "userRole",
                    "doctor"
                );


                localStorage.setItem(
                    "loggedIn",
                    "true"
                );


                localStorage.setItem(
                    "loggedDoctorId",
                    doctor.doctor_id ||
                    doctor.doctorId ||
                    doctorId
                );


                showMessage(
                    message,
                    "Login successful! Redirecting...",
                    "#287d35"
                );


                setTimeout(
                    function () {

                        window.location.href =
                            "doctor-dashboard.html";

                    },
                    700
                );


            } catch (error) {

                console.error(
                    "Doctor login error:",
                    error
                );


                showMessage(
                    message,
                    "Cannot connect to Dr.Panda server. Make sure the backend is running."
                );
            }

        }
    );
}


/* =========================================================
   PATIENT PAGE PROTECTION
========================================================= */

function protectPatientPage() {

    const loggedIn =
        localStorage.getItem(
            "loggedIn"
        );


    const role =
        localStorage.getItem(
            "userRole"
        );


    if (
        loggedIn !== "true" ||
        role !== "patient"
    ) {

        window.location.href =
            "index.html";
    }
}


/* =========================================================
   DOCTOR PAGE PROTECTION
========================================================= */

function protectDoctorPage() {

    const loggedIn =
        localStorage.getItem(
            "loggedIn"
        );


    const role =
        localStorage.getItem(
            "userRole"
        );


    const doctorLoggedIn =
        localStorage.getItem(
            "doctorLoggedIn"
        );


    if (
        loggedIn !== "true" ||
        role !== "doctor" ||
        doctorLoggedIn !== "true"
    ) {

        window.location.href =
            "doctor-login.html";
    }
}


/* =========================================================
   CURRENT PAGE
========================================================= */

const currentPage =
    window.location.pathname
        .split("/")
        .pop();


/* =========================================================
   PATIENT PAGES
========================================================= */

const patientPages = [

    "home.html",

    "test.html",

    "history.html",

    "profile.html"

];


if (
    patientPages.includes(
        currentPage
    )
) {

    protectPatientPage();
}


/* =========================================================
   DOCTOR PAGES
========================================================= */

const doctorPages = [

    "doctor-dashboard.html",

    "doctor-access.html"

];


if (
    doctorPages.includes(
        currentPage
    )
) {

    protectDoctorPage();
}


/* =========================================================
   USER DISPLAY
========================================================= */

function loadUserDisplay() {

    const element =
        document.getElementById(
            "userDisplay"
        );


    if (!element) {
        return;
    }


    const patient =
        getPatient();


    if (patient) {

        element.innerText =
            "Hello, " +
            patient.name +
            " 👋";
    }
}


loadUserDisplay();


/* =========================================================
   PATIENT PROFILE
========================================================= */

function loadPatientProfile() {

    const patient =
        getPatient();


    if (!patient) {
        return;
    }


    const fields = {

        patientId:
            patient.patient_id ||
            patient.patientId ||
            "Not available",

        profileName:
            patient.name ||
            "Not available",

        profileAge:
            patient.age
                ? patient.age + " years"
                : "Not available",

        profileGender:
            patient.gender ||
            "Not provided",

        profilePhone:
            patient.phone ||
            "Not provided",

        profileEmail:
            patient.email ||
            "Not provided",

        profileAddress:
            patient.address ||
            "Not provided",

        profileDisplayName:
            patient.name ||
            "Patient"

    };


    Object.keys(fields)
        .forEach(
            function (id) {

                const element =
                    document.getElementById(
                        id
                    );


                if (element) {

                    element.innerText =
                        fields[id];
                }
            }
        );
}


loadPatientProfile();


/* =========================================================
   NAVIGATION
========================================================= */

function goToTest() {

    window.location.href =
        "test.html";
}


function goHome() {

    window.location.href =
        "home.html";
}


function goToSignup() {

    window.location.href =
        "index.html";
}


function goToDoctorAccess() {

    window.location.href =
        "doctor-access.html";
}


/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    /*
     * Determine which user is logged in.
     */

    const role =
        localStorage.getItem(
            "userRole"
        );


    if (role === "doctor") {

        localStorage.removeItem(
            "doctorLoggedIn"
        );

        localStorage.removeItem(
            "loggedDoctorId"
        );

        localStorage.removeItem(
            "doctorAccount"
        );

        localStorage.removeItem(
            "userRole"
        );

        localStorage.removeItem(
            "loggedIn"
        );


        window.location.href =
            "doctor-login.html";


        return;
    }


    /*
     * Patient logout
     */

    localStorage.removeItem(
        "loggedIn"
    );

    localStorage.removeItem(
        "userRole"
    );


    /*
     * Patient account itself remains.
     */

    window.location.href =
        "index.html";
}


/* =========================================================
   SAVE SUGAR TEST
========================================================= */

function saveAll() {

    const valueInput =
        document.getElementById(
            "value"
        );


    const foodInput =
        document.getElementById(
            "food"
        );


    const timeInput =
        document.getElementById(
            "time"
        );


    const foodTimingInput =
        document.getElementById(
            "foodTiming"
        );


    if (
        !valueInput ||
        !foodInput ||
        !timeInput
    ) {

        console.error(
            "Test form fields not found."
        );

        return;
    }


    const value =
        valueInput.value.trim();


    const food =
        foodInput.value.trim();


    const time =
        timeInput.value;


    const foodTiming =
        foodTimingInput
            ? foodTimingInput.value
            : "Not specified";


    if (!value) {

        alert(
            "Please enter sugar value."
        );

        return;
    }


    if (!food) {

        alert(
            "Please enter the food taken."
        );

        return;
    }


    if (!time) {

        alert(
            "Please select the test time."
        );

        return;
    }


    const data =
        getSugarRecords();


    data.push({

        value:
            Number(value),

        food:
            food,

        foodTiming:
            foodTiming,

        time:
            formatDateTime(time),

        rawTime:
            time,

        createdAt:
            new Date().toISOString()

    });


    localStorage.setItem(
        "values",
        JSON.stringify(data)
    );


    alert(
        "Sugar test saved successfully! ✅"
    );


    window.location.href =
        "home.html";
}


/* =========================================================
   FORMAT DATE + TIME
========================================================= */

function formatDateTime(
    dateTime
) {

    const date =
        new Date(
            dateTime
        );


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return dateTime;
    }


    return date.toLocaleString(
        "en-IN",
        {
            day: "2-digit",

            month: "short",

            year: "numeric",

            hour: "2-digit",

            minute: "2-digit",

            hour12: true
        }
    );
}


/* =========================================================
   DASHBOARD DATA
========================================================= */

function loadDashboardData() {

    const data =
        getSugarRecords();


    const lastVal =
        document.getElementById(
            "lastVal"
        );


    const avgVal =
        document.getElementById(
            "avgVal"
        );


    const countVal =
        document.getElementById(
            "countVal"
        );


    if (
        !lastVal ||
        !avgVal ||
        !countVal
    ) {

        return;
    }


    if (
        data.length === 0
    ) {

        lastVal.innerText =
            "0";

        avgVal.innerText =
            "0";

        countVal.innerText =
            "0";

        return;
    }


    const values =
        data.map(
            function (item) {

                return Number(
                    item.value
                );

            }
        );


    const latest =
        values[
            values.length - 1
        ];


    const average =
        values.reduce(
            function (
                total,
                value
            ) {

                return total +
                    value;

            },
            0
        ) / values.length;


    lastVal.innerText =
        latest;


    avgVal.innerText =
        average.toFixed(1);


    countVal.innerText =
        values.length;
}


loadDashboardData();


/* =========================================================
   DASHBOARD GRAPH
========================================================= */

function loadDashboardChart() {

    const canvas =
        document.getElementById(
            "myChart"
        );


    if (!canvas) {
        return;
    }


    if (
        typeof Chart ===
        "undefined"
    ) {

        console.warn(
            "Chart.js not loaded."
        );

        return;
    }


    const data =
        getSugarRecords();


    const values =
        data.map(
            function (item) {

                return Number(
                    item.value
                );

            }
        );


    const labels =
        data.map(
            function (
                item,
                index
            ) {

                return "Test " +
                    (index + 1);

            }
        );


    new Chart(
        canvas,
        {

            type: "line",

            data: {

                labels:
                    labels,

                datasets: [

                    {

                        label:
                            "Sugar Levels",

                        data:
                            values,

                        fill:
                            false,

                        tension:
                            0.3,

                        borderWidth:
                            3,

                        pointRadius:
                            5

                    }

                ]

            },

            options: {

                responsive:
                    true,

                maintainAspectRatio:
                    false,

                plugins: {

                    legend: {

                        display:
                            true

                    }

                },

                scales: {

                    y: {

                        beginAtZero:
                            false

                    }

                }

            }

        }
    );
}


loadDashboardChart();


/* =========================================================
   HISTORY PAGE
========================================================= */

function loadHistoryPage() {

    const container =
        document.getElementById(
            "historyList"
        );


    const emptyMsg =
        document.getElementById(
            "emptyMsg"
        );


    if (
        !container ||
        !emptyMsg
    ) {

        return;
    }


    const data =
        getSugarRecords();


    container.innerHTML =
        "";


    if (
        data.length === 0
    ) {

        emptyMsg.style.display =
            "block";

        return;
    }


    emptyMsg.style.display =
        "none";


    data
        .slice()
        .reverse()
        .forEach(
            function (
                item,
                reverseIndex
            ) {

                const originalIndex =
                    data.length -
                    1 -
                    reverseIndex;


                const div =
                    document.createElement(
                        "div"
                    );


                div.className =
                    "history-item";


                let statusClass =
                    "normal";


                if (
                    Number(
                        item.value
                    ) > 250
                ) {

                    statusClass =
                        "high";

                } else if (
                    Number(
                        item.value
                    ) < 100
                ) {

                    statusClass =
                        "low";
                }


                div.innerHTML = `

                    <div class="history-info">

                        <strong
                            class="sugar-value ${statusClass}"
                        >
                            ${item.value}
                            mg/dL
                        </strong>

                        <span>
                            🍽️
                            ${item.food}
                        </span>

                        <span>
                            🕐
                            ${item.time}
                        </span>

                        <span>
                            ${item.foodTiming || ""}
                        </span>

                    </div>

                    <button
                        class="delete-btn"
                        onclick="deleteValue(${originalIndex})"
                    >
                        Delete
                    </button>

                `;


                container.appendChild(
                    div
                );

            }
        );
}


loadHistoryPage();


/* =========================================================
   DELETE HISTORY RECORD
========================================================= */

function deleteValue(
    index
) {

    const data =
        getSugarRecords();


    if (
        index < 0 ||
        index >= data.length
    ) {

        return;
    }


    const confirmDelete =
        confirm(
            "Delete this sugar record?"
        );


    if (!confirmDelete) {
        return;
    }


    data.splice(
        index,
        1
    );


    localStorage.setItem(
        "values",
        JSON.stringify(data)
    );


    location.reload();
}


/* =========================================================
   DOCTOR PATIENT ACCESS
========================================================= */

const doctorAccessForm =
    document.getElementById(
        "doctorAccessForm"
    );


if (doctorAccessForm) {

    doctorAccessForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const searchInput =
                document.getElementById(
                    "patientSearchId"
                );


            const message =
                document.getElementById(
                    "doctorAccessMessage"
                );


            const result =
                document.getElementById(
                    "patientResult"
                );


            const searchId =
                searchInput.value
                    .trim()
                    .toUpperCase();


            if (!searchId) {

                showMessage(
                    message,
                    "Please enter a Patient ID."
                );

                return;
            }


            showMessage(
                message,
                "Searching for patient...",
                "#287d35"
            );


            if (result) {

                result.classList.add(
                    "hidden"
                );
            }


            try {

                /*
                 * Doctor Patient Access
                 *
                 * Backend should verify that
                 * the logged-in doctor is allowed
                 * to access this patient.
                 */

                const doctorId =
                    localStorage.getItem(
                        "loggedDoctorId"
                    );


                const response =
                    await fetch(
                        `${API_URL}/api/doctors/patients/${encodeURIComponent(searchId)}`,
                        {
                            method: "GET",

                            headers: {

                                "Content-Type":
                                    "application/json",

                                "X-Doctor-ID":
                                    doctorId || ""

                            }
                        }
                    );


                const data =
                    await response.json();


                if (!response.ok) {

                    showMessage(
                        message,
                        data.message ||
                        "Patient not found."
                    );

                    return;
                }


                const patient =
                    data.patient ||
                    data;


                if (!patient) {

                    showMessage(
                        message,
                        "Patient not found."
                    );

                    return;
                }


                showMessage(
                    message,
                    "Patient found successfully.",
                    "#287d35"
                );


                if (result) {

                    result.classList.remove(
                        "hidden"
                    );
                }


                loadDoctorPatient(
                    patient,
                    data.records ||
                    data.sugarRecords ||
                    []
                );


            } catch (error) {

                console.error(
                    "Patient access error:",
                    error
                );


                /*
                 * FALLBACK
                 *
                 * This is useful while your backend
                 * endpoint is still being developed.
                 *
                 * It only works if the searched patient
                 * happens to be the currently stored
                 * patient.
                 */

                const localPatient =
                    getPatient();


                if (
                    localPatient &&
                    String(
                        localPatient.patient_id ||
                        localPatient.patientId ||
                        ""
                    ).toUpperCase() ===
                    searchId
                ) {

                    if (result) {

                        result.classList.remove(
                            "hidden"
                        );
                    }


                    showMessage(
                        message,
                        "Patient found.",
                        "#287d35"
                    );


                    loadDoctorPatient(
                        localPatient,
                        getSugarRecords()
                    );


                    return;
                }


                showMessage(
                    message,
                    "Cannot connect to the Dr.Panda server. Make sure the backend is running."
                );
            }

        }
    );
}


/* =========================================================
   LOAD PATIENT FOR DOCTOR
========================================================= */

function loadDoctorPatient(
    patient,
    records = []
) {

    const name =
        document.getElementById(
            "doctorPatientName"
        );


    const patientId =
        document.getElementById(
            "doctorPatientId"
        );


    const age =
        document.getElementById(
            "doctorPatientAge"
        );


    const gender =
        document.getElementById(
            "doctorPatientGender"
        );


    const phone =
        document.getElementById(
            "doctorPatientPhone"
        );


    const email =
        document.getElementById(
            "doctorPatientEmail"
        );


    if (name) {

        name.innerText =
            patient.name ||
            "Not available";
    }


    if (patientId) {

        patientId.innerText =
            patient.patient_id ||
            patient.patientId ||
            "Not available";
    }


    if (age) {

        age.innerText =
            patient.age
                ? patient.age + " years"
                : "--";
    }


    if (gender) {

        gender.innerText =
            patient.gender ||
            "Not provided";
    }


    if (phone) {

        phone.innerText =
            patient.phone ||
            "Not provided";
    }


    if (email) {

        email.innerText =
            patient.email ||
            "Not provided";
    }


    loadDoctorHistory(
        records
    );
}


/* =========================================================
   DOCTOR HISTORY
========================================================= */

function loadDoctorHistory(
    records = null
) {

    const container =
        document.getElementById(
            "doctorHistoryList"
        );


    const empty =
        document.getElementById(
            "doctorNoHistory"
        );


    if (
        !container ||
        !empty
    ) {

        return;
    }


    /*
     * If backend records are supplied,
     * use them.
     *
     * Otherwise use local records.
     */

    const data =
        Array.isArray(records)
            ? records
            : getSugarRecords();


    container.innerHTML =
        "";


    if (
        data.length === 0
    ) {

        empty.style.display =
            "block";

        return;
    }


    empty.style.display =
        "none";


    data
        .slice()
        .reverse()
        .forEach(
            function (item) {

                let statusClass =
                    "normal";


                const value =
                    Number(
                        item.value ||
                        item.sugar_value ||
                        item.sugarValue ||
                        0
                    );


                if (
                    value > 250
                ) {

                    statusClass =
                        "high";

                } else if (
                    value < 100
                ) {

                    statusClass =
                        "low";
                }


                const div =
                    document.createElement(
                        "div"
                    );


                div.className =
                    "doctor-history-item";


                div.innerHTML = `

                    <div>

                        <strong
                            class="doctor-sugar-value ${statusClass}"
                        >
                            ${value}
                            mg/dL
                        </strong>

                    </div>

                    <div>

                        <span>
                            🍽️
                            ${item.food || "Not provided"}
                        </span>

                        <span>
                            ${item.foodTiming || ""}
                        </span>

                    </div>

                    <div>

                        <span>
                            🕐
                            ${
                                item.time ||
                                item.created_at ||
                                item.createdAt ||
                                "Not available"
                            }
                        </span>

                    </div>

                `;


                container.appendChild(
                    div
                );

            }
        );
}


/* =========================================================
   PROFILE EDIT
========================================================= */

function goToProfileEdit() {

    window.location.href =
        "profile.html";
}


/* =========================================================
   INITIAL PAGE LOG
========================================================= */

console.log(
    "Dr.Panda JavaScript loaded successfully."
);

console.log(
    "Current page:",
    currentPage
);