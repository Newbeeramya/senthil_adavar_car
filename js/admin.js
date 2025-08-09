// Admin Panel JavaScript - Sri Senthil Andavar Motors

class AdminPanel {
    constructor() {
        this.currentSection = 'dashboard';
        this.isLoggedIn = false;
        this.bookings = [];
        this.inquiries = [];
        this.customers = [];
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.checkAuthStatus();
        this.loadInitialData();
    }

    bindEvents() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Sidebar navigation
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Sidebar toggle for mobile
        const sidebarToggle = document.querySelector('.sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Refresh buttons
        document.getElementById('refresh-bookings')?.addEventListener('click', () => this.loadBookings());
        document.getElementById('refresh-inquiries')?.addEventListener('click', () => this.loadInquiries());

        // Export buttons
        document.getElementById('export-bookings')?.addEventListener('click', () => this.exportBookings());
        document.getElementById('export-customers')?.addEventListener('click', () => this.exportCustomers());

        // Settings forms
        document.getElementById('business-form')?.addEventListener('submit', (e) => this.updateBusinessInfo(e));
        document.getElementById('pricing-form')?.addEventListener('submit', (e) => this.updatePricing(e));

        // Modal close buttons
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => this.closeModal(e));
        });

        // Close modals when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    checkAuthStatus() {
        const isAuthenticated = localStorage.getItem('admin_authenticated');
        if (isAuthenticated === 'true') {
            this.showDashboard();
            this.isLoggedIn = true;
        } else {
            this.showLogin();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        submitBtn.disabled = true;

        try {
            // Simulate API call - replace with actual authentication
            await this.simulateApiCall(1000);
            
            // For demo purposes, accept any username/password
            // In production, this should validate against your backend
            if (username && password) {
                localStorage.setItem('admin_authenticated', 'true');
                localStorage.setItem('admin_username', username);
                this.isLoggedIn = true;
                this.showDashboard();
                this.showNotification('Login successful!', 'success');
            } else {
                throw new Error('Please enter both username and password');
            }
        } catch (error) {
            this.showNotification(error.message || 'Login failed. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    handleLogout() {
        localStorage.removeItem('admin_authenticated');
        localStorage.removeItem('admin_username');
        this.isLoggedIn = false;
        this.showLogin();
        this.showNotification('Logged out successfully', 'info');
    }

    showLogin() {
        document.getElementById('login-screen').style.display = 'flex';
        document.getElementById('admin-dashboard').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('admin-dashboard').style.display = 'flex';
        this.loadDashboardData();
    }

    handleNavigation(e) {
        e.preventDefault();
        
        const section = e.target.getAttribute('data-section');
        if (!section) return;

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        e.target.classList.add('active');

        // Show corresponding section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        
        const targetSection = document.getElementById(`${section}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = section;
            
            // Update page title
            const pageTitle = document.getElementById('page-title');
            pageTitle.textContent = this.getSectionTitle(section);
            
            // Load section-specific data
            this.loadSectionData(section);
        }
    }

    getSectionTitle(section) {
        const titles = {
            dashboard: 'Dashboard',
            bookings: 'Manage Bookings',
            inquiries: 'Customer Inquiries',
            services: 'Manage Services',
            customers: 'Customer Database',
            analytics: 'Analytics & Reports',
            settings: 'Settings'
        };
        return titles[section] || 'Dashboard';
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('active');
    }

    async loadInitialData() {
        if (!this.isLoggedIn) return;
        
        try {
            await Promise.all([
                this.loadBookings(),
                this.loadInquiries(),
                this.loadCustomers()
            ]);
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    async loadDashboardData() {
        try {
            // Update stats
            document.getElementById('total-bookings').textContent = this.bookings.length;
            document.getElementById('total-inquiries').textContent = this.inquiries.filter(i => i.status === 'new').length;
            document.getElementById('total-customers').textContent = this.customers.length;
            
            // Calculate monthly revenue (demo data)
            const monthlyRevenue = this.bookings
                .filter(b => b.status === 'completed')
                .reduce((sum, b) => sum + (b.amount || 4800), 0);
            document.getElementById('monthly-revenue').textContent = `₹${monthlyRevenue.toLocaleString()}`;

            // Load recent bookings and inquiries
            this.loadRecentBookings();
            this.loadRecentInquiries();
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    async loadBookings() {
        try {
            // Simulate API call - replace with actual API endpoint
            const response = await this.simulateApiCall(500, this.generateSampleBookings());
            this.bookings = response;
            this.renderBookingsTable();
        } catch (error) {
            this.showNotification('Error loading bookings', 'error');
        }
    }

    async loadInquiries() {
        try {
            // Simulate API call - replace with actual API endpoint
            const response = await this.simulateApiCall(500, this.generateSampleInquiries());
            this.inquiries = response;
            this.renderInquiriesTable();
        } catch (error) {
            this.showNotification('Error loading inquiries', 'error');
        }
    }

    async loadCustomers() {
        try {
            // Simulate API call - replace with actual API endpoint
            const response = await this.simulateApiCall(500, this.generateSampleCustomers());
            this.customers = response;
            this.renderCustomersTable();
        } catch (error) {
            this.showNotification('Error loading customers', 'error');
        }
    }

    loadSectionData(section) {
        switch (section) {
            case 'bookings':
                this.loadBookings();
                break;
            case 'inquiries':
                this.loadInquiries();
                break;
            case 'customers':
                this.loadCustomers();
                break;
            case 'analytics':
                this.loadAnalytics();
                break;
            case 'dashboard':
                this.loadDashboardData();
                break;
        }
    }

    renderBookingsTable() {
        const tbody = document.querySelector('#bookings-table tbody');
        if (!tbody) return;

        if (this.bookings.length === 0) {
            tbody.innerHTML = '<tr class="no-data-row"><td colspan="7">No bookings found</td></tr>';
            return;
        }

        tbody.innerHTML = this.bookings.map(booking => `
            <tr>
                <td>#${booking.id}</td>
                <td>${booking.customerName}</td>
                <td>${booking.phone}</td>
                <td>${booking.service}</td>
                <td>${this.formatDateTime(booking.datetime)}</td>
                <td><span class="status-badge status-${booking.status}">${booking.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="adminPanel.viewBooking('${booking.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="adminPanel.updateBookingStatus('${booking.id}')">
                        <i class="fas fa-edit"></i> Update
                    </button>
                </td>
            </tr>
        `).join('');
    }

    renderInquiriesTable() {
        const tbody = document.querySelector('#inquiries-table tbody');
        if (!tbody) return;

        if (this.inquiries.length === 0) {
            tbody.innerHTML = '<tr class="no-data-row"><td colspan="7">No inquiries found</td></tr>';
            return;
        }

        tbody.innerHTML = this.inquiries.map(inquiry => `
            <tr>
                <td>${this.formatDate(inquiry.date)}</td>
                <td>${inquiry.name}</td>
                <td>${inquiry.phone}</td>
                <td>${inquiry.email}</td>
                <td>${inquiry.serviceType}</td>
                <td><span class="status-badge status-${inquiry.status}">${inquiry.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="adminPanel.viewInquiry('${inquiry.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="adminPanel.replyInquiry('${inquiry.id}')">
                        <i class="fas fa-reply"></i> Reply
                    </button>
                </td>
            </tr>
        `).join('');
    }

    renderCustomersTable() {
        const tbody = document.querySelector('#customers-table tbody');
        if (!tbody) return;

        if (this.customers.length === 0) {
            tbody.innerHTML = '<tr class="no-data-row"><td colspan="6">No customers found</td></tr>';
            return;
        }

        tbody.innerHTML = this.customers.map(customer => `
            <tr>
                <td>${customer.name}</td>
                <td>${customer.phone}</td>
                <td>${customer.email}</td>
                <td>${customer.totalBookings}</td>
                <td>${this.formatDate(customer.lastService)}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="adminPanel.viewCustomer('${customer.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="adminPanel.contactCustomer('${customer.id}')">
                        <i class="fas fa-phone"></i> Contact
                    </button>
                </td>
            </tr>
        `).join('');
    }

    loadRecentBookings() {
        const container = document.getElementById('recent-bookings');
        if (!container) return;

        const recentBookings = this.bookings.slice(0, 5);
        if (recentBookings.length === 0) {
            container.innerHTML = '<p class="no-data">No recent bookings</p>';
            return;
        }

        container.innerHTML = recentBookings.map(booking => `
            <div class="recent-item">
                <strong>${booking.customerName}</strong> - ${booking.service}
                <br><small>${this.formatDateTime(booking.datetime)}</small>
            </div>
        `).join('');
    }

    loadRecentInquiries() {
        const container = document.getElementById('recent-inquiries');
        if (!container) return;

        const recentInquiries = this.inquiries.slice(0, 5);
        if (recentInquiries.length === 0) {
            container.innerHTML = '<p class="no-data">No recent inquiries</p>';
            return;
        }

        container.innerHTML = recentInquiries.map(inquiry => `
            <div class="recent-item">
                <strong>${inquiry.name}</strong> - ${inquiry.serviceType}
                <br><small>${this.formatDate(inquiry.date)}</small>
            </div>
        `).join('');
    }

    loadAnalytics() {
        // Initialize charts (using Chart.js would be ideal)
        this.initializeCharts();
    }

    initializeCharts() {
        // Placeholder for chart initialization
        // In a real implementation, you would use Chart.js or similar library
        console.log('Charts would be initialized here with Chart.js');
    }

    viewBooking(bookingId) {
        const booking = this.bookings.find(b => b.id === bookingId);
        if (!booking) return;

        const modal = document.getElementById('booking-modal');
        const details = document.getElementById('booking-details');
        
        details.innerHTML = `
            <div class="booking-details">
                <p><strong>Booking ID:</strong> #${booking.id}</p>
                <p><strong>Customer:</strong> ${booking.customerName}</p>
                <p><strong>Phone:</strong> ${booking.phone}</p>
                <p><strong>Email:</strong> ${booking.email}</p>
                <p><strong>Service:</strong> ${booking.service}</p>
                <p><strong>Date & Time:</strong> ${this.formatDateTime(booking.datetime)}</p>
                <p><strong>Vehicle:</strong> ${booking.vehicle}</p>
                <p><strong>Status:</strong> <span class="status-badge status-${booking.status}">${booking.status}</span></p>
                <p><strong>Amount:</strong> ₹${booking.amount}</p>
                <p><strong>Notes:</strong> ${booking.notes || 'No additional notes'}</p>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    viewInquiry(inquiryId) {
        const inquiry = this.inquiries.find(i => i.id === inquiryId);
        if (!inquiry) return;

        const modal = document.getElementById('inquiry-modal');
        const details = document.getElementById('inquiry-details');
        
        details.innerHTML = `
            <div class="inquiry-details">
                <p><strong>Date:</strong> ${this.formatDate(inquiry.date)}</p>
                <p><strong>Name:</strong> ${inquiry.name}</p>
                <p><strong>Phone:</strong> ${inquiry.phone}</p>
                <p><strong>Email:</strong> ${inquiry.email}</p>
                <p><strong>Service Type:</strong> ${inquiry.serviceType}</p>
                <p><strong>Message:</strong></p>
                <div class="message-content">${inquiry.message}</div>
                <p><strong>Status:</strong> <span class="status-badge status-${inquiry.status}">${inquiry.status}</span></p>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    closeModal(e) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    updateBusinessInfo(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const businessInfo = Object.fromEntries(formData);
        
        // Simulate API call to update business info
        this.simulateApiCall(1000)
            .then(() => {
                this.showNotification('Business information updated successfully!', 'success');
            })
            .catch(() => {
                this.showNotification('Error updating business information', 'error');
            });
    }

    updatePricing(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const pricingInfo = Object.fromEntries(formData);
        
        // Simulate API call to update pricing
        this.simulateApiCall(1000)
            .then(() => {
                this.showNotification('Pricing updated successfully!', 'success');
            })
            .catch(() => {
                this.showNotification('Error updating pricing', 'error');
            });
    }

    exportBookings() {
        const csvContent = this.convertToCSV(this.bookings, [
            'id', 'customerName', 'phone', 'email', 'service', 'datetime', 'status', 'amount'
        ]);
        this.downloadCSV(csvContent, 'bookings.csv');
        this.showNotification('Bookings exported successfully!', 'success');
    }

    exportCustomers() {
        const csvContent = this.convertToCSV(this.customers, [
            'name', 'phone', 'email', 'totalBookings', 'lastService'
        ]);
        this.downloadCSV(csvContent, 'customers.csv');
        this.showNotification('Customers exported successfully!', 'success');
    }

    convertToCSV(data, headers) {
        const csvHeaders = headers.join(',');
        const csvRows = data.map(row => 
            headers.map(header => `"${row[header] || ''}"`).join(',')
        );
        return [csvHeaders, ...csvRows].join('\n');
    }

    downloadCSV(content, filename) {
        const blob = new Blob([content], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${this.getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;

        // Add to page
        document.body.appendChild(notification);

        // Add styles if not already added
        if (!document.getElementById('notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: white;
                    padding: 1rem 1.5rem;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    z-index: 3000;
                    animation: slideInRight 0.3s ease;
                    max-width: 400px;
                }
                .notification-success { border-left: 4px solid #28a745; }
                .notification-error { border-left: 4px solid #dc3545; }
                .notification-info { border-left: 4px solid #17a2b8; }
                .notification-warning { border-left: 4px solid #ffc107; }
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    cursor: pointer;
                    margin-left: auto;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Close button functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            info: 'info-circle',
            warning: 'exclamation-triangle'
        };
        return icons[type] || 'info-circle';
    }

    // Utility methods
    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN');
    }

    formatDateTime(dateString) {
        return new Date(dateString).toLocaleString('en-IN');
    }

    simulateApiCall(delay, data = null) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                if (Math.random() > 0.1) { // 90% success rate
                    resolve(data);
                } else {
                    reject(new Error('API call failed'));
                }
            }, delay);
        });
    }

    // Sample data generators (replace with actual API calls)
    generateSampleBookings() {
        return [
            {
                id: 'BK001',
                customerName: 'Rajesh Kumar',
                phone: '9876543210',
                email: 'rajesh@email.com',
                service: 'Comprehensive Package',
                datetime: '2024-01-15T10:00:00',
                vehicle: 'Maruti Swift',
                status: 'confirmed',
                amount: 4800,
                notes: 'First time customer'
            },
            {
                id: 'BK002',
                customerName: 'Priya Sharma',
                phone: '8765432109',
                email: 'priya@email.com',
                service: 'Interior Cleaning',
                datetime: '2024-01-16T14:30:00',
                vehicle: 'Honda City',
                status: 'completed',
                amount: 1500,
                notes: 'Regular customer'
            }
        ];
    }

    generateSampleInquiries() {
        return [
            {
                id: 'INQ001',
                date: '2024-01-14',
                name: 'Suresh Babu',
                phone: '7654321098',
                email: 'suresh@email.com',
                serviceType: 'AC Foam Service',
                message: 'Hi, I need AC foam service for my car. What is the cost and when can you do it?',
                status: 'new'
            },
            {
                id: 'INQ002',
                date: '2024-01-13',
                name: 'Meera Devi',
                phone: '6543210987',
                email: 'meera@email.com',
                serviceType: 'Glass Polish',
                message: 'My car windshield has some scratches. Can you polish it?',
                status: 'replied'
            }
        ];
    }

    generateSampleCustomers() {
        return [
            {
                id: 'CUST001',
                name: 'Rajesh Kumar',
                phone: '9876543210',
                email: 'rajesh@email.com',
                totalBookings: 3,
                lastService: '2024-01-15'
            },
            {
                id: 'CUST002',
                name: 'Priya Sharma',
                phone: '8765432109',
                email: 'priya@email.com',
                totalBookings: 5,
                lastService: '2024-01-16'
            }
        ];
    }
}

// Initialize admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});

// Export for global access
window.AdminPanel = AdminPanel;
