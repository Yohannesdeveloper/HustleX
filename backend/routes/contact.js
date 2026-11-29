const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { sendMail, sendMailAsync, buildFormalEmail } = require('../services/mail');

const contactValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email address'),
  body('subject').trim().isLength({ min: 5, max: 200 }).withMessage('Subject must be between 5 and 200 characters'),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be between 10 and 2000 characters')
];

router.post('/', contactValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, subject, message } = req.body;
    const adminTo = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

    const adminEmailPayload = buildFormalEmail({
      subtitle: 'Contact Us Notification',
      title: 'New Contact Form Inquiry',
      greeting: 'Hello HustleX Support Team,',
      paragraphs: [
        'A new inquiry has been submitted through the HustleX Contact Us form. Please review the details below and respond accordingly.',
      ],
      details: [
        { label: 'Sender Name', value: name },
        { label: 'Sender Email', value: email },
        { label: 'Subject', value: subject },
        { label: 'Message', value: message },
      ],
      signature: 'HustleX Automated Notification System',
      recipientEmail: adminTo,
    });

    await sendMail({
      to: adminTo,
      subject: `HustleX Contact Inquiry: ${subject}`,
      ...adminEmailPayload,
    });

    const userReplyPayload = buildFormalEmail({
      subtitle: 'Customer Support Confirmation',
      title: 'We Have Received Your Message',
      greeting: `Dear ${name},`,
      paragraphs: [
        'Thank you for contacting HustleX. This is an automated confirmation that we have received your inquiry.',
        'A member of our support team is reviewing your message and will respond within 24 business hours.',
      ],
      details: [
        { label: 'Reference Subject', value: subject },
        { label: 'Submitted Email', value: email },
      ],
      notice: {
        title: 'Need to add more details?',
        body: 'You may reply directly to this email with any additional information regarding your inquiry.',
      },
      signature: 'The HustleX Support Team',
      recipientEmail: email,
    });

    sendMailAsync({
      to: email,
      subject: `HustleX — Confirmation of Your Inquiry: ${subject}`,
      ...userReplyPayload,
    });

    res.status(200).json({
      success: true,
      message: "Message sent successfully! We'll get back to you soon."
    });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send message. Please try again later.'
    });
  }
});

module.exports = router;
