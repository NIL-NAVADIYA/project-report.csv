# FormMail Pro - Form Submission & Email System

A modern, professional web application that captures user details through a beautifully designed form, stores the data locally in CSV format, handles image uploads, and automatically emails the submitted data as a CSV attachment.

## 🌟 Key Features

*   **Beautiful UI/UX:** Glassmorphism design with interactive animated background particles.
*   **Client-Side Validation:** Real-time form validation for Name, Email, Mobile Number, and Category.
*   **Image Uploads:** Drag-and-drop image upload support with instant live preview.
*   **CSV Data Storage:** Automatically generates and stores all submissions in a master CSV file (`all_submissions.csv`) as well as individual CSV files per submission.
*   **Email Integration:** Uses Nodemailer to instantly send an email to the admin with the generated CSV attached.
*   **Downloadable Data:** Includes a feature to download all collected submissions directly from the UI.

## 📂 Project Structure

```text
Demo-email/
│
├── public/                  # Frontend static files
│   ├── index.html           # Main HTML structure and UI
│   ├── style.css            # Custom CSS styling (animations, glassmorphism, responsive)
│   └── script.js            # Client-side logic (validation, particles, API calls, preview)
│
├── server.js                # Express.js backend server handling APIs, Email, and CSV creation
├── package.json             # Project dependencies and scripts
│
├── uploads/                 # (Auto-generated) Directory where uploaded images are saved
└── data/                    # (Auto-generated) Directory where CSV files are stored
```

## 💻 Tech Stack

*   **Frontend:** Vanilla HTML5, CSS3, JavaScript (ES6+)
*   **Backend:** Node.js, Express.js
*   **Storage & Parsing:** `multer` (for handling multipart form data/images), `fs` (File System for CSV handling)
*   **Email Service:** `nodemailer`

## 🚀 How It Works

1.  **Form Submission:** The user fills out the form on the frontend (`index.html`) and submits it.
2.  **API Call:** `script.js` validates the inputs and sends a `POST` request with `FormData` (including the image) to `/api/submit`.
3.  **Backend Processing (`server.js`):**
    *   Saves the uploaded image to the `uploads/` folder.
    *   Creates a new CSV string containing the user's details.
    *   Saves the individual CSV file and appends the data row to `data/all_submissions.csv`.
    *   Configures `nodemailer` to send an email to the predefined address with the newly created CSV file attached.
4.  **Response:** Sends a success message back to the frontend, which displays a success modal to the user.

## 🛠️ Setup & Installation

**1. Install Dependencies**
Make sure you have Node.js installed, then run:
```bash
npm install
# or
pnpm install
```

**2. Configure Email Credentials**
To allow the server to send emails, you must configure your Gmail App Password.
1. Open `server.js`.
2. Locate the `nodemailer.createTransport` section (around line 140).
3. Replace the `user` and `pass` fields with your actual Gmail address and your **16-character App Password**.
*(Note: Do not use your regular Gmail password. You must generate an App Password from your Google Account Security settings).*

**3. Run the Server**
Start the development server using:
```bash
npm run dev
# or
node server.js
```

**4. Access the App**
Open your browser and navigate to:
```text
http://localhost:3000
```

## 📋 API Endpoints

### 1. Submit Form
*   **URL:** `/api/submit`
*   **Method:** `POST`
*   **Content-Type:** `multipart/form-data`
*   **Description:** Processes form data, saves image/CSV, and sends email.

### 2. Download Master CSV
*   **URL:** `/api/download-csv`
*   **Method:** `GET`
*   **Description:** Triggers a download of the `all_submissions.csv` file containing all data collected so far.

## 📝 Form Data Fields Captured
*   Full Name (Required)
*   Email Address (Required, Validated)
*   Category (Required)
*   Mobile Number (Required, Validated)
*   Company / Organization
*   Message / Notes
*   Image (Optional, max 5MB)
*   *Timestamp (Auto-generated on submission)*
