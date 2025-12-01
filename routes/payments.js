const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Course = require('../models/Course');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create payment intent
router.post('/create-payment-intent', auth, async (req, res) => {
  try {
    const { courseId } = req.body;
    
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user already enrolled
    const user = await User.findById(req.userId);
    const alreadyEnrolled = user.enrolledCourses.some(
      enrollment => enrollment.courseId.toString() === courseId
    );

    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: course.price * 100, // Convert to paise/cents
      currency: 'inr',
      metadata: {
        courseId: courseId,
        userId: req.userId,
        courseName: course.title
      }
    });

    res.json({
      clientSecret: paymentIntent.client_secret,
      amount: course.price
    });
  } catch (error) {
    console.error('Payment intent error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Confirm payment and enroll user
router.post('/confirm-payment', auth, async (req, res) => {
  try {
    const { paymentIntentId, courseId } = req.body;

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({ message: 'Payment not completed' });
    }

    // Enroll user in course
    const user = await User.findById(req.userId);
    const course = await Course.findById(courseId);

    // Add to user's enrolled courses
    user.enrolledCourses.push({
      courseId: courseId,
      enrolledAt: new Date(),
      progress: 0
    });

    // Add to payment history
    user.paymentHistory.push({
      courseId: courseId,
      amount: course.price,
      paymentId: paymentIntentId,
      status: 'completed',
      paidAt: new Date()
    });

    await user.save();

    // Update course enrollment count
    course.enrolledStudents.push(req.userId);
    course.totalEnrollments += 1;
    await course.save();

    res.json({ 
      message: 'Payment successful! You are now enrolled in the course.',
      enrollment: {
        courseId: courseId,
        enrolledAt: new Date()
      }
    });
  } catch (error) {
    console.error('Payment confirmation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get payment history
router.get('/history', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('paymentHistory.courseId', 'title thumbnail')
      .select('paymentHistory');

    res.json(user.paymentHistory);
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Webhook for Stripe events
router.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('Payment succeeded:', paymentIntent.id);
      break;
    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({received: true});
});

module.exports = router;