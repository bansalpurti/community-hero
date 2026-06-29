import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { 
  Camera, 
  MapPin, 
  Loader2, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  Info 
} from 'lucide-react';

const CATEGORIES = [
  "Potholes", 
  "Garbage", 
  "Water Leakage", 
  "Broken Streetlights", 
  "Road Damage", 
  "Drainage Problems", 
  "Public Property Damage", 
  "Illegal Dumping"
];

const ReportIssue = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [base64Image, setBase64Image] = useState("");
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locationError, setLocationError] = useState(false);
  
  const [formData, setFormData] = useState({ 
    title: '', 
    description: '', 
    category: '' 
  });

  // Automatically capture location when the page opens
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationError(false);
        },
        (err) => {
          console.error("Location error", err);
          setLocationError(true);
        }
      );
    } else {
      setLocationError(true);
    }
  }, []);

  // Convert image file to Base64 string for simple storage
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (Firestore limit is roughly 1MB for the whole doc)
      if (file.size > 800000) {
        alert("Image is too large. Please upload a photo under 1MB.");
        return;
      }

      setPreview(URL.createObjectURL(file));
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result); // This is the string we send to the backend
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setPreview(null);
    setBase64Image("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!base64Image) {
      alert("Please upload a photo of the issue.");
      return;
    }

    if (!location.lat) {
      alert("Please allow location access so we can pin the issue on the map.");
      return;
    }

    setLoading(true);
    try {
      const issueData = {
        ...formData,
        image: base64Image, 
        lat: location.lat,
        lng: location.lng
      };

      // Sending to our Node.js backend
      await api.post('/issues', issueData);
      
      alert("Issue reported! Our AI is analyzing the priority...");
      navigate('/dashboard');
    } catch (error) {
      console.error("Submission error:", error);
      alert("Failed to report issue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-12 px-4 max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-primary-600 p-8 text-white">
          <h1 className="text-3xl font-bold">Report an Issue</h1>
          <p className="text-blue-100 mt-2">Help your community by identifying local problems.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Image Upload Area */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700">Evidence Photo</label>
            <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-2 hover:border-primary-400 transition-colors bg-gray-50">
              {preview ? (
                <div className="relative group">
                  <img src={preview} className="h-64 w-full object-cover rounded-xl" alt="Preview" />
                  <button 
                    type="button"
                    onClick={removeImage}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center py-12 cursor-pointer">
                  <div className="bg-white p-4 rounded-full shadow-sm mb-3">
                    <Camera className="w-8 h-8 text-primary-600" />
                  </div>
                  <span className="text-gray-600 font-medium">Click to take or upload a photo</span>
                  <span className="text-gray-400 text-xs mt-1">Max size: 1MB</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          {/* Location Indicator */}
          <div className={`flex items-center gap-3 p-4 rounded-2xl border ${location.lat ? 'bg-green-50 border-green-100 text-green-700' : 'bg-amber-50 border-amber-100 text-amber-700'}`}>
            {location.lat ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            ) : (
              <Loader2 className="w-5 h-5 animate-spin flex-shrink-0" />
            )}
            <div className="text-sm">
              <p className="font-bold">{location.lat ? 'Location Captured' : 'Detecting Location...'}</p>
              <p className="opacity-80 text-xs">
                {location.lat ? `Coords: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Please enable GPS for better accuracy.'}
              </p>
            </div>
          </div>

          {/* Form Inputs */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Issue Title</label>
              <input 
                type="text"
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition"
                placeholder="e.g. Deep pothole near main gate"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})} 
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
              <select 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition appearance-none"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              >
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea 
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white outline-none transition"
                placeholder="Describe the problem in detail..."
                rows="4"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              ></textarea>
            </div>
          </div>

          {/* AI Tip */}
          <div className="flex gap-3 p-4 bg-blue-50 rounded-2xl text-blue-700 text-sm">
            <Info className="w-5 h-5 flex-shrink-0" />
            <p>Our <strong>Gemini AI</strong> will analyze your photo to automatically verify the category and suggest a priority level once you submit.</p>
          </div>

          {/* Submit Button */}
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-primary-700 active:scale-[0.98] transition-all shadow-lg shadow-primary-200 disabled:bg-gray-300 disabled:shadow-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Processing Report...
              </>
            ) : (
              "Submit Report"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReportIssue;