import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const VideoPlayer = () => {
  const { courseId, videoId } = useParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);
  
  const [video, setVideo] = useState(null);
  const [courseVideos, setCourseVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [watchTime, setWatchTime] = useState(0);

  useEffect(() => {
    fetchVideoData();
    fetchCourseVideos();
  }, [videoId, courseId]);

  useEffect(() => {
    // Save progress every 10 seconds
    const interval = setInterval(() => {
      if (playing && watchTime > 0) {
        saveProgress();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [playing, watchTime]);

  const fetchVideoData = async () => {
    try {
      const [videoResponse, progressResponse] = await Promise.all([
        axios.get(`/api/videos/${videoId}/stream`),
        axios.get(`/api/videos/${videoId}/progress`)
      ]);

      setVideo(videoResponse.data);
      setWatchTime(progressResponse.data.timeWatched);
      setProgress(progressResponse.data.timeWatched);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching video:', error);
      toast.error('Failed to load video');
      navigate('/dashboard');
    }
  };

  const fetchCourseVideos = async () => {
    try {
      const response = await axios.get(`/api/courses/${courseId}/videos`);
      setCourseVideos(response.data);
    } catch (error) {
      console.error('Error fetching course videos:', error);
    }
  };

  const saveProgress = async () => {
    try {
      const completed = watchTime >= duration * 0.9; // 90% completion
      await axios.post(`/api/videos/${videoId}/progress`, {
        timeWatched: watchTime,
        completed
      });

      if (completed) {
        await axios.post(`/api/courses/${courseId}/videos/${videoId}/complete`);
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const handleProgress = (state) => {
    setProgress(state.playedSeconds);
    setWatchTime(state.playedSeconds);
  };

  const handleDuration = (duration) => {
    setDuration(duration);
  };

  const handleSeek = (seconds) => {
    playerRef.current?.seekTo(seconds);
    setProgress(seconds);
    setWatchTime(seconds);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentVideoIndex = courseVideos.findIndex(v => v._id === videoId);
  const nextVideo = courseVideos[currentVideoIndex + 1];
  const prevVideo = courseVideos[currentVideoIndex - 1];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Video Player */}
        <div className="lg:col-span-3">
          <div className="bg-black rounded-lg overflow-hidden">
            <div className="relative aspect-video">
              <ReactPlayer
                ref={playerRef}
                url={video.streamingUrl}
                width="100%"
                height="100%"
                playing={playing}
                volume={volume}
                muted={muted}
                onProgress={handleProgress}
                onDuration={handleDuration}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                config={{
                  file: {
                    attributes: {
                      controlsList: 'nodownload noremoteplayback',
                      disablePictureInPicture: true,
                      onContextMenu: (e) => e.preventDefault()
                    }
                  }
                }}
              />
              
              {/* Custom Controls Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setPlaying(!playing)}
                    className="text-white hover:text-blue-400 transition"
                  >
                    {playing ? <Pause size={24} /> : <Play size={24} />}
                  </button>
                  
                  <div className="flex-1">
                    <input
                      type="range"
                      min={0}
                      max={duration}
                      value={progress}
                      onChange={(e) => handleSeek(parseFloat(e.target.value))}
                      className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  
                  <span className="text-white text-sm">
                    {formatTime(progress)} / {formatTime(duration)}
                  </span>
                  
                  <button
                    onClick={() => setMuted(!muted)}
                    className="text-white hover:text-blue-400 transition"
                  >
                    {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                  
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
          
          {/* Video Info */}
          <div className="mt-6">
            <h1 className="text-2xl font-bold mb-2">{video.title}</h1>
            <p className="text-gray-600 mb-4">{video.description}</p>
            
            {/* Navigation */}
            <div className="flex gap-4">
              {prevVideo && (
                <button
                  onClick={() => navigate(`/watch/${courseId}/${prevVideo._id}`)}
                  className="bg-gray-200 text-gray-800 px-4 py-2 rounded hover:bg-gray-300 transition"
                >
                  Previous Video
                </button>
              )}
              {nextVideo && (
                <button
                  onClick={() => navigate(`/watch/${courseId}/${nextVideo._id}`)}
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                  Next Video
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Course Videos Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-semibold mb-4">Course Videos</h3>
            <div className="space-y-2">
              {courseVideos.map((courseVideo, index) => (
                <div
                  key={courseVideo._id}
                  onClick={() => navigate(`/watch/${courseId}/${courseVideo._id}`)}
                  className={`p-3 rounded cursor-pointer transition ${
                    courseVideo._id === videoId
                      ? 'bg-blue-100 border-l-4 border-blue-600'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-sm text-gray-500 mt-1">{index + 1}.</span>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium line-clamp-2">
                        {courseVideo.title}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTime(courseVideo.duration)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;