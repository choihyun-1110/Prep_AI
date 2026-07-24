import React, { useState } from 'react';
import { 
  BarChart3, 
  Search, 
  FileText, 
  BookOpen, 
  Activity, 
  ShieldCheck, 
  Cpu, 
  Clock, 
  ArrowUpRight
} from 'lucide-react';
import { ICDSignal } from '../types/icd';

interface DashboardViewProps {
  signals: ICDSignal[];
  onSelectSignal: (sig: ICDSignal) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ signals, onSelectSignal }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [systemFilter, setSystemFilter] = useState('ALL');
  const [protocolFilter, setProtocolFilter] = useState('ALL');
  const [safetyFilter, setSafetyFilter] = useState('ALL');

  // Unique Filter Options
  const uniqueSystems = Array.from(new Set(signals.map(s => s.systemUnit)));
  const uniqueProtocols = Array.from(new Set(signals.map(s => s.busProtocol)));

  // Filter Logic
  const filteredSignals = signals.filter(sig => {
    const matchesQuery = 
      sig.signalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.koreanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.drawingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.maintenanceDocId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.connectorId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSystem = systemFilter === 'ALL' || sig.systemUnit === systemFilter;
    const matchesProtocol = protocolFilter === 'ALL' || sig.busProtocol === protocolFilter;
    const matchesSafety = safetyFilter === 'ALL' || sig.safetyLevel.includes(safetyFilter);

    return matchesQuery && matchesSystem && matchesProtocol && matchesSafety;
  });

  // Protocol Stats
  const protocolCounts: { [key: string]: number } = {};
  signals.forEach(s => {
    protocolCounts[s.busProtocol] = (protocolCounts[s.busProtocol] || 0) + 1;
  });

  // Safety Level Stats
  const dalACount = signals.filter(s => s.safetyLevel.includes('DAL-A')).length;
  const dalBCount = signals.filter(s => s.safetyLevel.includes('DAL-B')).length;
  const dalCCount = signals.filter(s => s.safetyLevel.includes('DAL-C')).length;

  // CBM+ Total Faults
  const totalCbmFaults = signals.reduce((acc, curr) => acc + (curr.cbmFaultHistoryCount || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* AX Analytics Overview Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Signals */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">정문화 기술 데이터 (Signals)</p>
            <p className="text-2xl font-bold text-[#1A1A1A] font-mono mt-1">{signals.length}개 항목</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5 flex items-center space-x-1 font-medium">
              <span>Single Source of Truth (SSOT)</span>
            </p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-[#EBEBE5] border border-[#D8D8CF] flex items-center justify-center">
            <Cpu className="w-6 h-6 text-[#5A5A40]" />
          </div>
        </div>

        {/* Lead-time saved */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">ICD 반영 단축 리드타임</p>
            <p className="text-2xl font-bold text-[#1A1A1A] font-mono mt-1">90%+ 단축</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">평균 120시간/프로젝트 절감</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-[#EBEBE5] border border-[#D8D8CF] flex items-center justify-center">
            <Clock className="w-6 h-6 text-[#5A5A40]" />
          </div>
        </div>

        {/* Safety Critical (DAL-A) */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">Critical 안전 신호 (DAL-A)</p>
            <p className="text-2xl font-bold text-rose-800 font-mono mt-1">{dalACount}개</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">DAL-B: {dalBCount}개 | DAL-C: {dalCCount}개</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-rose-800" />
          </div>
        </div>

        {/* CBM+ Integration */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">CBM+ 센서 결함 이력</p>
            <p className="text-2xl font-bold text-amber-800 font-mono mt-1">{totalCbmFaults}건 누적</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">상태기반 정비 자동 연계</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
            <Activity className="w-6 h-6 text-amber-800" />
          </div>
        </div>

      </div>

      {/* Visual Distribution Graphs */}
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs">
        <h3 className="text-sm font-bold text-[#1A1A1A] mb-3 flex items-center space-x-2 border-b border-[#E2E2DC] pb-2">
          <BarChart3 className="w-4 h-4 text-[#5A5A40]" />
          <span>통신 프로토콜 (Bus Protocol) 점유율 분포</span>
        </h3>

        <div className="space-y-2.5">
          {Object.entries(protocolCounts).map(([proto, count]) => {
            const percentage = Math.round((count / signals.length) * 100);
            return (
              <div key={proto} className="space-y-1">
                <div className="flex justify-between text-xs font-mono text-[#1A1A1A] font-medium">
                  <span>{proto}</span>
                  <span className="text-[#5A5A40]">{count}개 ({percentage}%)</span>
                </div>
                <div className="w-full bg-[#F5F5F0] h-2.5 rounded-full overflow-hidden border border-[#D8D8CF]">
                  <div 
                    className="bg-[#5A5A40] h-full rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Multi-Filter Signal Search Bar */}
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs space-y-4">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#E2E2DC] pb-2">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-[#5A5A40]" />
            <h3 className="text-sm font-bold text-[#1A1A1A]">통합 기술데이터 검색 및 지식 베이스 (Signal Catalog)</h3>
          </div>
          <span className="text-xs text-[#5A5A40] font-mono">
            조회 가능: {filteredSignals.length} / {signals.length}개
          </span>
        </div>

        {/* Filter Bar Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Keyword Query */}
          <div className="relative">
            <input
              type="text"
              placeholder="신호명, 도면번호(HW-ICD), 정비절차서(SOP) 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[#1A1A1A] placeholder-[#5A5A40]/60 focus:outline-none focus:border-[#5A5A40]"
            />
            <Search className="w-3.5 h-3.5 text-[#5A5A40] absolute left-2.5 top-2.5" />
          </div>

          {/* System Unit Filter */}
          <select
            value={systemFilter}
            onChange={(e) => setSystemFilter(e.target.value)}
            className="bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none cursor-pointer"
          >
            <option value="ALL">전체 제어기/유닛</option>
            {uniqueSystems.map(sys => (
              <option key={sys} value={sys}>{sys}</option>
            ))}
          </select>

          {/* Protocol Filter */}
          <select
            value={protocolFilter}
            onChange={(e) => setProtocolFilter(e.target.value)}
            className="bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none cursor-pointer"
          >
            <option value="ALL">전체 통신 프로토콜</option>
            {uniqueProtocols.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {/* Safety Filter */}
          <select
            value={safetyFilter}
            onChange={(e) => setSafetyFilter(e.target.value)}
            className="bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none cursor-pointer"
          >
            <option value="ALL">전체 안전 등급</option>
            <option value="A">Critical (DAL-A)</option>
            <option value="B">Essential (DAL-B)</option>
            <option value="C">Non-Critical (DAL-C)</option>
          </select>

        </div>

        {/* Signal Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {filteredSignals.map(sig => (
            <div
              key={sig.id}
              onClick={() => onSelectSignal(sig)}
              className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E2E2DC] hover:border-[#5A5A40] cursor-pointer transition-all group hover:shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* Header: Signal Name & Safety Tag */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="text-xs font-bold font-mono text-[#1A1A1A] group-hover:text-[#5A5A40] transition-colors">
                      {sig.signalName}
                    </h4>
                    <p className="text-xs text-[#1A1A1A] font-medium mt-0.5">{sig.koreanName}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold border shrink-0 ${
                    sig.safetyLevel.includes('A')
                      ? 'bg-rose-50 text-rose-800 border-rose-200'
                      : sig.safetyLevel.includes('B')
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-[#EBEBE5] text-[#5A5A40] border-[#D8D8CF]'
                  }`}>
                    {sig.safetyLevel}
                  </span>
                </div>

                {/* Connector Pin Badge */}
                <div className="flex items-center space-x-2 font-mono text-[11px] mb-3">
                  <span className="px-2 py-0.5 rounded bg-[#EBEBE5] text-[#5A5A40] border border-[#D8D8CF] font-semibold">
                    {sig.connectorId} : Pin {sig.pinNumber}
                  </span>
                  <span className="text-[#1A1A1A]">{sig.dataType}</span>
                  <span className="text-[#D8D8CF]">|</span>
                  <span className="text-[#5A5A40]">{sig.busProtocol}</span>
                </div>

                {/* Technical Specs Range */}
                <div className="p-2.5 rounded-lg bg-[#F5F5F0] border border-[#E2E2DC] text-[11px] font-mono space-y-1 mb-3">
                  <div className="flex justify-between text-[#1A1A1A]">
                    <span className="text-[#5A5A40]">허용 범위:</span>
                    <span className="font-semibold">{sig.minVal} ~ {sig.maxVal} {sig.unit}</span>
                  </div>
                  <div className="flex justify-between text-[#1A1A1A]">
                    <span className="text-[#5A5A40]">전송 주기:</span>
                    <span className="font-semibold">{sig.frequencyMs}ms</span>
                  </div>
                  <div className="flex justify-between text-[#1A1A1A]">
                    <span className="text-[#5A5A40]">관련 유닛:</span>
                    <span className="text-[#5A5A40] font-bold">{sig.systemUnit}</span>
                  </div>
                </div>
              </div>

              {/* Footer: Drawing & SOP Numbers */}
              <div className="pt-2 border-t border-[#E2E2DC] flex items-center justify-between text-[10px] text-[#5A5A40] font-mono">
                <span className="flex items-center space-x-1">
                  <FileText className="w-3 h-3 text-[#5A5A40]" />
                  <span>{sig.drawingNumber}</span>
                </span>
                <span className="flex items-center space-x-1 text-[#5A5A40] group-hover:underline font-semibold">
                  <BookOpen className="w-3 h-3" />
                  <span>{sig.maintenanceDocId}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </span>
              </div>

            </div>
          ))}
        </div>

      </div>

    </div>
  );
};
