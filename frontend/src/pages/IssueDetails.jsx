import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  MapPin, 
  Calendar, 
  User, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  BrainCircuit,
  ArrowLeft,
  Trash2 // Added for delete
} from 'lucide-react';

const IssueDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const fetchIssue = async () => {
    try {
      const res = await api.get(`/issues/${id}`);
      setIssue(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (type) => {
    setVoting(true);
    try {
      await api.post(`/issues/${id}/vote`, { type });
      alert("Vote recorded!");
      fetchIssue(); 
    } catch (err) {
      alert(err.response?.data?.error || "Failed to vote");
    } finally {
      setVoting(false);
    }
  };

  // --- DELETE FUNCTION ---
 const handleDelete = async () => {
  if (window.confirm("Are you sure you want to delete this report?")) {
    try {
      const response = await api.delete(`/issues/${id}`);
      alert(response.data.message || "Report deleted.");
      navigate('/dashboard');
    } catch (err) {
      // This will now show the actual error message from the backend
      const errorMsg = err.response?.data?.error || "An unknown error occurred.";
      alert("Error: " + errorMsg);
      console.error("Delete Error:", err);
    }
  }
};



  const statusColors = {
    'Reported': 'bg-gray-100 text-gray-600',
    'Verified': 'bg-blue-100 text-blue-600',
    'In Progress': 'bg-purple-100 text-purple-600',
    'Resolved': 'bg-green-100 text-green-600'
  };

  return (
    <div className="pt-24 pb-12 px-4 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-primary-600 transition font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        {/* --- DELETE BUTTON (Visible only to creator) --- */}
        {issue?.createdBy === user?.uid && (
          <button 
            onClick={handleDelete}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl hover:bg-red-100 transition text-sm font-bold shadow-sm"
          >
            <Trash2 className="w-4 h-4" /> Delete Report
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Image and Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
            <img src={issue?.imageURL} alt={issue?.title} className="w-full h-96 object-cover" />
            <div className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{issue?.title}</h1>
                  <div className="flex items-center gap-4 mt-2 text-gray-500 text-sm font-medium">
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {issue?.category}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(issue?.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full font-bold text-sm ${statusColors[issue?.status]}`}>
                  {issue?.status}
                </span>
              </div>
              
              <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-wrap">
                {issue?.description || "No additional description provided."}
              </p>
            </div>
          </div>

          {/* AI Insights Card */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
            <div className="bg-white p-3 rounded-2xl shadow-sm">
              <BrainCircuit className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                AI Inspector Analysis
                <span className="text-xs bg-indigo-200 text-indigo-700 px-2 py-0.5 rounded-full font-mono">
                  {issue?.aiConfidence || 0}% Confidence
                </span>
              </h3>
              <p className="text-indigo-700 text-sm mt-1">
                Gemini AI detected this as a <strong>{issue?.priority} Priority</strong> issue. 
                The category was auto-verified as <strong>{issue?.category}</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Actions and Timeline */}
        <div className="space-y-6">
          
          {/* Community Verification Box */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary-600" /> Community Verification
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500 font-medium">Verification Progress</span>
                <span className="font-bold text-primary-600">{(issue?.confirmations || []).length}/3 Confirms</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-primary-600 h-full transition-all duration-500" 
                  style={{ width: `${Math.min(((issue?.confirmations?.length || 0) / 3) * 100, 100)}%` }}
                ></div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button 
                  onClick={() => handleVote('confirm')}
                  disabled={voting || issue?.confirmations?.includes(user?.uid) || issue?.disputes?.includes(user?.uid)}
                  className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-green-50 hover:bg-green-50 transition group disabled:opacity-50 disabled:grayscale"
                >
                  <ThumbsUp className="w-6 h-6 text-green-500 group-hover:scale-110 transition" />
                  <span className="text-xs font-bold text-green-700 mt-2">Correct</span>
                </button>
                <button 
                  onClick={() => handleVote('dispute')}
                  disabled={voting || issue?.confirmations?.includes(user?.uid) || issue?.disputes?.includes(user?.uid)}
                  className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-red-50 hover:bg-red-50 transition group disabled:opacity-50 disabled:grayscale"
                >
                  <ThumbsDown className="w-6 h-6 text-red-500 group-hover:scale-110 transition" />
                  <span className="text-xs font-bold text-red-700 mt-2">Not Present</span>
                </button>
              </div>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary-600" /> Resolution Timeline
            </h3>
            
            <div className="space-y-8 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
              {[
                { label: 'Issue Reported', status: 'Reported', icon: MapPin },
                { label: 'Community Verified', status: 'Verified', icon: ShieldCheck },
                { label: 'Work In Progress', status: 'In Progress', icon: Clock },
                { label: 'Issue Resolved', status: 'Resolved', icon: CheckCircle2 },
              ].map((step, idx) => {
                const isCompleted = issue?.status === step.status || 
                  (step.status === 'Reported') || 
                  (step.status === 'Verified' && (issue?.status === 'In Progress' || issue?.status === 'Resolved')) ||
                  (step.status === 'In Progress' && issue?.status === 'Resolved');

                return (
                  <div key={idx} className="flex items-center gap-4 relative z-10">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isCompleted ? 'bg-primary-600 text-white' : 'bg-white border-2 border-gray-200 text-gray-300'}`}>
                      <step.icon className="w-3 h-3" />
                    </div>
                    <span className={`text-sm font-bold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reporter Info */}
          <div className="bg-gray-900 p-6 rounded-3xl text-white">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Reported By</p>
                <p className="font-bold text-sm truncate">{issue?.creatorEmail || 'Anonymous Hero'}</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default IssueDetails;