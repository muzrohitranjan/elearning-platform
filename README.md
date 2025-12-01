# E-Learning Platform

A scalable e-learning platform built with Node.js, React, and MongoDB that can handle 1500+ concurrent users.

## 🚀 Features

### Core Features
- **User Authentication & Authorization** - JWT-based secure login/register
- **Course Management** - Browse, search, and filter courses
- **Secure Video Streaming** - Anti-download protection with time-limited tokens
- **Payment Integration** - Stripe payment gateway for course purchases
- **Progress Tracking** - Track video completion and course progress
- **Support System** - Email-based support tickets and FAQ
- **Responsive Design** - Mobile-friendly interface

### Security Features
- **Video Protection** - No download, right-click disabled, streaming tokens
- **Rate Limiting** - API protection against abuse
- **Input Validation** - Secure data handling
- **CORS Protection** - Cross-origin request security
- **Helmet.js** - Security headers

### Scalability Features
- **Database Indexing** - Optimized queries for better performance
- **Connection Pooling** - Efficient database connections
- **Compression** - Gzip compression for faster loading
- **Caching Ready** - Redis integration for session management
- **Load Balancer Ready** - Horizontal scaling support

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Stripe** - Payment processing
- **Nodemailer** - Email notifications
- **Redis** - Caching and sessions

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **React Player** - Video streaming
- **Stripe Elements** - Payment UI

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Redis (optional, for caching)
- Stripe account for payments

### Backend Setup

1. **Clone and install dependencies:**
```bash
cd elearning-platform
npm install
```

2. **Environment Configuration:**
```bash
cp .env.example .env
```

Edit `.env` file with your configurations:
```env
MONGODB_URI=mongodb://localhost:27017/elearning
JWT_SECRET=your-super-secret-jwt-key
STRIPE_SECRET_KEY=sk_test_your_stripe_key
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

3. **Start the server:**
```bash
npm run dev
```

### Frontend Setup

1. **Install client dependencies:**
```bash
cd client
npm install
```

2. **Create client environment file:**
```bash
# client/.env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_key
```

3. **Start the client:**
```bash
npm start
```

## 🏗️ Project Structure

```
elearning-platform/
├── server.js              # Main server file
├── package.json           # Backend dependencies
├── .env.example          # Environment template
├── models/               # Database models
│   ├── User.js
│   ├── Course.js
│   └── Video.js
├── routes/               # API routes
│   ├── auth.js
│   ├── courses.js
│   ├── payments.js
│   ├── support.js
│   └── videos.js
├── middleware/           # Custom middleware
│   └── auth.js
├── client/              # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── utils/
│   └── package.json
└── uploads/             # File uploads directory
```

## 🔧 Configuration

### Database Setup
The platform uses MongoDB with optimized indexes for performance:
- User email indexing for fast authentication
- Course search indexing for text search
- Video progress tracking indexes

### Payment Setup
1. Create a Stripe account
2. Get your API keys from Stripe Dashboard
3. Configure webhook endpoints for payment confirmations
4. Add keys to environment variables

### Email Setup
1. Enable 2-factor authentication on Gmail
2. Generate an app-specific password
3. Add credentials to environment variables

### Video Storage (Production)
For production, integrate with:
- **AWS S3** for video storage
- **CloudFront** for CDN delivery
- **AWS MediaConvert** for video processing

## 🚀 Deployment

### Production Deployment

1. **Server Requirements:**
   - 4GB RAM minimum for 1500+ users
   - Load balancer (Nginx/HAProxy)
   - MongoDB cluster or Atlas
   - Redis cluster for sessions

2. **Environment Setup:**
```bash
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://your-cluster
REDIS_URL=redis://your-redis-cluster
```

3. **Docker Deployment:**
```dockerfile
# Dockerfile example
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Scaling for 1500+ Users

1. **Horizontal Scaling:**
   - Multiple server instances behind load balancer
   - Database read replicas
   - CDN for static assets

2. **Performance Optimization:**
   - Enable gzip compression
   - Implement Redis caching
   - Database connection pooling
   - API rate limiting

3. **Monitoring:**
   - Server health checks
   - Database performance monitoring
   - Error logging and alerts

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course details
- `GET /api/courses/user/enrolled` - Get user's courses
- `GET /api/courses/:id/videos` - Get course videos (protected)

### Payments
- `POST /api/payments/create-payment-intent` - Create payment
- `POST /api/payments/confirm-payment` - Confirm payment
- `GET /api/payments/history` - Payment history

### Videos
- `GET /api/videos/:id/stream` - Get streaming URL (protected)
- `POST /api/videos/:id/progress` - Update watch progress
- `GET /api/videos/:id/progress` - Get watch progress

### Support
- `POST /api/support/ticket` - Create support ticket
- `GET /api/support/tickets` - Get user tickets
- `POST /api/support/contact` - Contact form
- `GET /api/support/faq` - Get FAQ

## 🔒 Security Features

### Video Protection
- Time-limited streaming tokens
- No right-click context menu
- Disabled picture-in-picture
- No download controls
- Server-side access validation

### API Security
- JWT token authentication
- Rate limiting (100 requests/15 minutes)
- CORS protection
- Input validation and sanitization
- Helmet.js security headers

### Payment Security
- Stripe secure payment processing
- Webhook signature verification
- Payment intent validation
- Secure token handling

## 🎯 Usage Examples

### Student Workflow
1. Register/Login to platform
2. Browse available courses
3. Purchase course via Stripe
4. Access course videos
5. Track progress automatically
6. Get support when needed

### Course Access Control
```javascript
// Check if user has access to course
const hasAccess = user.enrolledCourses.some(
  enrollment => enrollment.courseId.toString() === courseId
);
```

### Video Streaming Security
```javascript
// Generate time-limited streaming token
const streamingToken = generateStreamingToken(videoId, userId);
const secureUrl = `${videoUrl}?token=${streamingToken}&expires=${Date.now() + 3600000}`;
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For technical support:
- Create an issue on GitHub
- Email: support@yourplatform.com
- Documentation: Check the `/docs` folder

## 🔮 Future Enhancements

- Mobile app (React Native)
- Live streaming classes
- Interactive coding exercises
- AI-powered recommendations
- Multi-language support
- Offline video downloads (encrypted)
- Advanced analytics dashboard