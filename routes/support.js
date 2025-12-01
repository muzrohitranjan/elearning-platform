const express = require('express');
const nodemailer = require('nodemailer');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Email transporter configuration
const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Support ticket schema (you can create a separate model for this)
const supportTickets = []; // In production, use MongoDB collection

// Submit support ticket
router.post('/ticket', auth, async (req, res) => {
  try {
    const { subject, message, priority = 'medium', category } = req.body;
    
    const user = await User.findById(req.userId).select('name email');
    
    const ticket = {
      id: Date.now().toString(),
      userId: req.userId,
      userName: user.name,
      userEmail: user.email,
      subject,
      message,
      priority,
      category,
      status: 'open',
      createdAt: new Date(),
      responses: []
    };

    supportTickets.push(ticket);

    // Send email notification to support team
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.SUPPORT_EMAIL || 'support@yourplatform.com',
      subject: `New Support Ticket: ${subject}`,
      html: `
        <h3>New Support Ticket</h3>
        <p><strong>From:</strong> ${user.name} (${user.email})</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Priority:</strong> ${priority}</p>
        <p><strong>Category:</strong> ${category}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
        <p><strong>Ticket ID:</strong> ${ticket.id}</p>
      `
    };

    await transporter.sendMail(mailOptions);

    // Send confirmation email to user
    const userMailOptions = {
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Support Ticket Created - ${ticket.id}`,
      html: `
        <h3>Support Ticket Created Successfully</h3>
        <p>Dear ${user.name},</p>
        <p>Your support ticket has been created successfully. Our team will respond within 24 hours.</p>
        <p><strong>Ticket ID:</strong> ${ticket.id}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Status:</strong> Open</p>
        <br>
        <p>Best regards,<br>Support Team</p>
      `
    };

    await transporter.sendMail(userMailOptions);

    res.status(201).json({
      message: 'Support ticket created successfully',
      ticketId: ticket.id
    });
  } catch (error) {
    console.error('Support ticket error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's support tickets
router.get('/tickets', auth, async (req, res) => {
  try {
    const userTickets = supportTickets.filter(ticket => ticket.userId === req.userId);
    res.json(userTickets);
  } catch (error) {
    console.error('Get tickets error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single ticket
router.get('/tickets/:id', auth, async (req, res) => {
  try {
    const ticket = supportTickets.find(
      t => t.id === req.params.id && t.userId === req.userId
    );
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Quick contact form (for non-registered users)
router.post('/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.SUPPORT_EMAIL || 'support@yourplatform.com',
      subject: `Contact Form: ${subject}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `
    };

    await transporter.sendMail(mailOptions);

    // Send confirmation to user
    const userMailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Thank you for contacting us',
      html: `
        <h3>Thank you for your message</h3>
        <p>Dear ${name},</p>
        <p>We have received your message and will get back to you within 24 hours.</p>
        <br>
        <p>Best regards,<br>Support Team</p>
      `
    };

    await transporter.sendMail(userMailOptions);

    res.json({ message: 'Message sent successfully' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// FAQ endpoint
router.get('/faq', (req, res) => {
  const faqs = [
    {
      question: "How do I access my purchased courses?",
      answer: "After successful payment, go to 'My Courses' section in your dashboard to access all your enrolled courses."
    },
    {
      question: "Can I download videos for offline viewing?",
      answer: "No, videos are streaming-only to protect content. You need an internet connection to watch videos."
    },
    {
      question: "How long do I have access to a course?",
      answer: "Most courses provide lifetime access. Check individual course details for specific access duration."
    },
    {
      question: "What if I face technical issues during video playback?",
      answer: "Try refreshing the page or clearing browser cache. If issues persist, contact our support team."
    },
    {
      question: "How can I get a refund?",
      answer: "Refunds are available within 7 days of purchase if you haven't watched more than 20% of the course content."
    }
  ];

  res.json(faqs);
});

module.exports = router;