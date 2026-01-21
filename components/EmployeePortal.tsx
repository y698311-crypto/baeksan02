
import React, { useState } from 'react';
import { Feedback, Category, Sentiment, UserProfile } from '../types';
import { analyzeFeedback, getAIResponse } from '../services/geminiService';

interface EmployeePortalProps {
  onFeedbackSubmit: (feedback: Feedback) => void;
  userProfile: UserProfile;
  onBack: () => void;
}

const CATEGORY_ICONS: Record<Category, string> = {
  [Category.SAFETY]: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
  [Category.HEALTH]: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  [Category.WORK_ENV]: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  [Category.NONE]: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  [Category.OTHERS]: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
};

export const EmployeePortal: React.FC<EmployeePortalProps> = ({ onFeedbackSubmit, userProfile, onBack }) => {
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Chat state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string}[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // 버튼 활성화 조건:
  // 1. 카테고리가 '없음'인 경우: 내용 없어도 활성화
  // 2. 다른 카테고리인 경우: 내용이 있어야 활성화
  const isSubmitDisabled = !selectedCategory || (selectedCategory !== Category.NONE && !content.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitDisabled) return;

    setIsSubmitting(true);
    
    // '없음' 선택 시 텍스트가 비어있으면 기본값 전달
    const finalContent = selectedCategory === Category.NONE && !content.trim() ? "특이사항 없음" : content;

    // AI 분석 수행 (내용이 "특이사항 없음"인 경우 분석 건너뛰거나 간단히 처리)
    let analysis = null;
    if (finalContent !== "특이사항 없음") {
      analysis = await analyzeFeedback(finalContent);
    } else {
      analysis = {
        sentiment: Sentiment.POSITIVE,
        category: Category.NONE,
        summary: "현장에 특이사항이 없습니다.",
        suggestion: "안전 수칙을 준수하며 평소대로 작업을 진행해 주세요."
      };
    }
    
    const newFeedback: Feedback = {
      id: Date.now().toString(),
      content: finalContent,
      isAnonymous: false,
      createdAt: new Date().toISOString(),
      category: selectedCategory,
      sentiment: analysis?.sentiment || Sentiment.NEUTRAL,
      authorName: userProfile.name,
      authorContact: userProfile.contact,
      authorCompany: userProfile.company,
      analysis: analysis ? {
        summary: analysis.summary,
        suggestion: analysis.suggestion
      } : undefined
    };

    onFeedbackSubmit(newFeedback);
    setIsSubmitting(false);
    setContent('');
    setSelectedCategory(null);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 8000);
  };

  const handleSendMessage = async () => {
    if (!chatMessage.trim()) return;
    
    const userMsg = { role: 'user' as const, content: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage('');
    setIsTyping(true);

    const response = await getAIResponse(chatHistory, chatMessage);
    setChatHistory(prev => [...prev, { role: 'assistant' as const, content: response || '죄송합니다. 메시지를 처리하는 중 오류가 발생했습니다.' }]);
    setIsTyping(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="max-w-3xl mx-auto">
        <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button 
            onClick={onBack}
            className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors bg-white border border-slate-200 rounded-xl shadow-sm active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            이전 단계로
          </button>
          
          <div className="flex items-center gap-4 px-5 py-2.5 bg-white border border-slate-100 rounded-xl shadow-sm">
            <div className="flex items-center gap-2 pr-3 border-r border-slate-100">
               <span className="text-[10px] font-bold text-slate-400 uppercase">업체</span>
               <span className="text-sm font-black text-indigo-600">{userProfile.company}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              <div className="text-sm font-bold text-slate-700">{userProfile.name} 님</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-indigo-700 p-6 text-white">
            <h2 className="text-xl font-bold mb-1">안전·보건 의견 제출</h2>
            <p className="text-indigo-100 text-sm">현장의 안전과 근로자의 보건을 위해 작은 의견도 소중히 듣겠습니다.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-700 ml-1">의견 항목 선택</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {Object.values(Category).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all ${
                      selectedCategory === cat 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-4 ring-indigo-50' 
                        : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <svg className={`w-5 h-5 mb-1.5 ${selectedCategory === cat ? 'text-indigo-600' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={CATEGORY_ICONS[cat]} />
                    </svg>
                    <span className="text-[11px] font-bold">{cat}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700 ml-1">의견 내용 작성</label>
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  selectedCategory === Category.NONE 
                  ? "특이사항이 없다면 그대로 제출 가능합니다. (선택 입력)"
                  : selectedCategory 
                  ? `[${selectedCategory}] 항목에 대해 자세히 작성해 주세요. (필수)` 
                  : "먼저 상단에서 항목을 선택해 주세요."
                }
                disabled={!selectedCategory}
                className="w-full h-44 px-4 py-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-none disabled:bg-slate-50 disabled:cursor-not-allowed text-slate-700"
                required={selectedCategory !== Category.NONE && !!selectedCategory}
              />
            </div>

            <div className="flex items-center justify-end">
              <button 
                type="submit"
                disabled={isSubmitting || isSubmitDisabled}
                className={`px-12 py-4 rounded-2xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${
                  isSubmitting || isSubmitDisabled ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'
                }`}
              >
                {isSubmitting ? '전송 중...' : '의견 제출하기'}
              </button>
            </div>
            
            {showSuccess && (
              <div className="p-8 bg-emerald-50 text-emerald-800 rounded-3xl border border-emerald-200 shadow-sm animate-in zoom-in duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-emerald-500 text-white p-1.5 rounded-full shadow-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <span className="font-bold text-xl text-emerald-900">제출이 성공적으로 완료되었습니다!</span>
                </div>
                <p className="text-sm leading-relaxed mb-6 font-medium text-emerald-700">
                   백산이엔지 안전보건 의견청취에 참여해 주셔서 진심으로 감사드립니다.<br/>
                   제출해 주신 소중한 의견은 안전하고 쾌적한 작업 환경을 만드는 데 큰 힘이 됩니다.
                </p>
                <div className="bg-white/80 p-5 rounded-2xl border border-emerald-200 flex items-start gap-4 shadow-sm">
                  <div className="text-2xl mt-1">🎁</div>
                  <div>
                    <h4 className="font-bold text-emerald-900 mb-1">우수 의견 포상 안내</h4>
                    <p className="text-sm font-medium text-emerald-700 leading-relaxed">
                      매월 접수된 의견 중 현장 개선 효과가 우수하거나 안전 사고 예방에 크게 기여한 의견을 선정하여 <strong>특별 포상</strong>을 실시하고 있습니다. 근로자 여러분의 적극적인 참여 부탁드립니다.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 z-40">
        {!chatOpen ? (
          <button 
            onClick={() => setChatOpen(true)}
            className="bg-indigo-700 text-white w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform ring-4 ring-white"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
        ) : (
          <div className="bg-white w-80 sm:w-96 h-[520px] rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4">
            <div className="bg-indigo-700 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <span className="font-bold text-sm">안전보건 AI 상담원</span>
              </div>
              <button onClick={() => setChatOpen(false)} className="hover:rotate-90 transition-transform">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {chatHistory.length === 0 && (
                <div className="text-center text-slate-400 py-10 px-4">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <svg className="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                  </div>
                  <p className="text-sm font-medium text-slate-500 leading-relaxed">
                    {userProfile.name} 님, 안녕하세요!<br/>
                    공식 의견을 내기 전 궁금한 점이나<br/>
                    상담하고 싶은 내용이 있다면 물어보세요.
                  </p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 px-4 py-2 rounded-2xl rounded-tl-none shadow-sm">
                    <span className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 bg-white">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="질문이나 상담 내용을 입력하세요..."
                  className="flex-1 px-4 py-2.5 bg-slate-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button 
                  onClick={handleSendMessage}
                  className="bg-indigo-600 text-white p-2.5 rounded-full hover:bg-indigo-700 shadow-md"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
