// DOM Elements for Login Page
const roleSelect = document.getElementById('role');
const emailField = document.getElementById('emailField');
const passwordField = document.getElementById('passwordField');
const rememberField = document.getElementById('rememberField');
const socialLogin = document.getElementById('socialLogin');
const forgotPassword = document.getElementById('forgotPassword');
const loginBtn = document.getElementById('loginBtn');
const loginForm = document.getElementById('loginForm');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');
const registerLink = document.getElementById('registerLink');

// Three.js 3D Background
let scene, camera, renderer, particles, animationId;

// Animation helper function
function fadeInElement(element, delay = 0) {
    if (!element) return;
    element.classList.add('fade-in');
    setTimeout(() => {
        element.style.display = 'block';
        setTimeout(() => {
            element.classList.add('show');
        }, 50);
    }, delay);
}

function fadeOutElement(element) {
    if (!element) return;
    element.classList.remove('show');
    setTimeout(() => {
        element.style.display = 'none';
        element.classList.remove('fade-in');
    }, 300);
}

// Show additional fields based on role selection
if (roleSelect) {
    roleSelect.addEventListener('change', function() {
        const role = this.value;
        
        if (role) {
            // Show fields with staggered animation
            fadeInElement(emailField, 100);
            fadeInElement(passwordField, 200);
            fadeInElement(rememberField, 300);
            fadeInElement(socialLogin, 400);
            if (forgotPassword) {
                forgotPassword.style.display = 'inline';
            }
            
            // Update button text based on role
            const roleTexts = {
                'user': 'Access Dashboard',
                'collector': 'Start Collection',
                'admin': 'Admin Panel'
            };
            
            const roleIcons = {
                'user': 'fas fa-tachometer-alt',
                'collector': 'fas fa-truck',
                'admin': 'fas fa-cog'
            };
            
            if (loginBtn) {
                loginBtn.innerHTML = `<i class="${roleIcons[role]} me-2"></i>${roleTexts[role]}`;
            }
            
            // Focus on email field
            setTimeout(() => {
                const emailInput = document.getElementById('email');
                if (emailInput) {
                    emailInput.focus();
                }
            }, 500);
            
        } else {
            // Hide all fields
            fadeOutElement(emailField);
            fadeOutElement(passwordField);
            fadeOutElement(rememberField);
            fadeOutElement(socialLogin);
            if (forgotPassword) {
                forgotPassword.style.display = 'none';
            }
            if (loginBtn) {
                loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Sign In';
            }
        }
    });
}

// Form validation
function validateForm() {
    const role = roleSelect ? roleSelect.value : '';
    const email = document.getElementById('email') ? document.getElementById('email').value : '';
    const password = document.getElementById('password') ? document.getElementById('password').value : '';
    
    if (!role) {
        showNotification('Please select your role', 'error');
        if (roleSelect) roleSelect.focus();
        return false;
    }
    
    if (!email) {
        showNotification('Please enter your email address', 'error');
        const emailInput = document.getElementById('email');
        if (emailInput) emailInput.focus();
        return false;
    }
    
    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        const emailInput = document.getElementById('email');
        if (emailInput) emailInput.focus();
        return false;
    }
    
    if (!password) {
        showNotification('Please enter your password', 'error');
        const passwordInput = document.getElementById('password');
        if (passwordInput) passwordInput.focus();
        return false;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        const passwordInput = document.getElementById('password');
        if (passwordInput) passwordInput.focus();
        return false;
    }
    
    return true;
}

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Handle form submission
if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        const role = roleSelect ? roleSelect.value : '';
        const email = document.getElementById('email') ? document.getElementById('email').value : '';
        const rememberMe = document.getElementById('rememberMe') ? document.getElementById('rememberMe').checked : false;
        
        // Add loading state to button
        if (loginBtn) {
            loginBtn.classList.add('loading');
            loginBtn.disabled = true;
        }
        
        // Show loading notification
        showNotification('Signing in...', 'info');
        
        // Simulate API call
        setTimeout(() => {
            // Remove loading state
            if (loginBtn) {
                loginBtn.classList.remove('loading');
                loginBtn.disabled = false;
            }
            
            // Show success notification
            showNotification('Login successful! Redirecting...', 'success');
            
            // Store user data (in real app, this would be handled by backend)
            if (rememberMe) {
                localStorage.setItem('rememberedUser', JSON.stringify({
                    email: email,
                    role: role
                }));
            }
            
            // Simulate redirect after 2 seconds
            setTimeout(() => {
                const dashboards = {
                    'user': '/dashboard',
                    'collector': '/collector',
                    'admin': '/admin-dashboard'
                };
                
                // Redirect to actual pages
                const targetPage = dashboards[role];
                if (targetPage) {
                    window.location.href = targetPage;
                } else {
                    console.log(`Redirecting to ${targetPage}`);
                }
                
                const welcomeMessages = {
                    'user': 'Welcome! Access your waste collection schedule.',
                    'collector': 'Welcome Collector! View your assigned routes.',
                    'admin': 'Welcome Admin! Access system management.'
                };
                
                showNotification(welcomeMessages[role], 'success');
                
            }, 2000);
            
        }, 1500); // Simulate network delay
    });
}

