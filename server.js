const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Multer config for image upload
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${file.originalname}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error('Only image files (JPEG, PNG, GIF, WebP) are allowed!'));
        }
    }
});

// CSV helper - generate CSV string from data
function generateCSV(data) {
    const headers = ['Name', 'Email', 'Category', 'Mobile Number', 'Company', 'Message', 'Image Filename', 'Submitted At'];
    const row = [
        data.name || '',
        data.email || '',
        data.category || '',
        data.mobile || '',
        data.company || '',
        data.message || '',
        data.imageFilename || 'No image',
        data.submittedAt || new Date().toISOString()
    ];

    // Escape CSV values
    const escapeCSV = (val) => {
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    return headers.map(escapeCSV).join(',') + '\n' + row.map(escapeCSV).join(',');
}

// Submit form endpoint
app.post('/api/submit', upload.single('image'), async (req, res) => {
    try {
        const { name, email, category, mobile, company, message } = req.body;

        // Validate required fields
        if (!name || !email || !category || !mobile) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields (Name, Email, Category, Mobile Number).'
            });
        }

        const submittedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
        const imageFilename = req.file ? req.file.filename : 'No image uploaded';
        const imagePath = req.file ? path.join(uploadsDir, req.file.filename) : null;

        // Prepare data for CSV
        const formData = {
            name,
            email,
            category,
            mobile,
            company: company || 'N/A',
            message: message || 'N/A',
            imageFilename,
            submittedAt
        };

        // Generate CSV content
        const csvContent = generateCSV(formData);
        const csvFilePath = path.join(dataDir, `submission_${Date.now()}.csv`);
        fs.writeFileSync(csvFilePath, csvContent, 'utf-8');

        // Also append to master CSV file
        const masterCSVPath = path.join(dataDir, 'all_submissions.csv');
        if (!fs.existsSync(masterCSVPath)) {
            fs.writeFileSync(masterCSVPath, csvContent, 'utf-8');
        } else {
            // Append only the data row (skip headers)
            const dataRow = csvContent.split('\n')[1];
            fs.appendFileSync(masterCSVPath, '\n' + dataRow, 'utf-8');
        }

        // ============================================
        // EMAIL CONFIGURATION
        // ============================================
        // Gmail App Password is REQUIRED to send emails.
        // Steps to get App Password:
        //   1. Go to https://myaccount.google.com/security
        //   2. Enable 2-Step Verification (if not already)
        //   3. Go to https://myaccount.google.com/apppasswords
        //   4. Create App Password for "Mail"
        //   5. Copy the 16-char password and paste below
        // ============================================
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'nilnavadiya810@gmail.com',
                pass: 'fefnbfexhnehmkam'   // App password without spaces
            }
        });

        // Send email with ONLY the CSV file
        const mailOptions = {
            from: '"Demo Form" <nilnavadiya810@gmail.com>',
            to: 'nilnavadiya810@gmail.com',
            subject: `📋 New Submission from ${name} | ${category}`,
            text: 'Please find the attached CSV file containing the submission details.',
            attachments: [
                {
                    filename: `submission_${name.replace(/\\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`,
                    content: csvContent,
                    contentType: 'text/csv'
                }
            ]
        };

        await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Form submitted successfully! Email sent with CSV attachment.',
            data: formData
        });

    } catch (error) {
        console.error('========== EMAIL ERROR ==========');
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);
        console.error('Response Code:', error.responseCode);
        console.error('Full Error:', error);
        console.error('=================================');

        // Check if it's an email error but data was saved
        if (error.code === 'EAUTH' || error.responseCode === 535) {
            res.status(200).json({
                success: true,
                message: 'Form data saved! ⚠️ Email authentication failed. Please check your App Password in server.js.',
                emailError: true,
                errorDetail: error.message,
                data: { name: req.body.name, email: req.body.email }
            });
        } else {
            res.status(200).json({
                success: true,
                message: `Form data saved! ⚠️ Email error: ${error.message}`,
                emailError: true,
                errorDetail: error.message,
                data: { name: req.body.name, email: req.body.email }
            });
        }
    }
});

// Download all submissions CSV
app.get('/api/download-csv', (req, res) => {
    const masterCSVPath = path.join(dataDir, 'all_submissions.csv');
    if (fs.existsSync(masterCSVPath)) {
        res.download(masterCSVPath, 'all_submissions.csv');
    } else {
        res.status(404).json({ message: 'No submissions found yet.' });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running at http://localhost:${PORT}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`📊 CSV data directory: ${dataDir}`);
    console.log(`\n⚠️  Don't forget to configure your email credentials in server.js!\n`);
});
