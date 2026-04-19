document.addEventListener('DOMContentLoaded', () => {
    // Only run on dashboard
    if (!document.getElementById('courseContainer')) return;

    // State
    let courses = [];
    let bookmarkedCourseIds = [];
    let currentView = 'home'; // 'home' or 'bookmarks'
    const userStr = localStorage.getItem('ar_edu_user');
    
    if (!userStr || !localStorage.getItem('ar_edu_token')) {
        window.location.href = '/login.html';
        return;
    }

    const user = JSON.parse(userStr);
    
    // Elements
    const container = document.getElementById('courseContainer');
    const searchInput = document.getElementById('searchInput');
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');
    const navItems = document.querySelectorAll('.nav-item');
    const preloadBtn = document.getElementById('adminPreloadBtn');

    // UI Init
    userName.textContent = user.name;
    userAvatar.textContent = user.name.charAt(0).toUpperCase();
    if (document.getElementById('welcomeName')) {
        document.getElementById('welcomeName').textContent = user.name.split(' ')[0];
    }

    // Sidebar Toggle Logic
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    
    // Check saved state
    const isCollapsed = localStorage.getItem('sidebar_collapsed') === 'true';
    if (isCollapsed) {
        sidebar.classList.add('collapsed');
    }

    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        localStorage.setItem('sidebar_collapsed', sidebar.classList.contains('collapsed'));
    });
    const initData = async () => {
        try {
            // Get user's bookmarks
            bookmarkedCourseIds = user.bookmarkedCourses || [];
            
            // Re-fetch accurate bookmarks from server
            const bookmarks = await window.apiCall('/courses/bookmarks');
            bookmarkedCourseIds = bookmarks.map(b => typeof b === 'string' ? b : (b._id || b));
            user.bookmarkedCourses = bookmarkedCourseIds;
            localStorage.setItem('ar_edu_user', JSON.stringify(user));

            // Fetch courses
            courses = await window.apiCall('/courses');
            
            // Update stats
            if (document.querySelector('.stat-value')) {
                const stats = document.querySelectorAll('.stat-value');
                stats[0].textContent = courses.length;
                stats[1].textContent = courses.filter(c => c.modelUrl).length; // Assumption: all have models
            }
            
            renderCourses();
        } catch (error) {
            console.error('Failed to load data', error);
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 4rem; background: hsla(0,0%,100%,0.02); border-radius: 24px; border: 1px dashed var(--dark-border);">
                    <i data-lucide="alert-circle" style="width:48px;height:48px;margin:auto;margin-bottom:1rem;color:var(--danger);"></i>
                    <p style="color:var(--text-muted);">Failed to load courses. Please try again later.</p>
                </div>
            `;
            lucide.createIcons();
        }
    };

    const getCategoryIcon = (cat) => {
        if (cat === 'Physics') return 'atom';
        if (cat === 'Biology') return 'dna';
        if (cat === 'Chemistry') return 'flask-conical';
        return 'book';
    };

    const toggleBookmark = async (courseId, e) => {
        if (e) e.stopPropagation();
        try {
            const data = await window.apiCall(`/courses/${courseId}/bookmark`, 'POST');
            bookmarkedCourseIds = data.bookmarkedCourses;
            // update local storage
            user.bookmarkedCourses = bookmarkedCourseIds;
            localStorage.setItem('ar_edu_user', JSON.stringify(user));
            renderCourses(); // re-render to update UI
        } catch (err) {
            alert('Failed to update bookmark');
        }
    };
    window.toggleBookmark = toggleBookmark; // Expose globally for onclick

    const renderCourses = (searchStr = '') => {
        let displayCourses = courses;

        if (currentView === 'bookmarks') {
            displayCourses = courses.filter(c => bookmarkedCourseIds.includes(c._id));
        }

        if (searchStr.trim()) {
            displayCourses = displayCourses.filter(c => 
                c.title.toLowerCase().includes(searchStr.toLowerCase()) || 
                c.category.toLowerCase().includes(searchStr.toLowerCase())
            );
        }

        if (displayCourses.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; margin-top: 3rem; color: var(--text-muted);">
                    <i data-lucide="inbox" style="width:48px;height:48px;margin:auto;margin-bottom:1rem;opacity:0.5;"></i>
                    <p>No courses found.</p>
                </div>
            `;
            lucide.createIcons();
            return;
        }

        container.innerHTML = displayCourses.map(course => {
            const isBookmarked = bookmarkedCourseIds.includes(course._id);
            const bookmarkClass = isBookmarked ? 'bookmark-btn active' : 'bookmark-btn';
            const bookmarkFill = isBookmarked ? 'currentColor' : 'none';

            return `
                <div class="course-card" onclick="openARViewer('${course._id}')">
                    <div class="course-img">
                        <i data-lucide="${getCategoryIcon(course.category)}"></i>
                        <div class="course-overlay">
                            <div class="view-ar-btn">
                                <i data-lucide="eye"></i> View in AR
                            </div>
                        </div>
                    </div>
                    <div class="course-info">
                        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                            <span class="badge ${course.category.toLowerCase()}">${course.category}</span>
                            <button class="${bookmarkClass}" onclick="toggleBookmark('${course._id}', event)">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="${bookmarkFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-bookmark"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                            </button>
                        </div>
                        <h3 class="course-title">${course.title}</h3>
                        <p class="course-desc">${course.description}</p>
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    };

    // Navigation logic
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            if (item.id === 'adminPreloadBtn') {
                handlePreload();
                return;
            }

            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            currentView = item.dataset.view;
            document.getElementById('pageTitle').textContent = currentView === 'home' ? 'Explore Courses' : 'My Bookmarks';
            renderCourses(searchInput.value);
        });
    });

    // Search logic
    searchInput.addEventListener('input', (e) => {
        renderCourses(e.target.value);
    });

    // Preload functionality
    const handlePreload = async () => {
        if(confirm("This will erase existing courses and load the sample AR content. Proceed?")) {
            try {
                await window.apiCall('/courses/preload', 'POST');
                alert("Sample data loaded!");
                initData();
            } catch(e) {
                alert("Error loading sample data");
            }
        }
    };

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('ar_edu_token');
        localStorage.removeItem('ar_edu_user');
        window.location.href = '/login.html';
    });

    // Export courses globally for AR viewer to access
    window.getCoursesList = () => courses;

    initData();
});
