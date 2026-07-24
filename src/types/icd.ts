/**
 * Defense-Data Nexus (DDN) - Types & Schemas
 * Defense Systems Integrated Technical Data Engine
 */

export type SignalType = 
  | 'int8' 
  | 'uint8' 
  | 'int16' 
  | 'uint16' 
  | 'int32' 
  | 'uint32' 
  | 'float32' 
  | 'double' 
  | 'bool' 
  | 'enum';

export type BusProtocol = 
  | 'MIL-STD-1553B' 
  | 'RS-422' 
  | 'RS-232' 
  | 'CAN 2.0B' 
  | 'Ethernet (UDP)' 
  | 'Analog DC' 
  | 'Discrete IO';

export type SafetyLevel = 'Critical (DAL-A)' | 'Essential (DAL-B)' | 'Non-Critical (DAL-C)';

export interface ICDSignal {
  id: string;
  signalName: string;          // 신호명 (e.g. TURRET_ELEVATION_ANGLE)
  koreanName: string;          // 한글 명칭 (e.g. 포탑 고각 각도 신호)
  connectorId: string;         // 커넥터 ID (e.g. J1, J2, P101)
  pinNumber: number;           // 핀 번호 (e.g. 1, 12, 44)
  dataType: SignalType;        // 데이터 타입
  busProtocol: BusProtocol;    // 통신 프로토콜
  unit: string;                // 단위 (e.g. deg, V, A, rpm, ms)
  minVal: number;              // 최소 허용치
  maxVal: number;              // 최대 허용치
  nominalVal?: number;         // 기준 동작치
  frequencyMs: number;         // 전송 주기 (ms)
  systemUnit: string;          // 관련 유닛 (e.g. FSCU, Mission Computer, Actuator)
  safetyLevel: SafetyLevel;    // 안전 등급
  drawingNumber: string;       // 도면 번호 (e.g. HW-ICD-2026-9011)
  maintenanceDocId: string;    // 정비 절차서 번호 (e.g. SOP-K9-E204)
  remarks: string;             // 비고란 (비정형 텍스트)
  extractedKeywords?: string[];// 정제된 핵심 키워드 (F1)
  cbmFaultHistoryCount?: number; // CBM+ 연계 고장 이력 횟수
}

export type ValidationSeverity = 'ERROR' | 'WARNING' | 'INFO';

export type RuleCategory = 
  | 'DUPLICATE_PIN' 
  | 'VOLTAGE_OUT_OF_BOUNDS' 
  | 'INVALID_TYPE' 
  | 'FREQUENCY_INVALID' 
  | 'MISSING_FIELD' 
  | 'SAFETY_SPEC_VIOLATION';

export interface ValidationError {
  id: string;
  signalId: string;
  signalName: string;
  connectorId: string;
  pinNumber: number;
  severity: ValidationSeverity;
  category: RuleCategory;
  message: string;
  suggestedFix?: string;
  autoFixable?: boolean;
}

export interface BaselineDiffItem {
  signalId: string;
  signalName: string;
  changeType: 'ADDED' | 'REMOVED' | 'MODIFIED' | 'UNCHANGED';
  fieldChanges?: {
    fieldName: string;
    oldValue: string | number;
    newValue: string | number;
  }[];
}

export interface BaselineVersion {
  id: string;
  versionName: string;        // e.g. "K9A1-ICD-v2.0"
  createdAt: string;
  author: string;
  signalsCount: number;
  signals: ICDSignal[];
}

export interface CppExportConfig {
  namespaceName: string;       // e.g. "Hanwha::Defense::ICD"
  structName: string;          // e.g. "K9A1_FireControl_ICD"
  packAlignment: number;       // e.g. 1 (pragma pack push, 1)
  generateEnum: boolean;       // generate enum for signal IDs
  generateSerializer: boolean; // generate byte pack/unpack functions
  includeHeaderGuard: boolean; // include #ifndef guards
  authorName: string;          // e.g. "한화에어로스페이스 신입사원 DDN Pipeline"
  versionTag: string;          // e.g. "v2.1.0"
}

export interface AXMetrics {
  totalSignals: number;
  normalizedPercent: number;    // 데이터 정형화 달성률 %
  validationPassRate: number;   // 검증 통과율 %
  estimatedTimeSavedHours: number; // 단축된 리드타임 (시간)
  humanErrorReductionRate: number; // 수기 오타 감소율 (100%)
}
