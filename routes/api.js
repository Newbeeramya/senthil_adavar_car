const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');
const router = express.Router();

// Rate limiting for API endpoints
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // limit each IP to 50 requests per windowMs
    message: 'Too many API requests from this IP, please try again later.'
});

const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // limit each IP to 5 contact form submissions per hour
    message: 'Too many contact form submissions from this IP, please try again later.'
});

router.use(apiLimiter);

// Email transporter configuration
const createEmailTransporter = () => {
    return nodemailer.createTransporter({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'srisenthilandavarmotors@gmail.com',
            pass: process.env.EMAIL_PASS || 'your-app-password'
        }
    });
};

// Validation middleware
const contactValidation = [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('phone').trim().matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits'),
    body('email').optional().isEmail().withMessage('Please provide a valid email address'),
    body('service-type').isIn(['comprehensive', 'specific', 'consultation']).withMessage('Invalid service type'),
    body('message').optional().isLength({ max: 1000 }).withMessage('Message must not exceed 1000 characters')
];

const bookingValidation = [
    body('customer-name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
    body('customer-phone').trim().matches(/^[0-9]{10}$/).withMessage('Phone number must be 10 digits'),
    body('customer-email').optional().isEmail().withMessage('Please provide a valid email address'),
    body('vehicle-type').isIn(['small', 'medium', 'large']).withMessage('Invalid vehicle type'),
    body('service-package').isIn(['comprehensive', 'vehicle-specific', 'engine-oil']).withMessage('Invalid service package'),
    body('preferred-date').isISO8601().toDate().withMessage('Invalid date format'),
    body('preferred-time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format')
];

// Services data
const servicesData = {
    core: [
        {
            id: 'rubber-polish',
            name: 'Rubber Polish Double Coating',
            description: 'Premium rubber polish with double coating for long-lasting protection',
            duration: '2-3 hours',
            price: 'Included in packages'
        },
        {
            id: 'glass-polish',
            name: 'Head Light & Windshield Glass Polish',
            description: 'Crystal clear visibility with professional glass polishing',
            duration: '1-2 hours',
            price: 'Included in packages'
        },
        {
            id: 'interior-cleaning',
            name: 'Interior Cleaning',
            description: 'Deep cleaning of car interiors including seats and dashboard',
            duration: '2-3 hours',
            price: 'Included in packages'
        },
        {
            id: 'general-checkup',
            name: 'General Check-up',
            description: 'Comprehensive vehicle inspection and maintenance check',
            duration: '1-2 hours',
            price: 'Included in packages'
        },
        {
            id: 'ac-cleaning',
            name: 'AC Foam Cleaning',
            description: 'Professional AC system cleaning with foam treatment',
            duration: '1-2 hours',
            price: 'Included in packages'
        },
        {
            id: 'brake-cleaning',
            name: 'Brake Cleaning',
            description: 'Complete brake system cleaning and maintenance',
            duration: '2-3 hours',
            price: 'Included in packages'
        },
        {
            id: 'water-wash',
            name: 'Water/Foam Wash',
            description: 'Thorough exterior washing with water and foam',
            duration: '1 hour',
            price: 'Included in packages'
        },
        {
            id: 'under-chase-painting',
            name: 'Under Chase Painting',
            description: 'Protective undercarriage painting and coating',
            duration: '3-4 hours',
            price: 'Included in packages'
        }
    ],
    packages: {
        comprehensive: {
            name: 'Comprehensive Service Package',
            originalPrice: 6900,
            offerPrice: 4800,
            savings: 2100,
            includes: 'All core services included',
            features: ['Quality guarantee', 'Free pickup & drop', '24/7 support']
        },
        vehicleSpecific: {
            name: 'Vehicle-Specific Services',
            pricing: {
                small: 1000,
                large: 1300
            }
        },
        engineOil: {
            name: 'Engine Oil Services',
            pricing: {
                small: 2399,
                medium: 2499,
                large: 3499
            }
        }
    }
};

// API Routes

// Get all services
router.get('/services', (req, res) => {
    try {
        res.json({
            success: true,
            data: servicesData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch services',
            error: error.message
        });
    }
});

// Get specific service
router.get('/services/:serviceId', (req, res) => {
    try {
        const { serviceId } = req.params;
        const service = servicesData.core.find(s => s.id === serviceId);
        
        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }
        
        res.json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch service',
            error: error.message
        });
    }
});

