import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, Users, Star, Play, ShoppingCart } from 'lucide-react';
import axios from 'axios';

const CourseDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourseDetails();
    if (isAuthenticated) {
      checkAccess();
    }
  }, [id, isAuthenticated]);

  const fetchCourseDetails = async () => {
    try {
      const response = await axios.get(`/api/courses/${id}`);
      setCourse(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkAccess = async () => {
    try {
      const response = await axios.get(`/api/courses/${id}/access`);
      setHasAccess(response.data.hasAccess);
    } catch (error) {
      console.error('Error checking access:', error);
    }
  };

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/checkout/${id}`);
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
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <img 
            src={course.thumbnail || 'https://via.placeholder.com/800x400?text=Course+Image'} 
            alt={course.title}
            className="w-full h-64 object-cover rounded-lg mb-6"
          />
          
          <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
          <p className="text-gray-600 mb-6">{course.description}</p>

          <div className="flex items-center gap-6 mb-6 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Clock size={16} />
              <span>{course.duration} hours</span>
            </div>
            <div className="flex items-center gap-1">
              <Users size={16} />
              <span>{course.totalEnrollments || 0} students</span>
            </div>
            <div className="flex items-center gap-1">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <span>{course.rating?.average || 0} ({course.rating?.count || 0} reviews)</span>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">What you'll learn</h3>
            <ul className="space-y-2">
              {course.whatYouWillLearn?.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">✓</span>
                  <span>{item}</span>
                </li>
              )) || [
                <li key={1} className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">✓</span>
                  <span>Master the fundamentals</span>
                </li>,
                <li key={2} className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">✓</span>
                  <span>Build real-world projects</span>
                </li>
              ]}
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-semibold mb-4">Course Content</h3>
            <div className="space-y-3">
              {course.videos?.map((video, index) => (
                <div key={video._id} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    <Play size={16} className="text-blue-600" />
                    <span>{video.title}</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              )) || (
                <div className="text-gray-500">Course content will be available after enrollment</div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                <span className="text-3xl font-bold text-green-600">₹{course.price}</span>
                {course.originalPrice > course.price && (
                  <span className="text-lg text-gray-500 line-through">₹{course.originalPrice}</span>
                )}
              </div>
              {course.originalPrice > course.price && (
                <span className="text-sm text-green-600">
                  {Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)}% off
                </span>
              )}
            </div>

            {hasAccess ? (
              <Link
                to={`/watch/${course._id}/${course.videos?.[0]?._id}`}
                className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <Play size={20} />
                Start Learning
              </Link>
            ) : (
              <button
                onClick={handleEnroll}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                <ShoppingCart size={20} />
                Enroll Now
              </button>
            )}

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Level:</span>
                <span className="font-medium">{course.level}</span>
              </div>
              <div className="flex justify-between">
                <span>Category:</span>
                <span className="font-medium">{course.category}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration:</span>
                <span className="font-medium">{course.duration} hours</span>
              </div>
              <div className="flex justify-between">
                <span>Access:</span>
                <span className="font-medium">Lifetime</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;