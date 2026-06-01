import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, ChevronRight, Brain, Zap, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function History() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const loadHistory = () => {
      try {
        const stored = JSON.parse(localStorage.getItem('hack2hire_history') || '[]');
        setHistory(stored);
      } catch (e) {
        console.error("Failed to load history", e);
      }
    };
    loadHistory();
  }, []);

  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear your interview history? This cannot be undone.")) {
      localStorage.removeItem('hack2hire_history');
      setHistory([]);
      toast.success("History cleared");
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors mb-4">
              <ArrowLeft size={16} />
              Back to Home
            </Link>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Interview History</h1>
            <p className="text-gray-400 mt-2 text-sm">Review your past mock interviews and track your progress.</p>
          </div>
          
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-colors"
            >
              <Trash2 size={16} />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="bg-gray-900/50 border border-gray-800 rounded-3xl p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
              <Clock className="text-blue-400 w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold mb-2">No past interviews yet</h3>
            <p className="text-gray-500 max-w-md mx-auto mb-8">
              You haven't taken any mock interviews on this device. Start a new session to see your results here.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-medium transition-colors"
            >
              Start New Interview
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item, i) => (
              <motion.div
                key={item.session_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/results/${item.session_id}`}
                  className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-2xl p-5 md:p-6 transition-all group hover:bg-gray-800/50"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        item.score >= 80 ? 'bg-emerald-500/10 text-emerald-400' :
                        item.score >= 60 ? 'bg-amber-500/10 text-amber-400' :
                        'bg-red-500/10 text-red-400'
                      }`}>
                        <Brain size={24} />
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-bold text-gray-100 group-hover:text-blue-400 transition-colors">
                          {item.role}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            {new Date(item.date).toLocaleDateString(undefined, { 
                              year: 'numeric', month: 'short', day: 'numeric',
                              hour: '2-digit', minute: '2-digit'
                            })}
                          </span>
                          
                          {item.status === 'TERMINATED_EARLY' && (
                            <span className="text-red-400 font-medium px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
                              Terminated Early
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:justify-end gap-6 md:w-auto mt-2 md:mt-0">
                      <div className="flex flex-col items-start md:items-end">
                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-0.5">Score</span>
                        <div className="flex items-baseline gap-1">
                          <span className={`text-2xl font-bold ${
                            item.score >= 80 ? 'text-emerald-400' :
                            item.score >= 60 ? 'text-amber-400' :
                            'text-red-400'
                          }`}>
                            {item.score}
                          </span>
                          <span className="text-xs text-gray-600">/100</span>
                        </div>
                      </div>
                      
                      <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <ChevronRight size={20} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
