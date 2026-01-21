
import React, { useState, useMemo, useEffect } from 'react';
import { Feedback, Category } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  feedbacks: Feedback[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ feedbacks }) => {
  // 1. 가용 년도 및 월 계산
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    feedbacks.forEach(f => years.add(new Date(f.createdAt).getFullYear().toString()));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [feedbacks]);

  const [selectedYear, setSelectedYear] = useState<string>(
    availableYears[0] || new Date().getFullYear().toString()
  );

  const availableMonths = useMemo(() => {
    const months = new Set<number>();
    feedbacks.forEach(f => {
      const date = new Date(f.createdAt);
      if (date.getFullYear().toString() === selectedYear) {
        months.add(date.getMonth() + 1);
      }
    });
    return Array.from(months).sort((a, b) => b - a);
  }, [feedbacks, selectedYear]);

  const [selectedMonth, setSelectedMonth] = useState<string>(
    availableMonths[0]?.toString() || (new Date().getMonth() + 1).toString()
  );

  // 년도가 바뀌면 월 목록의 첫 번째 값으로 초기화
  useEffect(() => {
    if (availableMonths.length > 0 && !availableMonths.includes(parseInt(selectedMonth))) {
      setSelectedMonth(availableMonths[0].toString());
    }
  }, [selectedYear, availableMonths]);

  // 2. 필터링된 데이터
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(f => {
      const date = new Date(f.createdAt);
      return date.getFullYear().toString() === selectedYear && 
             (date.getMonth() + 1).toString() === selectedMonth;
    });
  }, [feedbacks, selectedYear, selectedMonth]);

  // 3. 필터링된 데이터 기반 통계 계산
  const categoryCounts = useMemo(() => {
    return Object.values(Category).map(cat => ({
      name: cat,
      count: filteredFeedbacks.filter(f => f.category === cat).length
    }));
  }, [filteredFeedbacks]);

  const categorySummary = useMemo(() => {
    return Object.values(Category).reduce((acc, cat) => {
      acc[cat] = filteredFeedbacks.filter(f => f.category === cat).length;
      return acc;
    }, {} as Record<string, number>);
  }, [filteredFeedbacks]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      {/* 상단 필터 및 헤더 */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight italic">Work Performance</h2>
            <p className="text-slate-500 mt-1 font-medium italic">월별 실시 내용 및 통계 분석</p>
          </div>
          
          <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl no-print">
            <select 
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-white border-none rounded-xl px-4 py-2.5 text-sm font-black text-slate-700 outline-none shadow-sm cursor-pointer"
            >
              {availableYears.length === 0 ? (
                <option value={new Date().getFullYear()}>{new Date().getFullYear()}년</option>
              ) : (
                availableYears.map(year => <option key={year} value={year}>{year}년</option>)
              )}
            </select>
            <select 
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white border-none rounded-xl px-4 py-2.5 text-sm font-black text-slate-700 outline-none shadow-sm cursor-pointer"
            >
              {[...Array(12)].map((_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}월</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-6 pt-4 border-t border-slate-50">
          <div className="flex-1 w-full grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.values(Category).map((cat) => (
              <div key={cat} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                <span className="text-[10px] font-black text-slate-400 mb-1 uppercase tracking-tighter">{cat}</span>
                <span className={`text-xl font-black ${categorySummary[cat] > 0 ? 'text-indigo-600' : 'text-slate-300'}`}>
                  {categorySummary[cat]}
                </span>
              </div>
            ))}
          </div>
          <div className="bg-indigo-600 px-8 py-5 rounded-3xl text-white shadow-xl shadow-indigo-100 flex flex-col items-center justify-center min-w-[140px]">
            <span className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">월간 총계</span>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black">{filteredFeedbacks.length}</span>
              <span className="text-sm font-bold opacity-80 uppercase">Cases</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 통계 차트 */}
        <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h3 className="text-lg font-black mb-8 text-slate-800 flex items-center gap-2 italic">
            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
            Statistics
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryCounts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  fontSize={11} 
                  fontWeight={800}
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#94a3b8' }}
                />
                <YAxis 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#cbd5e1' }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 선택된 월의 의견 상세 내역 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 italic">
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
              {selectedYear}년 {selectedMonth}월 상세 내역
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-full">
              {filteredFeedbacks.length} items found
            </span>
          </div>

          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredFeedbacks.length === 0 ? (
              <div className="bg-white p-20 rounded-[2.5rem] text-center border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-200">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                </div>
                <p className="text-slate-400 font-bold text-sm">해당 월의 데이터가 없습니다.</p>
              </div>
            ) : (
              filteredFeedbacks.map((item) => (
                <div key={item.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-all group">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-indigo-600 text-white text-[10px] font-black rounded-lg uppercase tracking-widest">{item.category}</span>
                      <span className="text-[10px] font-black text-slate-400 tabular-nums">
                        {new Date(item.createdAt).toLocaleString('ko-KR', { 
                          month: 'long', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full"></span>
                      <span className="text-[11px] font-black text-slate-800 italic">{item.authorName} <span className="text-slate-400 not-italic ml-1">({item.authorCompany})</span></span>
                    </div>
                  </div>
                  
                  <p className="text-[13px] font-bold text-slate-700 leading-relaxed mb-5 px-1">{item.content}</p>
                  
                  {item.analysis && (
                    <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 flex gap-3 items-start">
                      <div className="bg-emerald-500 text-white p-1 rounded-lg shrink-0 shadow-sm">
                         <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Expert Opinion</p>
                        <p className="text-[11px] font-bold text-emerald-800 leading-snug">{item.analysis.suggestion}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8 no-print">
         <button 
           onClick={() => window.print()}
           className="px-10 py-4 bg-slate-900 text-white rounded-2xl text-xs font-black hover:bg-slate-800 transition-all flex items-center gap-3 shadow-xl"
         >
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
           {selectedYear}년 {selectedMonth}월 리포트 출력 및 저장
         </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};
