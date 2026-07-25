console.log("AMIS Login System - Initializing...");

let selectedCourse = null;

// Show course selection modal
function showCourseSelection() {
    const modal = document.getElementById('course-selection-modal');
    modal.style.display = 'flex';
}

// Handle course selection (first step)
function selectCourse(courseName) {
    console.log(`Selected course: ${courseName}`);
    selectedCourse = courseName;
    
    // Hide course selection, show batch selection
    document.getElementById('course-selection-modal').style.display = 'none';
    document.getElementById('batch-selection-modal').style.display = 'flex';
}

// Handle batch selection (second step)
function selectBatch(batchYear) {
    console.log(`Selected batch: ${batchYear}`);
    
    // Save both selections to localStorage
    localStorage.setItem('selectedDegree', selectedCourse);
    localStorage.setItem('selectedBatch', batchYear);
    
    // Show loading animation
    const modal = document.getElementById('batch-selection-modal');
    modal.innerHTML = `
        <div class="modal-content" style="text-align: center;">
            <div style="font-size: 4rem; margin-bottom: 20px; animation: spin 1s linear infinite;">⚙️</div>
            <h2 style="color: #7B1113;">Initializing Enlistment System...</h2>
            <p style="color: #666; margin-top: 10px;">Loading ${selectedCourse} - Batch ${batchYear}</p>
        </div>
    `;
    
    // Add spin animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Redirect to main game after 2 seconds
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Check if user already selected everything
document.addEventListener('DOMContentLoaded', function() {
    const selectedDegree = localStorage.getItem('selectedDegree');
    const selectedBatch = localStorage.getItem('selectedBatch');
    
    if (selectedDegree && selectedBatch) {
        console.log(`User already selected: ${selectedDegree} - Batch ${selectedBatch}`);
    }
});