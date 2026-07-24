import { useState, useEffect } from 'react';
import api from '../../utils/api';

const CommentSection = ({ fileId, versionNumber, isApproved }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/${fileId}/${versionNumber}`);
      setComments(res.data || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [fileId, versionNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || isApproved) return;

    setSubmitting(true);
    try {
      const res = await api.post('/comments', {
        fileId,
        versionNumber,
        text: newComment.trim()
      });
      setComments(prev => [...prev, res.data]);
      setNewComment('');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c._id !== commentId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-xs font-bold text-slate-700 tracking-wide uppercase">
        Version {versionNumber} Discussion Thread ({comments.length})
      </h4>

      {isApproved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center gap-2 font-medium">
          <span>🔒</span>
          <span>This version has been approved. Feedback & comment threads are locked.</span>
        </div>
      )}

      {loading ? (
        <div className="text-xs text-slate-500 py-3">Loading comments...</div>
      ) : comments.length === 0 ? (
        <div className="text-xs text-slate-500 py-3 italic">
          No comments yet for Version {versionNumber}. Leave feedback below!
        </div>
      ) : (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {comments.map((comment) => (
            <div key={comment._id} className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-900">{comment.user?.name || 'User'}</span>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                    comment.user?.role === 'Freelancer'
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}>
                    {comment.user?.role || 'User'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-700 whitespace-pre-wrap">{comment.text}</p>
              </div>

              {!isApproved && (
                <button
                  onClick={() => handleDelete(comment._id)}
                  className="text-slate-400 hover:text-red-600 text-xs ml-2"
                  title="Delete comment"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {!isApproved && (
        <form onSubmit={handleSubmit} className="flex gap-2 pt-2">
          <input
            type="text"
            placeholder={`Add feedback for Version ${versionNumber}...`}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm disabled:opacity-50 transition-all"
          >
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
};

export default CommentSection;
