import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { Lock, CreditCard } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/courses/${courseId}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
      toast.error('Course not found');
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    try {
      // Create payment intent
      const { data } = await axios.post('/api/payments/create-payment-intent', {
        courseId
      });

      // Confirm payment
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (result.error) {
        toast.error(result.error.message);
      } else {
        // Payment successful
        await axios.post('/api/payments/confirm-payment', {
          paymentIntentId: result.paymentIntent.id,
          courseId
        });

        toast.success('Payment successful! You are now enrolled.');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return <div className="text-center py-12">Course not found</div>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-blue-600 text-white p-6">
          <h1 className="text-2xl font-bold">Complete Your Purchase</h1>
          <p className="text-blue-100">Secure checkout powered by Stripe</p>
        </div>

        <div className="p-6">
          {/* Course Summary */}
          <div className="border-b pb-6 mb-6">
            <div className="flex gap-4">
              <img 
                src={course.thumbnail || 'https://via.placeholder.com/120x80?text=Course'} 
                alt={course.title}
                className="w-20 h-16 object-cover rounded"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{course.title}</h3>
                <p className="text-sm text-gray-600">{course.category} • {course.level}</p>
                <p className="text-sm text-gray-600">{course.duration} hours</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-green-600">₹{course.price}</div>
                {course.originalPrice > course.price && (
                  <div className="text-sm text-gray-500 line-through">₹{course.originalPrice}</div>
                )}
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <CreditCard className="inline w-4 h-4 mr-1" />
                Card Details
              </label>
              <div className="border border-gray-300 rounded-lg p-3">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                    },
                  }}
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Lock size={16} />
                <span>Your payment information is secure and encrypted</span>
              </div>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• 7-day money-back guarantee</li>
                <li>• Lifetime access to course content</li>
                <li>• Mobile and desktop access</li>
              </ul>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-green-600">₹{course.price}</span>
              </div>

              <button
                type="submit"
                disabled={!stripe || processing}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </div>
                ) : (
                  `Pay ₹${course.price}`
                )}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              By completing your purchase, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;