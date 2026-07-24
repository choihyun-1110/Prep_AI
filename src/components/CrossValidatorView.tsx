import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Wrench, 
  GitCompare, 
  ShieldAlert, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { ICDSignal } from '../types/icd';
import { runCrossValidation, autoFixPinErrors, compareWithBaseline } from '../utils/crossValidator';
import { K9A1_BASELINE_V1_0 } from '../data/mockICDSamples';

interface CrossValidatorViewProps {
  signals: ICDSignal[];
  setSignals: React.Dispatch<React.SetStateAction<ICDSignal[]>>;
  onSelectSignal: (sig: ICDSignal) => void;
}

export const CrossValidatorView: React.FC<CrossValidatorViewProps> = ({
  signals,
  setSignals,
  onSelectSignal
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'rules' | 'diff'>('rules');
  const [autoFixSuccessMsg, setAutoFixSuccessMsg] = useState<string | null>(null);

  // Run validation
  const errors = runCrossValidation(signals);
  const criticalErrors = errors.filter(e => e.severity === 'ERROR');
  const warnings = errors.filter(e => e.severity === 'WARNING' || e.severity === 'INFO');

  const passRate = signals.length > 0 
    ? Math.max(0, Math.round(((signals.length - criticalErrors.length) / signals.length) * 100))
    : 100;

  // Run Baseline Comparison
  const baselineDiffs = compareWithBaseline(signals, K9A1_BASELINE_V1_0.signals);
  const addedCount = baselineDiffs.filter(d => d.changeType === 'ADDED').length;
  const removedCount = baselineDiffs.filter(d => d.changeType === 'REMOVED').length;
  const modifiedCount = baselineDiffs.filter(d => d.changeType === 'MODIFIED').length;
  const unchangedCount = baselineDiffs.filter(d => d.changeType === 'UNCHANGED').length;

  // Execute Auto-Fix
  const handleExecuteAutoFix = () => {
    const fixed = autoFixPinErrors(signals);
    setSignals(fixed);
    setAutoFixSuccessMsg('자동 보정 완료: 커넥터 중복 핀 재할당, 음수 범위 및 전송 주기가 자동 수정되었습니다.');
    setTimeout(() => setAutoFixSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Validation Scorecards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Pass Rate Card */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">설계 검증 통과율</p>
            <p className="text-2xl font-bold text-emerald-700 font-mono mt-1">{passRate}%</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">총 {signals.length}개 신호 검사 완료</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-700" />
          </div>
        </div>

        {/* Critical Errors */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">심각한 오류 (Rule Violation)</p>
            <p className="text-2xl font-bold text-rose-700 font-mono mt-1">{criticalErrors.length}건</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">핀 중복 &amp; 범위 역전</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center">
            <XCircle className="w-6 h-6 text-rose-700" />
          </div>
        </div>

        {/* Warnings */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-[#5A5A40]">주의 및 권고 사항</p>
            <p className="text-2xl font-bold text-amber-700 font-mono mt-1">{warnings.length}건</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">전압 한계 &amp; safety spec</p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-amber-700" />
          </div>
        </div>

        {/* Auto Fix Action */}
        <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-[#1A1A1A]">원클릭 자동 보정</p>
            <p className="text-[11px] text-[#5A5A40] mt-0.5">핀 충돌 자동 분할 및 규격 일괄 보정</p>
          </div>
          <button
            onClick={handleExecuteAutoFix}
            disabled={criticalErrors.length === 0 && warnings.length === 0}
            className="mt-2 w-full py-1.5 px-3 rounded-lg bg-[#5A5A40] hover:bg-[#484832] disabled:opacity-40 text-white font-semibold text-xs flex items-center justify-center space-x-1.5 transition-all"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>오류 자동 보정 실행</span>
          </button>
        </div>

      </div>

      {autoFixSuccessMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center space-x-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{autoFixSuccessMsg}</span>
        </div>
      )}

      {/* Sub-navigation: Rule Validation vs Baseline Diff */}
      <div className="bg-[#FFFFFF] border border-[#E2E2DC] rounded-xl shadow-xs overflow-hidden">
        
        <div className="p-3 bg-[#EBEBE5] border-b border-[#E2E2DC] flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveSubTab('rules')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                activeSubTab === 'rules'
                  ? 'bg-[#5A5A40] text-white shadow-xs'
                  : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>설계 규칙 전수 검사 리포트 ({errors.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('diff')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                activeSubTab === 'diff'
                  ? 'bg-[#5A5A40] text-white shadow-xs'
                  : 'text-[#5A5A40] hover:bg-[#F5F5F0]'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>형상 Baseline 비교 (Traceability Diff)</span>
            </button>
          </div>

          <div className="text-xs text-[#5A5A40] font-mono font-medium hidden sm:block">
            {activeSubTab === 'rules' ? 'Python Cross-Validator Engine' : `Baseline: ${K9A1_BASELINE_V1_0.versionName}`}
          </div>
        </div>

        {/* Tab 1: Rule Validation List */}
        {activeSubTab === 'rules' && (
          <div className="p-4 space-y-3">
            {errors.length === 0 ? (
              <div className="p-8 text-center bg-[#F5F5F0] rounded-xl border border-[#E2E2DC]">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-[#1A1A1A]">모든 설계 규칙 검사를 통과했습니다!</h4>
                <p className="text-xs text-[#5A5A40] mt-1">
                  커넥터 핀 중복, 전압 범위, 주파수 규격 상 위반 사항이 없습니다. C++ 코드를 안심하고 생성하십시오.
                </p>
              </div>
            ) : (
              errors.map(err => {
                const targetSig = signals.find(s => s.id === err.signalId);
                return (
                  <div
                    key={err.id}
                    className={`p-4 rounded-xl border transition-all ${
                      err.severity === 'ERROR'
                        ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                        : err.severity === 'WARNING'
                        ? 'bg-amber-50/70 border-amber-200 hover:border-amber-300'
                        : 'bg-[#F5F5F0] border-[#E2E2DC]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-start space-x-3">
                        {err.severity === 'ERROR' ? (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-sm text-[#1A1A1A]">{err.signalName}</span>
                            <span className="px-2 py-0.5 rounded bg-[#FFFFFF] text-[#5A5A40] font-mono text-[10px] border border-[#D8D8CF]">
                              {err.connectorId} : Pin {err.pinNumber}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              err.severity === 'ERROR' ? 'bg-rose-200 text-rose-900' : 'bg-amber-200 text-amber-900'
                            }`}>
                              [{err.category}]
                            </span>
                          </div>
                          <p className="text-xs text-[#1A1A1A] mt-1.5 font-medium">{err.message}</p>
                          {err.suggestedFix && (
                            <p className="text-[11px] text-[#5A5A40] mt-1 flex items-center space-x-1 font-semibold">
                              <Sparkles className="w-3 h-3 text-[#5A5A40]" />
                              <span>권고 해결책: {err.suggestedFix}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {targetSig && (
                        <button
                          onClick={() => onSelectSignal(targetSig)}
                          className="self-end sm:self-center px-3 py-1 rounded bg-[#EBEBE5] hover:bg-[#D8D8CF] text-[#1A1A1A] text-xs font-semibold transition-colors"
                        >
                          신호 상세 조회
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Baseline Version Diff View */}
        {activeSubTab === 'diff' && (
          <div className="p-4 space-y-4">
            
            {/* Diff Summary Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="text-[11px] text-emerald-800 font-semibold">추가된 신호 (+)</span>
                <p className="text-xl font-bold font-mono text-emerald-900 mt-0.5">{addedCount}개</p>
              </div>
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
                <span className="text-[11px] text-rose-800 font-semibold">삭제된 신호 (-)</span>
                <p className="text-xl font-bold font-mono text-rose-900 mt-0.5">{removedCount}개</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <span className="text-[11px] text-amber-800 font-semibold">변경/수정된 항목 (Δ)</span>
                <p className="text-xl font-bold font-mono text-amber-900 mt-0.5">{modifiedCount}개</p>
              </div>
              <div className="p-3 rounded-lg bg-[#F5F5F0] border border-[#E2E2DC]">
                <span className="text-[11px] text-[#5A5A40] font-semibold">동일 항목 (=)</span>
                <p className="text-xl font-bold font-mono text-[#1A1A1A] mt-0.5">{unchangedCount}개</p>
              </div>
            </div>

            {/* Diff Table */}
            <div className="overflow-x-auto border border-[#E2E2DC] rounded-lg">
              <table className="w-full text-left text-xs text-[#1A1A1A]">
                <thead className="bg-[#F5F5F0] text-[#5A5A40] uppercase text-[10px] font-mono border-b border-[#E2E2DC]">
                  <tr>
                    <th className="py-2.5 px-4">변경 구분</th>
                    <th className="py-2.5 px-4">신호 명칭</th>
                    <th className="py-2.5 px-4">Baseline (v1.0) vs 현재 형상 (v2.1)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E2DC]">
                  {baselineDiffs.map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#F5F5F0]">
                      <td className="py-3 px-4 font-mono font-semibold">
                        {item.changeType === 'ADDED' && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px]">
                            + ADDED
                          </span>
                        )}
                        {item.changeType === 'REMOVED' && (
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-300 text-[10px]">
                            - REMOVED
                          </span>
                        )}
                        {item.changeType === 'MODIFIED' && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 text-[10px]">
                            Δ MODIFIED
                          </span>
                        )}
                        {item.changeType === 'UNCHANGED' && (
                          <span className="px-2 py-0.5 rounded bg-[#EBEBE5] text-[#5A5A40] text-[10px]">
                            = UNCHANGED
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-[#1A1A1A]">
                        {item.signalName}
                      </td>

                      <td className="py-3 px-4">
                        {item.changeType === 'ADDED' && (
                          <span className="text-emerald-800 font-medium text-xs">신규 형상에 새로 추가된 신호입니다.</span>
                        )}
                        {item.changeType === 'REMOVED' && (
                          <span className="text-rose-800 font-medium text-xs">기존 Baseline 대비 제거된 신호입니다.</span>
                        )}
                        {item.changeType === 'UNCHANGED' && (
                          <span className="text-[#5A5A40] text-xs">변경 사항 없음.</span>
                        )}
                        {item.changeType === 'MODIFIED' && item.fieldChanges && (
                          <div className="space-y-1">
                            {item.fieldChanges.map((change, fcIdx) => (
                              <div key={fcIdx} className="flex items-center space-x-2 text-xs font-mono">
                                <span className="text-[#5A5A40] font-semibold">{change.fieldName}:</span>
                                <span className="text-rose-700 line-through">{change.oldValue}</span>
                                <ArrowRight className="w-3 h-3 text-[#5A5A40]" />
                                <span className="text-emerald-700 font-bold">{change.newValue}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