// Contact form submission
router.post('/contact', contactLimiter, contactValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { name, phone, email, 'service-type': serviceType, message } = req.body;
        
        // Create email transporter
        const transporter = createEmailTransporter();
        
        // Email to business owner
        const ownerMailOptions = {
            from: process.env.EMAIL_USER || 'srisenthilandavarmotors@gmail.com',
            to: 'nirmal.kumar@srisenthilandavarmotors.com',
            subject: `New Contact Form Submission - ${serviceType}`,
            html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Email:</strong> ${email || 'Not provided'}</p>
                <p><strong>Service Type:</strong> ${serviceType}</p>
                <p><strong>Message:</strong> ${message || 'No message provided'}</p>
                <p><strong>Submitted:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
            `
        };
        
        // Confirmation email to customer
        const customerMailOptions = {
            from: process.env.EMAIL_USER || 'srisenthilandavarmotors@gmail.com',
            to: email,
            subject: 'Thank you for contacting Sri Senthil Andavar Motors',
            html: `
                <h2>Thank you for your inquiry!</h2>
                <p>Dear ${name},</p>
                <p>We have received your message and will get back to you within 24 hours.</p>
                <p><strong>Your inquiry details:</strong></p>
                <p>Service Type: ${serviceType}</p>
                <p>Phone: ${phone}</p>
                <br>
                <p>Best regards,<br>Sri Senthil Andavar Motors Team</p>
                <p>Phone: 76399 80839, 86678 75755</p>
                <p>Address: No:6, Karur Bye Pass Road, Opp Kalaignar Arivalayam, Mala Chinthamani, Trichy - 620 002</p>
            `
        };
        
        // Send emails
        await transporter.sendMail(ownerMailOptions);
        if (email) {
            await transporter.sendMail(customerMailOptions);
        }
        
        res.json({
            success: true,
            message: 'Message sent successfully! We will contact you soon.'
        });
        
    } catch (error) {
        console.error('Contact form error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message. Please try again later.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Booking form submission
router.post('/booking', contactLimiter, bookingValidation, async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const {
            'customer-name': customerName,
            'customer-phone': customerPhone,
            'customer-email': customerEmail,
            'vehicle-type': vehicleType,
            'service-package': servicePackage,
            'preferred-date': preferredDate,
            'preferred-time': preferredTime
        } = req.body;
        
        // Generate booking ID
        const bookingId = `SSM${Date.now()}${Math.floor(Math.random() * 1000)}`;
        
        // Create email transporter
        const transporter = createEmailTransporter();
        
        // Format date and time
        const formattedDate = new Date(preferredDate).toLocaleDateString('en-IN');
        const formattedDateTime = `${formattedDate} at ${preferredTime}`;
        
        // Email to business owner
        const ownerMailOptions = {
            from: process.env.EMAIL_USER || 'srisenthilandavarmotors@gmail.com',
            to: 'nirmal.kumar@srisenthilandavarmotors.com',
            subject: `New Service Booking - ${bookingId}`,
            html: `
                <h2>New Service Booking</h2>
                <p><strong>Booking ID:</strong> ${bookingId}</p>
                <p><strong>Customer Name:</strong> ${customerName}</p>
                <p><strong>Phone:</strong> ${customerPhone}</p>
                <p><strong>Email:</strong> ${customerEmail || 'Not provided'}</p>
                <p><strong>Vehicle Type:</strong> ${vehicleType}</p>
                <p><strong>Service Package:</strong> ${servicePackage}</p>
                <p><strong>Preferred Date & Time:</strong> ${formattedDateTime}</p>
                <p><strong>Booked:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                <br>
                <p><em>Please confirm this booking by calling the customer.</em></p>
            `
        };
        
        // Confirmation email to customer
        const customerMailOptions = {
            from: process.env.EMAIL_USER || 'srisenthilandavarmotors@gmail.com',
            to: customerEmail,
            subject: `Booking Confirmation - ${bookingId}`,
            html: `
                <h2>Booking Confirmation</h2>
                <p>Dear ${customerName},</p>
                <p>Thank you for booking with Sri Senthil Andavar Motors!</p>
                <p><strong>Booking Details:</strong></p>
                <p>Booking ID: ${bookingId}</p>
                <p>Service Package: ${servicePackage}</p>
                <p>Vehicle Type: ${vehicleType}</p>
                <p>Preferred Date & Time: ${formattedDateTime}</p>
                <br>
                <p>We will confirm your appointment within 2 hours. Please keep your phone available.</p>
                <p>If you need to make any changes, please call us at 76399 80839 or 86678 75755.</p>
                <br>
                <p>Best regards,<br>Sri Senthil Andavar Motors Team</p>
                <p>Address: No:6, Karur Bye Pass Road, Opp Kalaignar Arivalayam, Mala Chinthamani, Trichy - 620 002</p>
            `
        };
        
        // Send emails
        await transporter.sendMail(ownerMailOptions);
        if (customerEmail) {
            await transporter.sendMail(customerMailOptions);
        }
        
        res.json({
            success: true,
            message: 'Appointment booked successfully! We will confirm your booking shortly.',
            bookingId: bookingId
        });
        
    } catch (error) {
        console.error('Booking form error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to book appointment. Please try again later.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Get pricing information
router.get('/pricing', (req, res) => {
    try {
        res.json({
            success: true,
            data: servicesData.packages
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pricing',
            error: error.message
        });
    }
});

// Get available time slots
router.get('/availability/:date', (req, res) => {
    try {
        const { date } = req.params;
        
        // Basic availability logic (in real app, check against database)
        const availableSlots = [
            '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'
        ];
        
        // Simulate some booked slots
        const bookedSlots = Math.random() > 0.5 ? ['10:00', '15:00'] : ['11:00'];
        const available = availableSlots.filter(slot => !bookedSlots.includes(slot));
        
        res.json({
            success: true,
            data: {
                date: date,
                availableSlots: available,
                bookedSlots: bookedSlots
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch availability',
            error: error.message
        });
    }
});

// Business information endpoint
router.get('/business-info', (req, res) => {
    try {
        const businessInfo = {
            name: 'Sri Senthil Andavar Motors',
            proprietor: 'E. Nirmal Kumar',
            address: {
                street: 'No:6, Karur Bye Pass Road',
                landmark: 'Opp Kalaignar Arivalayam',
                area: 'Mala Chinthamani',
                city: 'Trichy',
                pincode: '620 002',
                state: 'Tamil Nadu',
                country: 'India'
            },
            contact: {
                phones: ['76399 80839', '86678 75755'],
                email: 'info@srisenthilandavarmotors.com'
            },
            workingHours: {
                weekdays: 'Mon - Sat: 8:00 AM - 8:00 PM',
                sunday: 'Sunday: 9:00 AM - 6:00 PM'
            },
            services: {
                emergency: '24/7 Breakdown Services',
                specialties: [
                    'Cashless Accidental Repairs',
                    'Insurance Renewals',
                    'Tyre & Battery Services',
                    'Original Spare Parts',
                    'Car Beauty Care',
                    'Painting Booth'
                ]
            }
        };
        
        res.json({
            success: true,
            data: businessInfo
        });
    } catch (error) {
        console.error('Error fetching business information:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch business information',
            error: error.message
        });
    }
});

// Admin authentication middleware
const authenticateAdmin = (req, res, next) => {
    const authHeader = req.headers.authorization;
    
    // For demo purposes, accept any token
    // In production, implement proper JWT validation
    if (authHeader && authHeader.startsWith('Bearer ')) {
        next();
    } else {
        res.status(401).json({ error: 'Unauthorized' });
    }
};

// Admin login endpoint
router.post('/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // For demo purposes - in production, validate against database
        if (username && password) {
            // Generate a simple token (use JWT in production)
            const token = Buffer.from(`${username}:${Date.now()}`).toString('base64');
            
            res.json({
                success: true,
                token,
                user: { username }
            });
        } else {
            res.status(400).json({ error: 'Username and password required' });
        }
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Get all bookings (admin only)
router.get('/admin/bookings', authenticateAdmin, async (req, res) => {
    try {
        // In production, fetch from database
        const bookings = [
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
        
        res.json({ success: true, bookings });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// Get all inquiries (admin only)
router.get('/admin/inquiries', authenticateAdmin, async (req, res) => {
    try {
        // In production, fetch from database
        const inquiries = [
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
        
        res.json({ success: true, inquiries });
    } catch (error) {
        console.error('Error fetching inquiries:', error);
        res.status(500).json({ error: 'Failed to fetch inquiries' });
    }
});

// Get all customers (admin only)
router.get('/admin/customers', authenticateAdmin, async (req, res) => {
    try {
        // In production, fetch from database
        const customers = [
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
        
        res.json({ success: true, customers });
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// Update booking status (admin only)
router.put('/admin/bookings/:id/status', authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        // In production, update in database
        console.log(`Updating booking ${id} status to ${status}`);
        
        res.json({ success: true, message: 'Booking status updated' });
    } catch (error) {
        console.error('Error updating booking status:', error);
        res.status(500).json({ error: 'Failed to update booking status' });
    }
});

// Update inquiry status (admin only)
router.put('/admin/inquiries/:id/status', authenticateAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        // In production, update in database
        console.log(`Updating inquiry ${id} status to ${status}`);
        
        res.json({ success: true, message: 'Inquiry status updated' });
    } catch (error) {
        console.error('Error updating inquiry status:', error);
        res.status(500).json({ error: 'Failed to update inquiry status' });
    }
});

// Get dashboard stats (admin only)
router.get('/admin/dashboard/stats', authenticateAdmin, async (req, res) => {
    try {
        // In production, calculate from database
        const stats = {
            totalBookings: 15,
            newInquiries: 3,
            totalCustomers: 12,
            monthlyRevenue: 72000
        };
        
        res.json({ success: true, stats });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

// Update business settings (admin only)
router.put('/admin/settings/business', authenticateAdmin, async (req, res) => {
    try {
        const businessInfo = req.body;
        
        // In production, update in database
        console.log('Updating business info:', businessInfo);
        
        res.json({ success: true, message: 'Business information updated' });
    } catch (error) {
        console.error('Error updating business info:', error);
        res.status(500).json({ error: 'Failed to update business information' });
    }
});

// Update pricing settings (admin only)
router.put('/admin/settings/pricing', authenticateAdmin, async (req, res) => {
    try {
        const pricingInfo = req.body;
        
        // In production, update in database
        console.log('Updating pricing info:', pricingInfo);
        
        res.json({ success: true, message: 'Pricing updated' });
    } catch (error) {
        console.error('Error updating pricing:', error);
        res.status(500).json({ error: 'Failed to update pricing' });
    }
});

module.exports = router;
