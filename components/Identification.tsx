
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface IdentificationProps {
  onComplete: (profile: UserProfile) => void;
}

const COMPANIES = ["금강", "메이크", "모노"];

export const Identification: React.FC<IdentificationProps> = ({ onComplete }) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [company, setCompany] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [showError, setShowError] = useState(false);

  const isInputValid = name.trim().length >= 2 && contact.trim().length >= 8 && company.length > 0;
  const isFormValid = isInputValid && agreed;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }
    if (isFormValid) {
      onComplete({ name, contact, company });
    }
  };

  return (
    <div className="max-w-md mx-auto animate-in fade-in slide-in-from-bottom-8 duration-700">
      {/* 로고 영역 */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black italic tracking-tighter inline-flex items-center">
          <span className="text-[#007DC6]">Baeksan</span>
          <span className="text-[#004A99] ml-1">ENG</span>
        </h1>
        <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-[0.2em] border-t border-slate-200 inline-block pt-1">Safety & Health Portal</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden mb-8">
        <div className="bg-indigo-700 px-8 py-12 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl mb-5 mx-auto flex items-center justify-center backdrop-blur-md ring-4 ring-white/10">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-2xl font-black mb-1">근로자 본인확인</h2>
          <p className="text-indigo-200 text-xs font-bold uppercase tracking-tight opacity-80">안전하고 정확한 의견 수렴을 위한 절차입니다</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 sm:p-10 space-y-8">
          <div className="space-y-3">
            <label className="text-xs font-black text-slate-400 ml-1 uppercase tracking-widest italic">01. 협력업체 선택</label>
            <div className="grid grid-cols-3 gap-2">
              {COMPANIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCompany(c)}
                  className={`h-12 rounded-xl text-sm font-black transition-all border-2 ${
                    company === c
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-inner'
                      : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-400 ml-1 uppercase tracking-widest italic">02. 이름</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="성함 입력"
                className="w-full h-14 px-6 rounded-2xl border border-slate-200 bg-slate-50 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-slate-700 shadow-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-black text-slate-400 ml-1 uppercase tracking-widest italic">03. 연락처</label>
              <input
                type="tel"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="010-0000-0000"
                className="w-full h-14 px-6 rounded-2xl border border-slate-200 bg-slate-50 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold tabular-nums text-slate-700 shadow-sm"
              />
            </div>
          </div>

          <div className={`p-5 rounded-2xl border transition-all ${showError ? 'border-red-500 bg-red-50 animate-shake' : 'border-slate-100 bg-slate-50'}`}>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-1 w-5 h-5 text-indigo-600 rounded-lg border-slate-300"
              />
              <div className="text-[11px] text-slate-500 leading-tight font-bold">
                <span className="text-slate-900 font-black">[필수] 개인정보 수집 및 활용 동의</span><br/>
                의견 처리를 위해 성함, 연락처를 수집하며 목적 달성 후 안전관리 기록 보존을 위해 활용됩니다.
              </div>
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={!isInputValid}
              className={`w-full h-16 font-black text-lg rounded-2xl shadow-xl transition-all transform active:scale-95 ${
                isInputValid 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              입장하기
            </button>
          </div>
        </form>
      </div>

      <div className="text-center px-4">
        <p className="text-[10px] font-bold text-slate-300 leading-relaxed italic">
          ※ 백산이엔지는 근로자의 안전과 보건을 최우선으로 가치를 둡니다.<br/>
          수집된 정보는 의견 청취 목적 이외에 절대 사용되지 않습니다.
        </p>
      </div>
    </div>
  );
};
