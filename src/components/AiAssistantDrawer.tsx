import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Lock
} from 'lucide-react';
import { ICDSignal } from '../types/icd';

interface AiAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  signals: ICDSignal[];
}

export const AiAssistantDrawer: React.FC<AiAssistantDrawerProps> = ({
  isOpen,
  onClose,
  signals
}) => {
  const [userPrompt, setUserPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    {
      role: 'assistant',
      content: `안녕하세요! 한화에어로스페이스 Defense-Data Nexus (DDN) AX 전담 AI 엔지니어입니다.
폐쇄망 자율 학습 및 MIL-STD 규격 검증 엔진에 기반하여 ICD 엑셀 파싱, C++ 코드 최적화, 무기체계 핀맵 검증 질의에 답변해 드립니다.`
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  // Quick Preset Queries
  const quickPrompts = [
    'MIL-STD-1275E 28V DC 버스 전력 서지 검증 수치',
    'VxWorks RTOS C++ #pragma pack(push, 1) 메모리 정렬 가이드',
    'DAL-A 사격 안전 등급 신호 3중화 채널 점검 항목',
    'CBM+ 상태기반 정비 센서 데이터 연계 방안'
  ];

  // Send query to /api/gemini-analyze
  const handleSendMessage = async (promptText?: string) => {
    const textToSend = promptText || userPrompt;
    if (!textToSend.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, content: textToSend }];
    setMessages(newMessages);
    if (!promptText) setUserPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queryType: 'ICD Technical Analysis',
          contextData: {
            totalSignals: signals.length,
            sampleSignals: signals.slice(0, 3)
          },
          userPrompt: textToSend
        })
      });

      const data = await response.json();
      if (data.success && data.analysis) {
        setMessages([
          ...newMessages,
          { role: 'assistant', content: data.analysis }
        ]);
      } else {
        setMessages([
          ...newMessages,
          { role: 'assistant', content: '분석 응답을 불러오지 못했습니다. 로컬 검증 결과를 참고하십시오.' }
        ]);
      }
    } catch (err: any) {
      setMessages([
        ...newMessages,
        { role: 'assistant', content: '서버 통신 중 오류가 발생했습니다. 폐쇄망 오프라인 검증 엔진 결과로 대체합니다.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs animate-fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FFFFFF] border-l border-[#E2E2DC] shadow-2xl flex flex-col">
          
          {/* Drawer Header */}
          <div className="p-4 bg-[#EBEBE5] border-b border-[#E2E2DC] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-lg bg-[#5A5A40] text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1A1A1A] font-mono flex items-center space-x-1.5">
                  <span>DDN AX AI Assistant</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#FFFFFF] text-[#5A5A40] border border-[#D8D8CF]">Gemini 3.6</span>
                </h3>
                <p className="text-[10px] text-[#5A5A40] font-medium">한화에어로스페이스 무기체계 AX AI 분석</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F5F5F0] text-[#5A5A40] hover:text-[#1A1A1A] border border-[#D8D8CF] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Air-gapped status notice */}
          <div className="px-4 py-2 bg-[#F5F5F0] border-b border-[#E2E2DC] flex items-center justify-between text-[11px] text-[#5A5A40] font-medium">
            <span className="flex items-center space-x-1">
              <Lock className="w-3 h-3 text-[#5A5A40]" />
              <span>보안 등급: 사내 승인 AI 엔진 연동</span>
            </span>
            <span className="font-mono text-[#5A5A40]">SSOT Standard</span>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-[#FFFFFF]">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-2.5 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-[#EBEBE5] border border-[#D8D8CF] text-[#5A5A40] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#5A5A40] text-white rounded-tr-none'
                      : 'bg-[#F5F5F0] border border-[#E2E2DC] text-[#1A1A1A] rounded-tl-none whitespace-pre-wrap font-sans'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center space-x-2 text-[#5A5A40] text-xs py-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#5A5A40]" />
                <span>방산 기술데이터 지식베이스 검색 중...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts Bar */}
          <div className="p-3 bg-[#F5F5F0] border-t border-[#E2E2DC] space-y-2">
            <span className="text-[10px] text-[#5A5A40] font-semibold block">추천 실무 질의:</span>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(p)}
                  className="px-2 py-1 rounded bg-[#FFFFFF] hover:bg-[#EBEBE5] border border-[#D8D8CF] text-[10px] text-[#1A1A1A] font-medium text-left transition-colors cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Input Bar */}
          <div className="p-4 bg-[#EBEBE5] border-t border-[#E2E2DC]">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="ICD 검증, C++ 코드, 핀맵 관련 질의 입력..."
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 bg-[#FFFFFF] border border-[#D8D8CF] rounded-xl px-3.5 py-2 text-xs text-[#1A1A1A] placeholder-[#5A5A40]/60 focus:outline-none focus:border-[#5A5A40]"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !userPrompt.trim()}
                className="p-2 rounded-xl bg-[#5A5A40] hover:bg-[#484832] disabled:opacity-50 text-white transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