// Notification function
function showNotification(message, type = 'success') {
    if (!notification || !notificationText) return;
    
    notificationText.textContent = message;
    
    // Set notification color based on type
    const colors = {
        'success': 'var(--primary-green)',
        'error': '#ef4444',
        'warning': '#f59e0b',
        'info': '#3b82f6'
    };
    
    notification.style.background = colors[type] || colors.success;
    
    // Show notification
    notification.classList.add('show');
    
    // Hide notification after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// Handle register link
if (registerLink) {
    registerLink.addEventListener('click', function(e) {
        e.preventDefault();
        showNotification('Redirecting to registration page...', 'info');
        
        setTimeout(() => {
            window.location.href = '/registration';
        }, 1000);
    });
}

// Handle forgot password
document.addEventListener('click', function(e) {
    if (e.target.id === 'forgotPassword') {
        e.preventDefault();
        showNotification('Password reset link will be sent to your email', 'info');
        console.log('Forgot password clicked');
    }
});

// Handle social login buttons
document.addEventListener('click', function(e) {
    if (e.target.closest('.social-btn')) {
        e.preventDefault();
        const provider = e.target.closest('.social-btn').textContent.trim();
        showNotification(`${provider} login will be implemented soon`, 'info');
        console.log(`${provider} login clicked`);
    }
});

// Password toggle function
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput && eyeIcon) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            eyeIcon.classList.remove('fa-eye');
            eyeIcon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            eyeIcon.classList.remove('fa-eye-slash');
            eyeIcon.classList.add('fa-eye');
        }
    }
}

// Auto-fill remembered user data on page load
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Three.js if canvas exists
    initThreeJS();
    
    // Handle remembered user login
    const rememberedUser = localStorage.getItem('rememberedUser');
    
    if (rememberedUser && roleSelect) {
        try {
            const userData = JSON.parse(rememberedUser);
            
            // Pre-fill the form
            roleSelect.value = userData.role;
            
            // Trigger the change event to show additional fields
            roleSelect.dispatchEvent(new Event('change'));
            
            // Fill email after fields are shown
            setTimeout(() => {
                const emailInput = document.getElementById('email');
                const rememberCheckbox = document.getElementById('rememberMe');
                if (emailInput) emailInput.value = userData.email;
                if (rememberCheckbox) rememberCheckbox.checked = true;
            }, 500);
            
            showNotification('Welcome back! Your information has been pre-filled.', 'info');
            
        } catch (error) {
            console.error('Error parsing remembered user data:', error);
            localStorage.removeItem('rememberedUser');
        }
    }
});

// Add enter key support for better UX
document.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.target.type !== 'submit') {
        const form = e.target.closest('form');
        if (form) {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn && !submitBtn.disabled) {
                submitBtn.click();
            }
        }
    }
});

// Add input event listeners for real-time validation feedback
const emailInput = document.getElementById('email');
if (emailInput) {
    emailInput.addEventListener('input', function(e) {
        const email = e.target.value;
        if (email && !isValidEmail(email)) {
            e.target.style.borderColor = '#ef4444';
        } else {
            e.target.style.borderColor = 'var(--border-light)';
        }
    });
}

const passwordInput = document.getElementById('password');
if (passwordInput) {
    passwordInput.addEventListener('input', function(e) {
        const password = e.target.value;
        if (password && password.length < 6) {
            e.target.style.borderColor = '#f59e0b';
        } else if (password && password.length >= 6) {
            e.target.style.borderColor = 'var(--primary-green)';
        } else {
            e.target.style.borderColor = 'var(--border-light)';
        }
    });
}

// Keyboard accessibility improvements
document.addEventListener('keydown', function(e) {
    // ESC key to close notification
    if (e.key === 'Escape' && notification && notification.classList.contains('show')) {
        notification.classList.remove('show');
    }
});

// Add loading states and better error handling
function handleApiError(error) {
    console.error('API Error:', error);
    showNotification('Something went wrong. Please try again.', 'error');
    
    // Remove loading states
    if (loginBtn) {
        loginBtn.classList.remove('loading');
        loginBtn.disabled = false;
    }
}

