// ===========================
// IMAGE RESIZER & COMPRESSOR
// ===========================

document.addEventListener("DOMContentLoaded", () => {
    // DOM Element References
    const elements = {
        imageInput: document.getElementById("imageInput"),
        preview: document.getElementById("preview"),
        resizeUnit: document.getElementById("resizeUnit"),
        resizeWidth: document.getElementById("resizeWidth"),
        resizeHeight: document.getElementById("resizeHeight"),
        resizePercentage: document.getElementById("resizePercentage"),
        pixelDimensions: document.getElementById("pixel-dimensions"),
        pixelHeightDimensions: document.getElementById("pixel-height-dimensions"),
        percentageDimensions: document.getElementById("percentage-dimensions"),
        quality: document.getElementById("quality"),
        qualityValue: document.getElementById("quality-value"),
        resizeButton: document.getElementById("resizeButton"),
        downloadButton: document.getElementById("downloadButton"),
        imageDimensions: document.getElementById("image-dimensions"),
        actionForm: document.getElementById("action-form"),
        mobileMenuBtn: document.querySelector(".mobile-menu-btn"),
        mobileMenu: document.querySelector(".mobile-menu"),
        currentYear: document.getElementById("current-year")
    };

    // State Management
    let state = {
        imageResized: false,
        originalWidth: 0,
        originalHeight: 0,
        originalSrc: ""
    };

    // ===========================
    // INITIALIZATION
    // ===========================
    
    // Set current year in footer
    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
    }

    // Initialize quality value display
    updateQualityValue();

    // ===========================
    // EVENT LISTENERS
    // ===========================

    // Mobile menu toggle
    if (elements.mobileMenuBtn && elements.mobileMenu) {
        elements.mobileMenuBtn.addEventListener("click", toggleMobileMenu);
    }

    // Image upload handler
    elements.imageInput.addEventListener("change", handleImageUpload);

    // Quality slider
    elements.quality.addEventListener("input", updateQualityValue);

    // Unit switcher
    elements.resizeUnit.addEventListener("change", handleUnitChange);

    // Dimension inputs for real-time preview
    if (elements.resizeWidth) {
        elements.resizeWidth.addEventListener("input", updateDimensionPreview);
    }
    if (elements.resizeHeight) {
        elements.resizeHeight.addEventListener("input", updateDimensionPreview);
    }
    if (elements.resizePercentage) {
        elements.resizePercentage.addEventListener("input", updateDimensionPreview);
    }

    // Resize button
    elements.resizeButton.addEventListener("click", handleResize);

    // Reset functionality (if reset button exists)
    const resetButton = document.getElementById("resetButton");
    if (resetButton) {
        resetButton.addEventListener("click", handleReset);
    }

    // ===========================
    // FUNCTIONS
    // ===========================

    /**
     * Toggle mobile menu visibility
     */
    function toggleMobileMenu() {
        elements.mobileMenu.classList.toggle("hidden");
    }

    /**
     * Update quality value display
     */
    function updateQualityValue() {
        elements.qualityValue.textContent = elements.quality.value;
    }

    /**
     * Handle image upload
     */
    function handleImageUpload(event) {
        const imageFile = event.target.files[0];
        
        if (!imageFile) return;

        // Validate file type
        if (!imageFile.type.startsWith("image/")) {
            alert("Please select a valid image file.");
            return;
        }

        const reader = new FileReader();
        
        reader.onload = (e) => {
            elements.preview.src = e.target.result;
            state.originalSrc = e.target.result;
            showActionForm();
            displayImageDimensions(imageFile);
        };
        
        reader.readAsDataURL(imageFile);
    }

    /**
     * Show action form after image upload
     */
    function showActionForm() {
        elements.actionForm.style.display = "block";
        elements.downloadButton.style.display = "none";
        state.imageResized = false;
    }

    /**
     * Display original image dimensions
     */
    function displayImageDimensions(imageFile) {
        const image = new Image();
        
        image.onload = () => {
            state.originalWidth = image.width;
            state.originalHeight = image.height;
            
            elements.imageDimensions.textContent = 
                `Image Dimensions: ${image.width} x ${image.height} pixels`;
            
            // Set default pixel values
            if (elements.resizeWidth) {
                elements.resizeWidth.value = image.width;
            }
            if (elements.resizeHeight) {
                elements.resizeHeight.value = image.height;
            }
        };
        
        image.src = URL.createObjectURL(imageFile);
    }

    /**
     * Handle unit change (pixels/percentage)
     */
    function handleUnitChange() {
        const isPixels = elements.resizeUnit.value === "pixels";
        
        // Toggle visibility of input fields
        if (elements.pixelDimensions) {
            elements.pixelDimensions.style.display = isPixels ? "block" : "none";
        }
        if (elements.pixelHeightDimensions) {
            elements.pixelHeightDimensions.style.display = isPixels ? "block" : "none";
        }
        if (elements.percentageDimensions) {
            elements.percentageDimensions.style.display = isPixels ? "none" : "block";
        }
        
        updateDimensionPreview();
    }

    /**
     * Update dimension preview in real-time
     */
    function updateDimensionPreview() {
        if (!state.originalWidth || !state.originalHeight) return;

        let width, height;

        if (elements.resizeUnit.value === "pixels") {
            width = parseInt(elements.resizeWidth.value) || state.originalWidth;
            height = parseInt(elements.resizeHeight.value) || state.originalHeight;
        } else {
            const percentage = parseInt(elements.resizePercentage.value) || 100;
            width = Math.round((state.originalWidth * percentage) / 100);
            height = Math.round((state.originalHeight * percentage) / 100);
        }

        elements.imageDimensions.textContent = 
            `Image Dimensions: ${width} x ${height} pixels`;
    }

    /**
     * Calculate new dimensions based on unit
     */
    function calculateDimensions() {
        let width, height;

        if (elements.resizeUnit.value === "percentage") {
            const percentage = parseInt(elements.resizePercentage.value);
            
            // Validate percentage
            if (isNaN(percentage) || percentage < 1 || percentage > 500) {
                alert("Please enter a valid percentage (1-500).");
                return null;
            }

            width = Math.round((state.originalWidth * percentage) / 100);
            height = Math.round((state.originalHeight * percentage) / 100);
            
            // Update pixel values for reference
            if (elements.resizeWidth) elements.resizeWidth.value = width;
            if (elements.resizeHeight) elements.resizeHeight.value = height;
        } else {
            width = parseInt(elements.resizeWidth.value);
            height = parseInt(elements.resizeHeight.value);
            
            // Validate dimensions
            if (isNaN(width) || isNaN(height) || width < 1 || height < 1) {
                alert("Please enter valid dimensions.");
                return null;
            }
        }

        return { width, height };
    }

    /**
     * Handle image resize and compression
     */
    function handleResize() {
        // Prevent multiple resizes
        if (state.imageResized) {
            alert("Image already resized. Upload a new image to resize again.");
            return;
        }

        // Calculate dimensions
        const dimensions = calculateDimensions();
        if (!dimensions) return;

        const { width, height } = dimensions;
        const imageQuality = parseInt(elements.quality.value) / 100;

        // Create canvas for resizing
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const imageObj = new Image();

        imageObj.onload = () => {
            // Set canvas dimensions
            canvas.width = width;
            canvas.height = height;

            // Draw resized image
            ctx.drawImage(imageObj, 0, 0, width, height);

            // Convert to data URL with compression
            const resizedDataUrl = canvas.toDataURL("image/jpeg", imageQuality);

            // Calculate file size
            const base64Length = resizedDataUrl.length - (resizedDataUrl.indexOf(',') + 1);
            const fileSizeKB = (base64Length * 0.75 / 1024).toFixed(2);

            // Update preview
            elements.preview.src = resizedDataUrl;

            // Show download button
            elements.downloadButton.style.display = "inline-block";
            elements.downloadButton.href = resizedDataUrl;
            elements.downloadButton.download = `compressed-${width}x${height}.jpg`;

            // Update dimensions display
            elements.imageDimensions.textContent = 
                `Resized: ${width} x ${height} pixels | Size: ~${fileSizeKB} KB`;

            // Update state
            state.imageResized = true;

            // Change button text
            elements.resizeButton.textContent = "Image Resized ✓";
            elements.resizeButton.style.backgroundColor = "#28a745";

            // Scroll to download button
            elements.downloadButton.scrollIntoView({ 
                behavior: "smooth", 
                block: "nearest" 
            });
        };

        imageObj.src = elements.preview.src;
    }

    /**
     * Reset the form to initial state
     */
    function handleReset() {
        // Reset input
        elements.imageInput.value = "";
        
        // Reset preview
        elements.preview.src = "";
        
        // Hide action form
        elements.actionForm.style.display = "none";
        
        // Hide download button
        elements.downloadButton.style.display = "none";
        
        // Reset dimensions
        elements.imageDimensions.textContent = "Image Dimensions: - x - pixels";
        
        // Reset state
        state.imageResized = false;
        state.originalWidth = 0;
        state.originalHeight = 0;
        state.originalSrc = "";
        
        // Reset button appearance
        elements.resizeButton.textContent = "Resize & Compress";
        elements.resizeButton.style.backgroundColor = "";
        
        // Reset quality
        elements.quality.value = 80;
        updateQualityValue();
        
        // Reset unit to pixels
        elements.resizeUnit.value = "pixels";
        handleUnitChange();
    }

    // ===========================
    // HELPER FUNCTIONS
    // ===========================

    /**
     * Format bytes to human readable format
     */
    function formatBytes(bytes) {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
    }

    // ===========================
    // ASPECT RATIO LOCK (OPTIONAL)
    // ===========================
    
    const maintainRatioCheckbox = document.getElementById("maintainRatio");
    
    if (maintainRatioCheckbox && elements.resizeWidth && elements.resizeHeight) {
        elements.resizeWidth.addEventListener("input", () => {
            if (maintainRatioCheckbox.checked && state.originalWidth) {
                const ratio = state.originalHeight / state.originalWidth;
                elements.resizeHeight.value = Math.round(elements.resizeWidth.value * ratio);
                updateDimensionPreview();
            }
        });

        elements.resizeHeight.addEventListener("input", () => {
            if (maintainRatioCheckbox.checked && state.originalHeight) {
                const ratio = state.originalWidth / state.originalHeight;
                elements.resizeWidth.value = Math.round(elements.resizeHeight.value * ratio);
                updateDimensionPreview();
            }
        });
    }
});

// ===========================
// END OF SCRIPT
// ===========================