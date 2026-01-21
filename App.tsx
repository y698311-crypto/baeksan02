
import React, { useState, useEffect } from 'react';
import { EmployeePortal } from './components/EmployeePortal';
import { AdminDashboard } from './components/AdminDashboard';
import { Identification } from './components/Identification';
import { Feedback, UserProfile } from './types';

// 환경 변수에서 관리자 비밀번호를 가져오고, 없을 경우 기본값 '3737' 사용
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || "3737";

const App: React.FC = () => {
  const [view, setView] = useState<'employee' | 'admin'>('employee');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(false);
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

  // 해시 라우팅 제어 (URL 분리 효과)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setView('admin');
      } else {
        setView('employee');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const changeView = (newView: 'employee' | 'admin') => {
    window.location.hash = newView;
    setView(newView);
  };

  useEffect(() => {
    const savedFeedbacks = localStorage.getItem('workvoice_feedbacks');
    if (savedFeedbacks) {
      setFeedbacks(JSON.parse(savedFeedbacks));
    }
    const savedProfile = localStorage.getItem('workvoice_profile');
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
  }, []);

  const handleProfileComplete = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('workvoice_profile', JSON.stringify(profile));
  };

  const addFeedback = (feedback: Feedback) => {
    const newFeedbacks = [feedback, ...feedbacks];
    setFeedbacks(newFeedbacks);
    localStorage.setItem('workvoice_feedbacks', JSON.stringify(newFeedbacks));
  };

  const handleResetProfile = () => {
    setUserProfile(null);
    localStorage.removeItem('workvoice_profile');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      setIsAdminAuthenticated(true);
      setAuthError(false);
      setPasscode('');
    } else {
      setAuthError(true);
      setTimeout(() => setAuthError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-800">백산이엔지 <span className="text-indigo-600 font-normal">안전·보건</span></span>
          </div>
          
          <nav className="flex items-center bg-slate-100 p-1 rounded-full">
            <button 
              onClick={() => changeView('employee')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${view === 'employee' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              의견 제출
            </button>
            <button 
              onClick={() => changeView('admin')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${view === 'admin' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              대시보드
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {view === 'admin' ? (
          !isAdminAuthenticated ? (
            <div className="max-w-md mx-auto mt-20 animate-in fade-in zoom-in duration-300">
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-black text-slate-800 mb-2">관리자 인증</h2>
                <p className="text-slate-500 text-sm mb-8 font-medium">대시보드 접근을 위해 비밀번호를 입력하세요.</p>
                
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <input 
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="비밀번호 입력"
                    className={`w-full px-5 py-4 rounded-2xl bg-slate-50 border transition-all text-center text-xl tracking-[0.5em] font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${authError ? 'border-red-500 animate-shake bg-red-50' : 'border-slate-200'}`}
                    autoFocus
                  />
                  {authError && <p className="text-red-500 text-xs font-bold italic">비밀번호가 일치하지 않습니다.</p>}
                  <button 
                    type="submit"
                    className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                  >
                    인증하기
                  </button>
                </form>
                <button 
                  onClick={() => changeView('employee')}
                  className="mt-6 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  의견 제출 페이지로 돌아가기
                </button>
              </div>
            </div>
          ) : (
            <AdminDashboard feedbacks={feedbacks} />
          )
        ) : !userProfile ? (
          <Identification onComplete={handleProfileComplete} />
        ) : (
          <EmployeePortal 
            onFeedbackSubmit={addFeedback} 
            userProfile={userProfile} 
            onBack={handleResetProfile} 
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} 백산이엔지 안전보건관리팀. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default App;
