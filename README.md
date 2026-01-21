
# 백산이엔지 안전·보건 의견청취 플랫폼 (WorkVoice AI)

백산이엔지 근로자의 안전, 보건 및 작업환경 개선을 위한 의견 수집 및 AI 분석 플랫폼입니다.

## 🚀 주요 기능
- **근로자 본인 확인**: 협력업체 및 인적사항 입력을 통한 입장
- **의견 제출 및 AI 분석**: 의견 제출 시 Gemini AI를 통한 실시간 위험도 분석 및 개선 제안
- **AI 상담원**: 현장 안전 관련 궁금증을 해결해주는 챗봇 기능
- **관리자 대시보드**: 월별 의견 취합, 통계 차트, 상세 내역 조회 및 리포트 출력(PDF)

## 🛠 기술 스택
- **Frontend**: React, TypeScript, Tailwind CSS
- **AI**: Google Gemini API (@google/genai)
- **Charts**: Recharts
- **Icons**: Lucide React

## ⚙️ 환경 변수 설정 (Environment Variables)
프로젝트 루트에 `.env` 파일을 생성하고 아래 내용을 입력해야 정상 작동합니다.

```env
API_KEY=your_google_gemini_api_key_here
ADMIN_PASSCODE=3737
```

## 📦 설치 및 실행
```bash
npm install
npm start
```

## ⚠️ 주의사항
- 본 프로젝트는 로컬 스토리지를 사용하여 데이터를 저장하므로 브라우저를 변경하거나 쿠키를 삭제하면 데이터가 유실될 수 있습니다.
- 실제 배포 시에는 백엔드 데이터베이스(Firebase, Supabase 등) 연결을 권장합니다.
