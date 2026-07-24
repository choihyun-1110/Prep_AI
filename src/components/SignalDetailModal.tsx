import React from 'react';
import { 
  X, 
  ShieldCheck, 
  Activity, 
  Cpu, 
  Layers, 
  Tag, 
  ExternalLink
} from 'lucide-react';
import { ICDSignal } from '../types/icd';

interface SignalDetailModalProps {
  signal: ICDSignal | null;
  onClose: () => void;
}

export const SignalDetailModal: React.FC<SignalDetailModalProps> = ({ signal, onClose }) => {
  if (!signal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 bg-[#EBEBE5] border-b border-[#E2E2DC] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-[#FFFFFF] border border-[#D8D8CF] text-[#5A5A40]">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold font-mono text-[#1A1A1A]">{signal.signalName}</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFFFFF] text-[#5A5A40] border border-[#D8D8CF] font-mono">
                  {signal.id}
                </span>
              </div>
              <p className="text-xs text-[#5A5A40] font-medium mt-0.5">{signal.koreanName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F5F5F0] text-[#5A5A40] hover:text-[#1A1A1A] border border-[#D8D8CF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-[#1A1A1A]">
          
          {/* Connector & Pin Visualizer Box */}
          <div className="p-4 rounded-xl bg-[#F5F5F0] border border-[#E2E2DC] space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E2DC] pb-2">
              <span className="font-bold text-[#1A1A1A] flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-[#5A5A40]" />
                <span>커넥터 핀맵 매핑 (Pinout Layout)</span>
              </span>
              <span className="font-mono text-[#5A5A40] font-bold bg-[#FFFFFF] px-2.5 py-0.5 rounded border border-[#D8D8CF]">
                Connector: {signal.connectorId} | Pin #{signal.pinNumber}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-[11px]">
              <div className="p-2 rounded bg-[#FFFFFF] border border-[#E2E2DC]">
                <span className="text-[#5A5A40] block">데이터 타입</span>
                <span className="text-[#1A1A1A] font-bold">{signal.dataType}</span>
              </div>
              <div className="p-2 rounded bg-[#FFFFFF] border border-[#E2E2DC]">
                <span className="text-[#5A5A40] block">통신 프로토콜</span>
                <span className="text-[#5A5A40] font-bold">{signal.busProtocol}</span>
              </div>
              <div className="p-2 rounded bg-[#FFFFFF] border border-[#E2E2DC]">
                <span className="text-[#5A5A40] block">전송 주기</span>
                <span className="text-[#1A1A1A] font-bold">{signal.frequencyMs}ms</span>
              </div>
              <div className="p-2 rounded bg-[#FFFFFF] border border-[#E2E2DC]">
                <span className="text-[#5A5A40] block">관련 제어기</span>
                <span className="text-[#5A5A40] font-bold">{signal.systemUnit}</span>
              </div>
            </div>
          </div>

          {/* Range & Safety Limits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-4 rounded-xl bg-[#F5F5F0] border border-[#E2E2DC] space-y-2">
              <h4 className="font-bold text-[#1A1A1A] flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-[#5A5A40]" />
                <span>전기적 허용 스펙 (Electrical Spec)</span>
              </h4>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between py-1 border-b border-[#E2E2DC]">
                  <span className="text-[#5A5A40]">최소 허용치 (Min):</span>
                  <span className="text-[#1A1A1A] font-bold">{signal.minVal} {signal.unit}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#E2E2DC]">
                  <span className="text-[#5A5A40]">최대 허용치 (Max):</span>
                  <span className="text-[#1A1A1A] font-bold">{signal.maxVal} {signal.unit}</span>
                </div>
                {signal.nominalVal !== undefined && (
                  <div className="flex justify-between py-1">
                    <span className="text-[#5A5A40]">기준 동작치 (Nominal):</span>
                    <span className="text-[#5A5A40] font-semibold">{signal.nominalVal} {signal.unit}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F5F0] border border-[#E2E2DC] space-y-2">
              <h4 className="font-bold text-[#1A1A1A] flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-rose-800" />
                <span>안전 등급 & 정비 추적성</span>
              </h4>
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between items-center">
                  <span className="text-[#5A5A40]">안전 등급 (DAL):</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    signal.safetyLevel.includes('A') 
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    {signal.safetyLevel}
                  </span>
                </div>
                <div className="flex justify-between items-center font-mono">
                  <span className="text-[#5A5A40]">도면 번호:</span>
                  <span className="text-[#1A1A1A] font-semibold">{signal.drawingNumber}</span>
                </div>
                <div className="flex justify-between items-center font-mono">
                  <span className="text-[#5A5A40]">정비 절차서:</span>
                  <span className="text-[#5A5A40] underline cursor-pointer flex items-center space-x-1 font-semibold">
                    <span>{signal.maintenanceDocId}</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Remarks & Extracted Keywords */}
          <div className="p-4 rounded-xl bg-[#F5F5F0] border border-[#E2E2DC] space-y-2">
            <h4 className="font-bold text-[#1A1A1A] flex items-center space-x-1.5">
              <Tag className="w-4 h-4 text-[#5A5A40]" />
              <span>정밀 파싱 비고 및 정제 키워드</span>
            </h4>
            
            <p className="p-3 rounded-lg bg-[#FFFFFF] border border-[#E2E2DC] text-[#1A1A1A] leading-relaxed">
              {signal.remarks}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {signal.extractedKeywords?.map(kw => (
                <span key={kw} className="px-2 py-0.5 rounded bg-[#EBEBE5] text-[#5A5A40] border border-[#D8D8CF] text-[10px] font-mono font-semibold">
                  #{kw}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#EBEBE5] border-t border-[#E2E2DC] flex items-center justify-between">
          <span className="text-[11px] text-[#5A5A40] font-mono font-medium">GitLab Commit Traced | DDN Auto Engine</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-[#5A5A40] hover:bg-[#484832] text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            닫기
          </button>
        </div>

      </div>
    </div>
  );
};
