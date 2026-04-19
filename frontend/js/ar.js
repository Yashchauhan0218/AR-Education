document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('arModal')) return;

    const modal = document.getElementById('arModal');
    const closeBtn = document.getElementById('closeModalBtn');
    const closeArea = document.getElementById('closeModalArea');
    const viewerWrapper = document.getElementById('modelViewerWrapper');
    
    // Detail elements
    const catEl = document.getElementById('modalCategory');
    const titleEl = document.getElementById('modalTitle');
    const descEl = document.getElementById('modalDesc');
    const bookmarkBtn = document.getElementById('modalBookmarkBtn');

    let currentCourseId = null;

    window.openARViewer = (courseId) => {
        const courses = window.getCoursesList();
        const course = courses.find(c => c._id === courseId);
        if (!course) return;

        currentCourseId = courseId;
        
        // Populate Details
        titleEl.textContent = course.title;
        descEl.textContent = course.description;
        catEl.textContent = course.category;
        catEl.className = `badge ${course.category.toLowerCase()}`;
        
        // Update bookmark button state
        const userStr = localStorage.getItem('ar_edu_user');
        if (userStr) {
            const user = JSON.parse(userStr);
            const isBookmarked = user.bookmarkedCourses && user.bookmarkedCourses.includes(courseId);
            if (isBookmarked) {
                bookmarkBtn.innerHTML = `<i data-lucide="bookmark-minus"></i> <span>Remove Favorite</span>`;
                bookmarkBtn.className = "btn btn-secondary w-full mt-6";
                bookmarkBtn.style.background = 'var(--secondary)';
            } else {
                bookmarkBtn.innerHTML = `<i data-lucide="bookmark"></i> <span>Add to Favorites</span>`;
                bookmarkBtn.className = "btn btn-outline w-full mt-6";
                bookmarkBtn.style.background = 'transparent';
            }
        }

        // Inject <model-viewer> dynamically to ensure clean state and loading
        const iosSrc = course.modelUrl.includes('modelviewer.dev') 
            ? `ios-src="${course.modelUrl.replace('.glb', '.usdz')}"` 
            : '';

        viewerWrapper.innerHTML = `
            <model-viewer 
                src="${course.modelUrl}" 
                ${iosSrc}
                alt="A 3D model of ${course.title}" 
                ar 
                ar-modes="webxr scene-viewer quick-look" 
                camera-controls 
                auto-rotate
                shadow-intensity="1"
                environment-image="neutral"
                exposure="1"
                interaction-prompt="auto"
                style="width: 100%; height: 100%; border-radius: 20px 0 0 20px;"
            >
                <button slot="ar-button" id="ar-button">
                    View in your space
                </button>
            </model-viewer>
        `;

        lucide.createIcons();
        modal.classList.remove('hidden');
    };

    const closeModal = () => {
        modal.classList.add('hidden');
        viewerWrapper.innerHTML = ''; // Clean up memory and processes
    };

    closeBtn.addEventListener('click', closeModal);
    closeArea.addEventListener('click', closeModal);

    bookmarkBtn.addEventListener('click', () => {
        if(currentCourseId && window.toggleBookmark) {
            // trigger the global toggleBookmark function from app.js
            window.toggleBookmark(currentCourseId);
            setTimeout(() => {
                // refresh bookmark button UI by reopening the UI state mentally
                window.openARViewer(currentCourseId);
            }, 300);
        }
    });

});
