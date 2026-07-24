import React from 'react';
import { 
  ShieldCheck, 
  FileSpreadsheet, 
  CheckCircle2, 
  Code2, 
  BarChart3, 
  Lock, 
  Sparkles, 
  Download, 
  RotateCcw,
  Layers
} from 'lucide-react';
import { generateSampleExcelTemplate } from '../utils/excelParser';

interface NavbarProps {
  activeTab: 'parser' | 'validator' | 'cpp' | 'dashboard';
  setActiveTab: (tab: 'parser' | 'validator' | 'cpp' | 'dashboard') => void;
  selectedSystem: string;
  setSelectedSystem: (sys: string) => void;
  errorCount: number;
  warningCount: number;
  totalSignalsCount: number;
  onResetData: () => void;
  onOpenAiDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedSystem,
  setSelectedSystem,
  errorCount,
  warningCount,
  totalSignalsCount,
  onResetData,
  onOpenAiDrawer
}) => {
  return (
    <header className="bg-[#FFFFFF] border-b border-[#E2E2DC] text-[#1A1A1A] sticky top-0 z-40 shadow-xs">
      {/* Top Banner: Brand + Status + Actions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-6 h-6 text-[#F5F5F0]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-[#1A1A1A]">
                  Defense-Data Nexus
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#5A5A40] text-white font-mono font-semibold tracking-wide">
                  DDN v1.0 (AX)
                </span>
              </div>
              <p className="text-xs text-[#5A5A40] flex items-center gap-1.5 mt-0.5">
                <span className="serif-italic text-sm text-[#5A5A40]">Single Source of Truth System</span>
                <span className="opacity-40">•</span>
                <span>한화에어로스페이스 기술데이터 정제 &amp; 설계 플랫폼</span>
              </p>
            </div>
          </div>

          {/* Air-Gapped Status & System Selector */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            
            {/* Air-Gapped Closed Net Badge */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#EBEBE5] border border-[#D8D8CF] text-xs font-semibold text-[#5A5A40]">
              <Lock className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>폐쇄망 전용 (Standalone Air-Gapped)</span>
            </div>

            {/* System Selector Dropdown */}
            <div className="flex items-center space-x-1.5 bg-[#F5F5F0] border border-[#D8D8CF] rounded-md px-2.5 py-1">
              <Layers className="w-3.5 h-3.5 text-[#5A5A40]" />
              <select
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#1A1A1A] focus:outline-none cursor-pointer"
              >
                <option value="K9A1" className="bg-[#FFFFFF] text-[#1A1A1A]">K9A1 자주포 포탑/사격통제 ICD</option>
                <option value="REDBACK" className="bg-[#FFFFFF] text-[#1A1A1A]">Redback 장갑차 무인포탑/C4I ICD</option>
                <option value="FA50" className="bg-[#FFFFFF] text-[#1A1A1A]">FA-50 / KF-21 유도무기 ICD</option>
                <option value="CUSTOM" className="bg-[#FFFFFF] text-[#1A1A1A]">사용자 업로드 ICD</option>
              </select>
            </div>

            {/* Excel Template Download */}
            <button
              onClick={generateSampleExcelTemplate}
              title="표준 엑셀 서식 다운로드"
              className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-[#EBEBE5] hover:bg-[#E2E2DC] border border-[#D8D8CF] text-xs font-medium text-[#1A1A1A] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span className="hidden sm:inline">표준 서식</span>
            </button>

            {/* AI Assistant Button */}
            <button
              onClick={onOpenAiDrawer}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-[#5A5A40] hover:bg-[#484832] text-xs font-semibold text-white shadow-xs transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F5F5F0]" />
              <span>AX AI 분석</span>
            </button>

            {/* Reset */}
            <button
              onClick={onResetData}
              title="데이터 초기화"
              className="p-1.5 rounded-md bg-[#EBEBE5] hover:bg-[#E2E2DC] border border-[#D8D8CF] text-[#5A5A40] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto space-x-1 py-1.5 border-t border-[#E2E2DC] scrollbar-none">
          <button
            onClick={() => setActiveTab('parser')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'parser'
                ? 'bg-[#5A5A40] text-white shadow-xs'
                : 'text-[#5A5A40] hover:bg-[#EBEBE5]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>F1. Smart Excel Parser</span>
            <span className={`ml-1 px-1.5 py-0.2 rounded-full font-mono text-[10px] ${
              activeTab === 'parser' ? 'bg-[#484832] text-[#F5F5F0]' : 'bg-[#E2E2DC] text-[#1A1A1A]'
            }`}>
              {totalSignalsCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('validator')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'validator'
                ? 'bg-[#5A5A40] text-white shadow-xs'
                : 'text-[#5A5A40] hover:bg-[#EBEBE5]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>F2. Cross-Validator &amp; Baseline Diff</span>
            {errorCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-bold">
                {errorCount}
              </span>
            ) : (
              <span className={`px-1.5 py-0.2 rounded-full border text-[10px] ${
                activeTab === 'validator' 
                  ? 'bg-[#484832] text-[#F5F5F0] border-[#484832]' 
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
              }`}>
                Pass
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('cpp')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'cpp'
                ? 'bg-[#5A5A40] text-white shadow-xs'
                : 'text-[#5A5A40] hover:bg-[#EBEBE5]'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>F3. C++ Code Generator</span>
            <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] ${
              activeTab === 'cpp' ? 'bg-[#484832] text-[#F5F5F0]' : 'bg-[#E2E2DC] text-[#1A1A1A]'
            }`}>
              *.h / *.cpp
            </span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
              activeTab === 'dashboard'
                ? 'bg-[#5A5A40] text-white shadow-xs'
                : 'text-[#5A5A40] hover:bg-[#EBEBE5]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>F4. Interactive Dashboard &amp; Search</span>
            <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] ${
              activeTab === 'dashboard' ? 'bg-[#484832] text-[#F5F5F0]' : 'bg-[#E2E2DC] text-[#1A1A1A]'
            }`}>
              AX Metrics
            </span>
          </button>
        </div>

      </div>
    </header>
  );
};
