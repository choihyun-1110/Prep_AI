import React, { useState, useRef } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Download, 
  Tag, 
  Search, 
  Code, 
  CheckCircle, 
  Copy, 
  Check, 
  Table as TableIcon
} from 'lucide-react';
import { ICDSignal } from '../types/icd';
import { parseExcelICD, generateSampleExcelTemplate } from '../utils/excelParser';

interface ExcelParserViewProps {
  signals: ICDSignal[];
  setSignals: React.Dispatch<React.SetStateAction<ICDSignal[]>>;
  onPresetLoad: (presetKey: string) => void;
  onSelectSignal: (sig: ICDSignal) => void;
}

export const ExcelParserView: React.FC<ExcelParserViewProps> = ({
  signals,
  setSignals,
  onPresetLoad,
  onSelectSignal
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'json'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConnectorFilter, setSelectedConnectorFilter] = useState('ALL');
  const [selectedProtocolFilter, setSelectedProtocolFilter] = useState('ALL');
  const [copiedJson, setCopiedJson] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Extract unique connectors and protocols for filter
  const uniqueConnectors = Array.from(new Set(signals.map(s => s.connectorId)));
  const uniqueProtocols = Array.from(new Set(signals.map(s => s.busProtocol)));

  // Collect all extracted keywords across signals
  const allKeywordsMap = new Map<string, number>();
  signals.forEach(s => {
    s.extractedKeywords?.forEach(kw => {
      allKeywordsMap.set(kw, (allKeywordsMap.get(kw) || 0) + 1);
    });
  });

  // Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result as ArrayBuffer;
        const { signals: parsedSignals } = parseExcelICD(buffer);
        if (parsedSignals.length > 0) {
          setSignals(parsedSignals);
          setUploadStatusMsg(`성공: 엑셀 파일에서 ${parsedSignals.length}개의 신호 항목을 정규화 파싱했습니다.`);
        } else {
          setUploadStatusMsg('경고: 파싱 가능한 신호 항목을 찾지 못했습니다.');
        }
      } catch (err: any) {
        setUploadStatusMsg(`오류: 파일 파싱 실패 - ${err.message}`);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Filter signals
  const filteredSignals = signals.filter(sig => {
    const matchesSearch = 
      sig.signalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.koreanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sig.pinNumber.toString().includes(searchQuery) ||
      sig.drawingNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesConnector = selectedConnectorFilter === 'ALL' || sig.connectorId === selectedConnectorFilter;
    const matchesProtocol = selectedProtocolFilter === 'ALL' || sig.busProtocol === selectedProtocolFilter;

    return matchesSearch && matchesConnector && matchesProtocol;
  });

  // Copy JSON
  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(signals, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  // Download JSON file
  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(signals, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Normalized_ICD_Data_${new Date().toISOString().slice(0, 10)}.json`;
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
              <FileSpreadsheet className="w-5 h-5 text-[#5A5A40]" />
              <h2 className="text-lg font-bold text-[#1A1A1A] font-mono">F1. Smart Excel Parser (비정밀 기술데이터 정제 엔진)</h2>
            </div>
            <p className="text-xs text-[#5A5A40] mt-1">
              폐쇄망 내 엑셀(.xlsx) ICD 파일을 정밀 파싱하여 표준 JSON 데이터 구조로 변환하고 비고란의 비정형 키워드를 자동 추출합니다.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5A5A40]">샘플 데이타 셋:</span>
            <button
              onClick={() => onPresetLoad('K9A1')}
              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-[#EBEBE5] hover:bg-[#5A5A40] hover:text-white border border-[#D8D8CF] text-[#1A1A1A] transition-colors"
            >
              K9A1 자주포 ICD
            </button>
            <button
              onClick={() => onPresetLoad('REDBACK')}
              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-[#EBEBE5] hover:bg-[#5A5A40] hover:text-white border border-[#D8D8CF] text-[#1A1A1A] transition-colors"
            >
              Redback 장갑차 ICD
            </button>
            <button
              onClick={() => onPresetLoad('FA50')}
              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-[#EBEBE5] hover:bg-[#5A5A40] hover:text-white border border-[#D8D8CF] text-[#1A1A1A] transition-colors"
            >
              FA-50 유도무기 ICD
            </button>
          </div>
        </div>
      </div>

      {/* Upload Dropzone & Keyword Cloud Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Dropzone (1 Column) */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs flex flex-col justify-between relative">
          <div className="font-mono opacity-20 text-2xl font-bold text-[#5A5A40] absolute top-3 right-4">01</div>
          <div>
            <h3 className="text-sm font-bold text-[#1A1A1A] mb-3 flex items-center space-x-2 border-b border-[#E2E2DC] pb-2">
              <UploadCloud className="w-4 h-4 text-[#5A5A40]" />
              <span>엑셀 ICD 업로드 (.xlsx / .csv)</span>
            </h3>
            
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#D8D8CF] hover:border-[#5A5A40] bg-[#F5F5F0] rounded-xl p-6 text-center cursor-pointer transition-all hover:bg-[#EBEBE5] group"
            >
              <FileSpreadsheet className="w-10 h-10 mx-auto text-[#5A5A40] group-hover:scale-105 transition-transform" />
              <p className="text-xs font-semibold text-[#1A1A1A] mt-2">
                파일을 드래그하거나 <span className="text-[#5A5A40] underline">클릭하여 선택</span>하세요
              </p>
              <p className="text-[11px] text-[#5A5A40] mt-1">
                Detected Schema: Weapon_System_V3 (.xlsx, .csv)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {uploadStatusMsg && (
              <div className="mt-3 p-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{uploadStatusMsg}</span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E2DC] flex items-center justify-between">
            <span className="text-xs text-[#5A5A40]">표준 서식이 필요하신가요?</span>
            <button
              onClick={generateSampleExcelTemplate}
              className="text-xs text-[#5A5A40] hover:underline flex items-center space-x-1 font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>양식 다운로드</span>
            </button>
          </div>
        </div>

        {/* Extracted Keywords Tag Cloud (2 Columns) */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-5 shadow-xs relative">
          <div className="font-mono opacity-20 text-2xl font-bold text-[#5A5A40] absolute top-3 right-4">02</div>
          <div className="flex items-center justify-between mb-2 border-b border-[#E2E2DC] pb-2 pr-10">
            <h3 className="text-sm font-bold text-[#1A1A1A] flex items-center space-x-2">
              <Tag className="w-4 h-4 text-[#5A5A40]" />
              <span>비정형 비고란 핵심 키워드 자동 추출 (Keyword Taxonomy)</span>
            </h3>
            <span className="text-xs text-[#5A5A40] font-mono">
              추출된 키워드: {allKeywordsMap.size}개
            </span>
          </div>

          <p className="text-xs text-[#5A5A40] mb-3">
            ICD 엑셀의 비정형 '비고란' 텍스트에서 안전 규격, 전원 사양, 검교정 주기, CBM+ 연계 항목 등을 파이프라인이 자동 정제하여 태깅합니다.
          </p>

          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
            {Array.from(allKeywordsMap.entries()).map(([kw, count]) => (
              <div
                key={kw}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-[#EBEBE5] border border-[#D8D8CF] hover:border-[#5A5A40] text-xs text-[#1A1A1A] transition-colors cursor-default"
              >
                <span className="font-semibold text-[#5A5A40]">#{kw}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#FFFFFF] text-[10px] text-[#5A5A40] font-mono border border-[#D8D8CF]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Main Signal Display Table & Control Bar */}
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl shadow-xs overflow-hidden">
        
        {/* Table Toolbar */}
        <div className="p-4 bg-[#EBEBE5] border-b border-[#E2E2DC] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#5A5A40] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="신호명, 한글명, 핀 번호, 도면번호 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#1A1A1A] placeholder-[#5A5A40]/60 focus:outline-none focus:border-[#5A5A40]"
            />
          </div>

          {/* Filters & View Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Connector Filter */}
            <select
              value={selectedConnectorFilter}
              onChange={(e) => setSelectedConnectorFilter(e.target.value)}
              className="bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none cursor-pointer"
            >
              <option value="ALL">전체 커넥터</option>
              {uniqueConnectors.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Protocol Filter */}
            <select
              value={selectedProtocolFilter}
              onChange={(e) => setSelectedProtocolFilter(e.target.value)}
              className="bg-[#FFFFFF] border border-[#D8D8CF] rounded-lg px-2.5 py-1.5 text-xs text-[#1A1A1A] focus:outline-none cursor-pointer"
            >
              <option value="ALL">전체 프로토콜</option>
              {uniqueProtocols.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#F5F5F0] border border-[#D8D8CF] rounded-lg p-0.5">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded text-xs flex items-center space-x-1 ${
                  viewMode === 'table' ? 'bg-[#5A5A40] text-white font-semibold' : 'text-[#5A5A40] hover:text-[#1A1A1A]'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">테이블</span>
              </button>
              <button
                onClick={() => setViewMode('json')}
                className={`p-1.5 rounded text-xs flex items-center space-x-1 ${
                  viewMode === 'json' ? 'bg-[#5A5A40] text-white font-semibold' : 'text-[#5A5A40] hover:text-[#1A1A1A]'
                }`}
              >
                <Code className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">정규화 JSON</span>
              </button>
            </div>

            {/* Export JSON Actions */}
            {viewMode === 'json' && (
              <div className="flex items-center space-x-1.5">
                <button
                  onClick={handleCopyJson}
                  className="p-1.5 rounded-lg bg-[#FFFFFF] border border-[#D8D8CF] hover:bg-[#F5F5F0] text-[#1A1A1A] text-xs flex items-center space-x-1"
                >
                  {copiedJson ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#5A5A40]" />}
                  <span>{copiedJson ? '복사됨' : '복사'}</span>
                </button>
                <button
                  onClick={handleDownloadJson}
                  className="p-1.5 rounded-lg bg-[#5A5A40] hover:bg-[#484832] text-white text-xs flex items-center space-x-1 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.json 다운로드</span>
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Content Body */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#1A1A1A]">
              <thead className="bg-[#F5F5F0] text-[#5A5A40] uppercase text-[10px] tracking-wider font-mono border-b border-[#E2E2DC]">
                <tr>
                  <th className="py-3 px-4">신호 ID / 신호명</th>
                  <th className="py-3 px-4">한글 명칭</th>
                  <th className="py-3 px-4">커넥터 &amp; 핀</th>
                  <th className="py-3 px-4">타입 / 프로토콜</th>
                  <th className="py-3 px-4">범위 (Min ~ Max)</th>
                  <th className="py-3 px-4">주기</th>
                  <th className="py-3 px-4">안전 등급</th>
                  <th className="py-3 px-4">정제 태그 &amp; 비고</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E2DC]">
                {filteredSignals.map(sig => (
                  <tr
                    key={sig.id}
                    onClick={() => onSelectSignal(sig)}
                    className="hover:bg-[#F5F5F0] cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-[#1A1A1A]">
                      <div>{sig.signalName}</div>
                      <div className="text-[10px] text-[#5A5A40] font-normal">{sig.id}</div>
                    </td>
                    <td className="py-3 px-4 text-[#1A1A1A] font-medium">{sig.koreanName}</td>
                    <td className="py-3 px-4 font-mono">
                      <span className="px-2 py-0.5 rounded bg-[#EBEBE5] text-[#5A5A40] border border-[#D8D8CF] font-semibold">
                        {sig.connectorId} : Pin {sig.pinNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono text-[#1A1A1A] font-medium">{sig.dataType}</div>
                      <div className="text-[10px] text-[#5A5A40]">{sig.busProtocol}</div>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <span className="font-semibold text-[#5A5A40]">{sig.minVal}</span> ~ <span className="font-semibold text-[#5A5A40]">{sig.maxVal}</span> {sig.unit}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#1A1A1A]">{sig.frequencyMs}ms</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        sig.safetyLevel.includes('A') 
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : sig.safetyLevel.includes('B')
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-[#EBEBE5] text-[#5A5A40] border-[#D8D8CF]'
                      }`}>
                        {sig.safetyLevel}
                      </span>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex flex-wrap gap-1 mb-1">
                        {sig.extractedKeywords?.slice(0, 3).map(kw => (
                          <span key={kw} className="text-[9px] px-1.5 py-0.2 rounded bg-[#EBEBE5] text-[#5A5A40] border border-[#D8D8CF] font-semibold">
                            #{kw}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] text-[#5A5A40] line-clamp-1">{sig.remarks}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-4 bg-[#1A1A17] font-mono text-xs text-[#E5E5DC] overflow-x-auto max-h-[500px]">
            <pre>{JSON.stringify(filteredSignals, null, 2)}</pre>
          </div>
        )}

        <div className="p-3 bg-[#EBEBE5] border-t border-[#E2E2DC] text-xs text-[#5A5A40] flex items-center justify-between">
          <span>총 {signals.length}개 항목 중 {filteredSignals.length}개 표시</span>
          <span className="font-semibold">Single Source of Truth (SSOT) 정형화 상태</span>
        </div>

      </div>

    </div>
  );
};
