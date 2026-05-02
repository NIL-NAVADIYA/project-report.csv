// ========================================
// FormMail Pro - Frontend JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize background particles
    createParticles();

    // DOM Elements
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnContent = submitBtn.querySelector('.btn-content');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('image');
    const uploadContent = document.getElementById('uploadContent');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewImage = document.getElementById('previewImage');
    const removeImageBtn = document.getElementById('removeImage');
    const fileName = document.getElementById('fileName');
    const successModal = document.getElementById('successModal');
    const modalClose = document.getElementById('modalClose');
    const modalMessage = document.getElementById('modalMessage');
    const downloadCSV = document.getElementById('downloadCSV');

    // ========================================
    // PARTICLES ANIMATION
    // ========================================
    function createParticles() {
        const container = document.getElementById('particles');
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#6366f1'];
        const particleCount = 30;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const size = Math.random() * 8 + 4;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            
            particle.style.left = `${Math.random() * 100}vw`;
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            particle.style.backgroundColor = color;
            
            particle.style.animationDuration = `${Math.random() * 15 + 10}s`;
            particle.style.animationDelay = `${Math.random() * 5}s`;
            
            container.appendChild(particle);
        }
    }

    // ========================================
    // IMAGE UPLOAD HANDLING
    // ========================================
    uploadZone.addEventListener('click', (e) => {
        if (e.target !== removeImageBtn && !removeImageBtn.contains(e.target)) {
            fileInput.click();
        }
    });

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('drag-over');
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('drag-over');
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('drag-over');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            fileInput.files = e.dataTransfer.files;
            handleImagePreview();
        }
    });

    fileInput.addEventListener('change', handleImagePreview);

    function handleImagePreview() {
        const file = fileInput.files[0];
        
        if (file) {
            // Validation: Max 5MB
            if (file.size > 5 * 1024 * 1024) {
                alert('File is too large! Please select an image under 5MB.');
                fileInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                previewImage.src = e.target.result;
                fileName.textContent = file.name;
                uploadContent.style.display = 'none';
                uploadPreview.style.display = 'flex';
            };
            reader.readAsDataURL(file);
        }
    }

    removeImageBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.value = '';
        previewImage.src = '';
        uploadPreview.style.display = 'none';
        uploadContent.style.display = 'flex';
    });

    // ========================================
    // FORM VALIDATION & SUBMISSION
    // ========================================
    
    // Clear error on input
    const inputs = form.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            input.classList.remove('error');
            const errorElement = document.getElementById(`error-${input.id}`);
            if (errorElement) errorElement.textContent = '';
        });
    });

    function validateForm() {
        let isValid = true;
        
        // Name validation
        const name = document.getElementById('name');
        if (!name.value.trim()) {
            showError('name', 'Name is required');
            isValid = false;
        }

        // Email validation
        const email = document.getElementById('email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            showError('email', 'Email is required');
            isValid = false;
        } else if (!emailRegex.test(email.value)) {
            showError('email', 'Please enter a valid email');
            isValid = false;
        }

        // Category validation
        const category = document.getElementById('category');
        if (!category.value) {
            showError('category', 'Please select a category');
            isValid = false;
        }

        // Mobile validation
        const mobile = document.getElementById('mobile');
        const mobileRegex = /^[0-9+\-\s]{10,15}$/;
        if (!mobile.value.trim()) {
            showError('mobile', 'Mobile number is required');
            isValid = false;
        } else if (!mobileRegex.test(mobile.value)) {
            showError('mobile', 'Please enter a valid mobile number');
            isValid = false;
        }

        return isValid;
    }

    function showError(fieldId, message) {
        const input = document.getElementById(fieldId);
        const errorElement = document.getElementById(`error-${fieldId}`);
        input.classList.add('error');
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        // Set loading state
        submitBtn.disabled = true;
        btnContent.style.display = 'none';
        btnLoading.style.display = 'flex';

        const formData = new FormData(form);

        try {
            const response = await fetch('/api/submit', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                // Show success modal
                let message = 'Your details have been sent to your email with a CSV attachment.';
                if (result.emailError) {
                    message = '⚠️ Email was not sent because email credentials are not configured. Please update server.js with your email credentials.';
                }
                modalMessage.textContent = message;
                showModal();
                form.reset();
                
                // Reset image preview
                previewImage.src = '';
                uploadPreview.style.display = 'none';
                uploadContent.style.display = 'flex';
            } else {
                alert(result.message || 'Something went wrong. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('A network error occurred. Please try again later.');
        } finally {
            // Restore button state
            submitBtn.disabled = false;
            btnContent.style.display = 'flex';
            btnLoading.style.display = 'none';
        }
    });

    // ========================================
    // MODAL HANDLING
    // ========================================
    function showModal() {
        successModal.classList.add('active');
    }

    function hideModal() {
        successModal.classList.remove('active');
    }

    modalClose.addEventListener('click', hideModal);
    
    // Close modal on outside click
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            hideModal();
        }
    });

    // Download CSV button
    downloadCSV.addEventListener('click', () => {
        window.open('/api/download-csv', '_blank');
    });
});
