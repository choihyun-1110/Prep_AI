import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  Download, 
  Settings, 
  FileCode, 
  Shield, 
  Terminal
} from 'lucide-react';
import { ICDSignal, CppExportConfig } from '../types/icd';
import { generateCppHeader, generateCppSource } from '../utils/cppGenerator';

interface CppGeneratorViewProps {
  signals: ICDSignal[];
}

export const CppGeneratorView: React.FC<CppGeneratorViewProps> = ({ signals }) => {
  const [activeCodeTab, setActiveCodeTab] = useState<'header' | 'source' | 'guide'>('header');
  const [copiedCode, setCopiedCode] = useState(false);

  // C++ Export Configuration State
  const [config, setConfig] = useState<CppExportConfig>({
    namespaceName: 'Hanwha::Defense::ICD',
    structName: 'K9A1_FireControl_ICD',
    packAlignment: 1,
    generateEnum: true,
    generateSerializer: true,
    includeHeaderGuard: true,
    authorName: '한화에어로스페이스 신입사원 DDN Pipeline',
    versionTag: 'v2.1.0'
  });

  // Generate C++ code
  const headerCode = generateCppHeader(signals, config);
  const sourceCode = generateCppSource(signals, config);

  const currentCode = activeCodeTab === 'header' ? headerCode : sourceCode;

  // Copy code handler
  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Download C++ File
  const handleDownloadFile = (type: 'header' | 'source') => {
    const content = type === 'header' ? headerCode : sourceCode;
    const filename = `${config.structName}.${type === 'header' ? 'h' : 'cpp'}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Code2 className="w-5 h-5 text-[#5A5A40]" />
              <h2 className="text-lg font-bold text-[#1A1A1A] font-mono">F3. C++ Code Generator (Jinja2 자동 코드 생성 엔진)</h2>
            </div>
            <p className="text-xs text-[#5A5A40] mt-1">
              검증 완료된 ICD 데이터로부터 VxWorks / Linux RTOS 임베디드 모듈에 직접 삽입 가능한 C++ 구조체, 상수를 자동 빌드합니다.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleDownloadFile('header')}
              className="px-3 py-1.5 rounded-lg bg-[#5A5A40] hover:bg-[#484832] text-white text-xs font-semibold flex items-center space-x-1.5 shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>*.h 헤더 다운로드</span>
            </button>
            <button
              onClick={() => handleDownloadFile('source')}
              className="px-3 py-1.5 rounded-lg bg-[#EBEBE5] hover:bg-[#D8D8CF] text-[#1A1A1A] text-xs font-semibold flex items-center space-x-1.5 border border-[#D8D8CF] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>*.cpp 소스 다운로드</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Option Panel (1 Column) */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 border-b border-[#E2E2DC] pb-3">
            <Settings className="w-4 h-4 text-[#5A5A40]" />
            <h3 className="text-sm font-bold text-[#1A1A1A]">C++ 템플릿 환경 설정</h3>
          </div>

          {/* Namespace Name */}
          <div>
            <label className="text-xs font-semibold text-[#5A5A40] block mb-1">네임스페이스 (Namespace)</label>
            <input
              type="text"
              value={config.namespaceName}
              onChange={(e) => setConfig({ ...config, namespaceName: e.target.value })}
              className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] font-mono focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          {/* Struct Name */}
          <div>
            <label className="text-xs font-semibold text-[#5A5A40] block mb-1">구조체 명칭 (Struct Name)</label>
            <input
              type="text"
              value={config.structName}
              onChange={(e) => setConfig({ ...config, structName: e.target.value })}
              className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] font-mono focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          {/* Pack Alignment */}
          <div>
            <label className="text-xs font-semibold text-[#5A5A40] block mb-1">바이트 얼라인먼트 (#pragma pack)</label>
            <select
              value={config.packAlignment}
              onChange={(e) => setConfig({ ...config, packAlignment: parseInt(e.target.value, 10) })}
              className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-3 py-1.5 text-xs text-[#1A1A1A] font-mono focus:outline-none cursor-pointer"
            >
              <option value={1}>1 Byte (Standard Embedded Network Pack)</option>
              <option value={2}>2 Bytes</option>
              <option value={4}>4 Bytes (32-bit System Native)</option>
            </select>
          </div>

          {/* Author Name & Version */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-[#5A5A40] block mb-1">작성자</label>
              <input
                type="text"
                value={config.authorName}
                onChange={(e) => setConfig({ ...config, authorName: e.target.value })}
                className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5A5A40] block mb-1">형상 태그</label>
              <input
                type="text"
                value={config.versionTag}
                onChange={(e) => setConfig({ ...config, versionTag: e.target.value })}
                className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Checkbox Options */}
          <div className="space-y-2.5 pt-2 border-t border-[#E2E2DC] text-xs">
            <label className="flex items-center space-x-2 text-[#1A1A1A] cursor-pointer">
              <input
                type="checkbox"
                checked={config.generateEnum}
                onChange={(e) => setConfig({ ...config, generateEnum: e.target.checked })}
                className="rounded bg-[#FFFFFF] border-[#D8D8CF] text-[#5A5A40] focus:ring-0"
              />
              <span className="font-medium">Signal ID 식별자 Enum 코드 생성</span>
            </label>

            <label className="flex items-center space-x-2 text-[#1A1A1A] cursor-pointer">
              <input
                type="checkbox"
                checked={config.generateSerializer}
                onChange={(e) => setConfig({ ...config, generateSerializer: e.target.checked })}
                className="rounded bg-[#FFFFFF] border-[#D8D8CF] text-[#5A5A40] focus:ring-0"
              />
              <span className="font-medium">패킷 직렬화(pack/unpack) 도우미 함수 포함</span>
            </label>

            <label className="flex items-center space-x-2 text-[#1A1A1A] cursor-pointer">
              <input
                type="checkbox"
                checked={config.includeHeaderGuard}
                onChange={(e) => setConfig({ ...config, includeHeaderGuard: e.target.checked })}
                className="rounded bg-[#FFFFFF] border-[#D8D8CF] text-[#5A5A40] focus:ring-0"
              />
              <span className="font-medium">#ifndef 매크로 가드 가공</span>
            </label>
          </div>

          <div className="p-3 rounded-lg bg-[#EBEBE5] border border-[#D8D8CF] text-xs text-[#1A1A1A]">
            <p className="font-bold flex items-center space-x-1 mb-1 text-[#5A5A40]">
              <Shield className="w-3.5 h-3.5 text-[#5A5A40]" />
              <span>Human Error 수기 오타 0%</span>
            </p>
            <p className="text-[11px] text-[#5A5A40]">
              수기 타이핑 시 발생하는 변수명 타입 불일치 및 패딩 오차를 완전히 방지합니다.
            </p>
          </div>

        </div>

        {/* Right Code Editor Display (2 Columns) */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl shadow-xs flex flex-col overflow-hidden">
          
          {/* Code Header Bar */}
          <div className="p-3 bg-[#EBEBE5] border-b border-[#E2E2DC] flex items-center justify-between">
            
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveCodeTab('header')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-1.5 transition-colors ${
                  activeCodeTab === 'header'
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{config.structName}.h</span>
              </button>

              <button
                onClick={() => setActiveCodeTab('source')}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center space-x-1.5 transition-colors ${
                  activeCodeTab === 'source'
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>{config.structName}.cpp</span>
              </button>

              <button
                onClick={() => setActiveCodeTab('guide')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                  activeCodeTab === 'guide'
                    ? 'bg-[#5A5A40] text-white shadow-xs'
                    : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>통합 가이드</span>
              </button>
            </div>

            {activeCodeTab !== 'guide' && (
              <button
                onClick={handleCopyCode}
                className="px-2.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#D8D8CF] hover:bg-[#F5F5F0] text-[#1A1A1A] text-xs font-semibold flex items-center space-x-1 transition-colors"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#5A5A40]" />}
                <span>{copiedCode ? '복사됨' : '전체 복사'}</span>
              </button>
            )}

          </div>

          {/* Code Content View */}
          {activeCodeTab !== 'guide' ? (
            <div className="p-4 bg-[#1A1A17] text-xs font-mono text-[#E5E5DC] overflow-x-auto max-h-[550px] leading-relaxed">
              <pre>{currentCode}</pre>
            </div>
          ) : (
            <div className="p-6 bg-[#FFFFFF] text-xs text-[#1A1A1A] space-y-4 max-h-[550px] overflow-y-auto">
              <div className="p-4 rounded-xl bg-[#F5F5F0] border border-[#E2E2DC] space-y-2">
                <h4 className="text-sm font-bold text-[#1A1A1A] flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-[#5A5A40]" />
                  <span>사내 GitLab 빌드 및 C++ 프로젝트 통합 절차</span>
                </h4>
                <p className="text-[#5A5A40]">
                  생성된 헤더 파일(*.h)과 소스 파일(*.cpp)을 사내 무기체계 C++ 프로젝트의 인터페이스 모듈에 추가하는 방법입니다.
                </p>
              </div>

              <div className="space-y-3 font-mono">
                <div className="p-3 rounded-lg bg-[#1A1A17] text-[#E5E5DC] border border-[#333330]">
                  <span className="text-[#D8D8AF] font-bold block mb-1">1. CMakeLists.txt 연동</span>
                  <pre className="text-emerald-400 text-[11px]">{`add_library(HanwhaICD INTERFACE)
target_include_directories(HanwhaICD INTERFACE \${CMAKE_CURRENT_SOURCE_DIR}/include)
target_sources(HanwhaICD PRIVATE src/${config.structName}.cpp)`}</pre>
                </div>

                <div className="p-3 rounded-lg bg-[#1A1A17] text-[#E5E5DC] border border-[#333330]">
                  <span className="text-[#D8D8AF] font-bold block mb-1">2. C++ 소스코드 활용 예시</span>
                  <pre className="text-emerald-400 text-[11px]">{`#include "${config.structName}.h"

using namespace ${config.namespaceName};

void processTurretSignal() {
    ${config.structName} payload;
    payload.turret_elevation_angle = 15.5f; // 포탑 고각 설정
    
    uint8_t buffer[256];
    if (packPayload(payload, buffer, sizeof(buffer))) {
        // MIL-STD-1553B 버스 전송 로직 수행
    }
}`}</pre>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
