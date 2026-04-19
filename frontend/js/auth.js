document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const toSignup = document.getElementById('toSignup');
    const toLogin = document.getElementById('toLogin');
    const authError = document.getElementById('authError');

    // Toggle forms
    if(toSignup) {
        toSignup.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.classList.add('hidden');
            signupForm.classList.remove('hidden');
            authError.classList.add('hidden');
        });
    }

    if(toLogin) {
        toLogin.addEventListener('click', (e) => {
            e.preventDefault();
            signupForm.classList.add('hidden');
            loginForm.classList.remove('hidden');
            authError.classList.add('hidden');
        });
    }

    const showError = (msg) => {
        authError.textContent = msg;
        authError.classList.remove('hidden');
        authError.classList.add('alert-error');
    };

    // Handle Login
    if(loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const btn = loginForm.querySelector('button');

            btn.disabled = true;
            btn.innerHTML = `<div style="width:20px;height:20px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin 1s linear infinite;"></div>`;

            try {
                const data = await window.apiCall('/auth/login', 'POST', { email, password });
                localStorage.setItem('ar_edu_token', data.token);
                localStorage.setItem('ar_edu_user', JSON.stringify(data));
                window.location.href = '/dashboard.html';
            } catch (error) {
                showError(error.message);
                btn.disabled = false;
                btn.innerHTML = `Sign In <i data-lucide="arrow-right"></i>`;
                lucide.createIcons();
            }
        });
    }

    // Handle Signup
    if(signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const btn = signupForm.querySelector('button');

            btn.disabled = true;
            btn.innerHTML = `<div style="width:20px;height:20px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin 1s linear infinite;"></div>`;

            try {
                const data = await window.apiCall('/auth/register', 'POST', { name, email, password });
                localStorage.setItem('ar_edu_token', data.token);
                localStorage.setItem('ar_edu_user', JSON.stringify(data));
                window.location.href = '/dashboard.html';
            } catch (error) {
                showError(error.message);
                btn.disabled = false;
                btn.innerHTML = `Create Account <i data-lucide="user-plus"></i>`;
                lucide.createIcons();
            }
        });
    }
});