// Add form reset functionality
function resetForm() {
    if (loginForm) {
        loginForm.reset();
        fadeOutElement(emailField);
        fadeOutElement(passwordField);
        fadeOutElement(rememberField);
        fadeOutElement(socialLogin);
        if (forgotPassword) {
            forgotPassword.style.display = 'none';
        }
        if (loginBtn) {
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt me-2"></i>Sign In';
        }
    }
}

// Three.js initialization
function initThreeJS() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;

    // Scene setup
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    // Create floating eco-friendly elements
    const geometries = [
        new THREE.SphereGeometry(0.5, 8, 6), // Recycling spheres
        new THREE.CylinderGeometry(0.3, 0.3, 1, 6), // Trash cans
        new THREE.BoxGeometry(0.6, 0.6, 0.6), // Boxes
    ];

    const materials = [
        new THREE.MeshBasicMaterial({ color: 0x4CAF50, transparent: true, opacity: 0.6 }),
        new THREE.MeshBasicMaterial({ color: 0x45a049, transparent: true, opacity: 0.5 }),
        new THREE.MeshBasicMaterial({ color: 0x66BB6A, transparent: true, opacity: 0.4 }),
        new THREE.MeshBasicMaterial({ color: 0x81C784, transparent: true, opacity: 0.7 }),
    ];

    particles = [];

    // Create floating elements
    for (let i = 0; i < 50; i++) {
        const geometry = geometries[Math.floor(Math.random() * geometries.length)];
        const material = materials[Math.floor(Math.random() * materials.length)];
        const mesh = new THREE.Mesh(geometry, material);

        // Random positioning
        mesh.position.x = (Math.random() - 0.5) * 40;
        mesh.position.y = (Math.random() - 0.5) * 20;
        mesh.position.z = (Math.random() - 0.5) * 30;

        // Random rotation
        mesh.rotation.x = Math.random() * Math.PI;
        mesh.rotation.y = Math.random() * Math.PI;
        mesh.rotation.z = Math.random() * Math.PI;

        // Store initial position and speed
        mesh.userData = {
            originalY: mesh.position.y,
            speed: 0.005 + Math.random() * 0.01,
            amplitude: 2 + Math.random() * 3,
            rotationSpeed: {
                x: (Math.random() - 0.5) * 0.02,
                y: (Math.random() - 0.5) * 0.02,
                z: (Math.random() - 0.5) * 0.02
            }
        };

        particles.push(mesh);
        scene.add(mesh);
    }

    // Add ambient lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // Position camera
    camera.position.z = 15;
    camera.position.y = 2;

    // Animation loop
    animate();
}

function animate() {
    animationId = requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    if (particles) {
        particles.forEach((particle, index) => {
            // Floating animation
            particle.position.y = particle.userData.originalY + 
                Math.sin(time * particle.userData.speed + index) * particle.userData.amplitude;

            // Rotation animation
            particle.rotation.x += particle.userData.rotationSpeed.x;
            particle.rotation.y += particle.userData.rotationSpeed.y;
            particle.rotation.z += particle.userData.rotationSpeed.z;

            // Gentle horizontal drift
            particle.position.x += Math.sin(time * 0.3 + index * 0.1) * 0.01;
        });
    }

    // Camera gentle movement
    if (camera) {
        camera.position.x = Math.sin(time * 0.2) * 2;
        camera.lookAt(0, 0, 0);
    }

    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

function onWindowResize() {
    if (!camera || !renderer) return;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Window event listeners
window.addEventListener('resize', onWindowResize);

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (header) {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.15)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        }
    }
});

// Animate stats on scroll
const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statItems = entry.target.querySelectorAll('.stat-item h3');
            statItems.forEach((item, index) => {
                const finalValue = item.textContent;
                item.textContent = '0';
                
                setTimeout(() => {
                    animateValue(item, 0, parseInt(finalValue.replace(/[^\d]/g, '')), 2000, finalValue);
                }, index * 200);
            });
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

const statsSection = document.querySelector('.stats');
if (statsSection) {
    observer.observe(statsSection);
}

function animateValue(element, start, end, duration, suffix) {
    const startTime = performance.now();
    
    function updateValue(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = suffix.replace(/\d+/g, current);
        
        if (progress < 1) {
            requestAnimationFrame(updateValue);
        }
    }
    
    requestAnimationFrame(updateValue);
}

// Close notification function
function closeNotification() {
    if (notification) {
        notification.classList.remove('show');
    }
}
