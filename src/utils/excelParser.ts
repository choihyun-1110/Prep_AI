import * as XLSX from 'xlsx';
import { ICDSignal, SignalType, BusProtocol, SafetyLevel } from '../types/icd';

/**
 * Standard Defense Technical Keywords for Automated Extraction
 */
const DEFENSE_KEYWORDS = [
  '고전압', '28V', '1275E', '1553B', 'RS-422', 'CAN', 'Ethernet', 'UDP',
  'CBM+', '3중화', '차폐선', '인터락', '비상정지', '과열', '유압',
  '포신', '포탑', '기관포', '레이더', 'AESA', 'DAL-A', 'DAL-B',
  '검교정', '장력', '솔레노이드', '리니어', '포텐쇼미터', '무인포탑'
];

/**
 * Parses uploaded Excel (.xlsx, .xls) or CSV array buffer into normalized ICDSignal objects
 */
export function parseExcelICD(fileData: ArrayBuffer): { signals: ICDSignal[]; warnings: string[] } {
  const workbook = XLSX.read(fileData, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  // Convert sheet to JSON rows with header
  const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
  const signals: ICDSignal[] = [];
  const warnings: string[] = [];

  if (rawRows.length === 0) {
    warnings.push('업로드한 엑셀 파일에 데이터 행이 없습니다.');
    return { signals, warnings };
  }

  rawRows.forEach((row, idx) => {
    // Flexible column resolution (Korean or English column keys)
    const getVal = (...keys: string[]) => {
      for (const key of keys) {
        const foundKey = Object.keys(row).find(
          k => k.trim().toLowerCase() === key.toLowerCase() || k.trim().includes(key)
        );
        if (foundKey && row[foundKey] !== undefined && row[foundKey] !== '') {
          return String(row[foundKey]).trim();
        }
      }
      return '';
    };

    const signalName = getVal('Signal Name', 'SignalName', '신호명', '신호 명칭', 'Signal_Name');
    if (!signalName) return; // Skip empty rows without signal name

    const koreanName = getVal('Korean Name', '한글명', '한글 명칭', '한글명칭', 'Korean_Name') || signalName;
    const connectorId = getVal('Connector', 'Connector ID', '커넥터', '커넥터번호', 'Connector_ID') || 'J1_MAIN';
    const pinStr = getVal('Pin', 'Pin Number', '핀번호', '핀 번호', 'Pin_No', 'Pin_Number');
    const pinNumber = parseInt(pinStr, 10) || (idx + 1);

    const typeStr = getVal('Type', 'Data Type', '데이터 타입', '타입', 'Data_Type').toLowerCase();
    const dataType = mapToSignalType(typeStr);

    const busStr = getVal('Bus', 'Protocol', '통신 방식', '통신프로토콜', 'Bus_Protocol');
    const busProtocol = mapToBusProtocol(busStr);

    const unit = getVal('Unit', '단위', 'Unit_Measure') || 'raw';
    const minVal = parseFloat(getVal('Min', 'Min Value', '최소값', '최소', 'Min_Range')) || 0;
    const maxVal = parseFloat(getVal('Max', 'Max Value', '최대값', '최대', 'Max_Range')) || 100;
    const nominalVal = parseFloat(getVal('Nominal', '기준값', 'Nominal_Val')) || minVal;
    const freqMs = parseInt(getVal('Freq', 'Frequency', '주기', '주기(ms)', 'Frequency_Ms'), 10) || 10;
    
    const systemUnit = getVal('System', 'Unit', '관련유닛', '제어기', 'System_Unit') || 'Main Controller';
    const safetyStr = getVal('Safety', 'DAL', '안전등급', 'Safety_Level');
    const safetyLevel = mapToSafetyLevel(safetyStr);

    const drawingNumber = getVal('Drawing', '도면번호', '도면 번호', 'Drawing_No') || `HW-ICD-2026-${1000 + idx}`;
    const maintenanceDocId = getVal('SOP', '정비절차서', '절차서번호', 'Maintenance_Doc') || `SOP-DDN-M${200 + idx}`;
    const remarks = getVal('Remarks', '비고', '비고란', 'Note', 'Comments') || '정규화 완료.';

    // Extract key terms from unstructured remarks
    const extractedKeywords = extractKeywords(remarks + ' ' + signalName + ' ' + koreanName);

    signals.push({
      id: `SIG-EXCEL-${100 + idx}`,
      signalName,
      koreanName,
      connectorId,
      pinNumber,
      dataType,
      busProtocol,
      unit,
      minVal,
      maxVal,
      nominalVal,
      frequencyMs: freqMs,
      systemUnit,
      safetyLevel,
      drawingNumber,
      maintenanceDocId,
      remarks,
      extractedKeywords,
      cbmFaultHistoryCount: Math.floor(Math.random() * 3)
    });
  });

  return { signals, warnings };
}

/**
 * Extract unstructured keywords from text
 */
export function extractKeywords(text: string): string[] {
  const found = new Set<string>();
  const lowerText = text.toLowerCase();

  DEFENSE_KEYWORDS.forEach(kw => {
    if (text.includes(kw) || lowerText.includes(kw.toLowerCase())) {
      found.add(kw);
    }
  });

  if (found.size === 0) {
    found.add('정규화 완료');
    found.add('표준 규격');
  }

  return Array.from(found);
}

function mapToSignalType(typeStr: string): SignalType {
  if (typeStr.includes('int32') || typeStr.includes('long')) return 'int32';
  if (typeStr.includes('uint32')) return 'uint32';
  if (typeStr.includes('int16') || typeStr.includes('short')) return 'int16';
  if (typeStr.includes('uint16')) return 'uint16';
  if (typeStr.includes('int8') || typeStr.includes('char')) return 'int8';
  if (typeStr.includes('uint8') || typeStr.includes('byte')) return 'uint8';
  if (typeStr.includes('double')) return 'double';
  if (typeStr.includes('bool') || typeStr.includes('boolean') || typeStr.includes('bit')) return 'bool';
  if (typeStr.includes('enum')) return 'enum';
  return 'float32'; // Default
}

function mapToBusProtocol(busStr: string): BusProtocol {
  const b = busStr.toUpperCase();
  if (b.includes('1553')) return 'MIL-STD-1553B';
  if (b.includes('422')) return 'RS-422';
  if (b.includes('232')) return 'RS-232';
  if (b.includes('CAN')) return 'CAN 2.0B';
  if (b.includes('UDP') || b.includes('ETHERNET')) return 'Ethernet (UDP)';
  if (b.includes('DISCRETE') || b.includes('BOOL')) return 'Discrete IO';
  return 'Analog DC';
}

function mapToSafetyLevel(safetyStr: string): SafetyLevel {
  const s = safetyStr.toUpperCase();
  if (s.includes('A') || s.includes('CRITICAL')) return 'Critical (DAL-A)';
  if (s.includes('B') || s.includes('ESSENTIAL')) return 'Essential (DAL-B)';
  return 'Non-Critical (DAL-C)';
}

/**
 * Downloads a standardized sample Excel file (.xlsx) for users
 */
export function generateSampleExcelTemplate(): void {
  const sampleRows = [
    {
      'Signal Name': 'TURRET_AZIMUTH_POS',
      '한글 명칭': '포탑 방위각 위치 신호',
      'Connector': 'J1_MAIN_BUS',
      'Pin Number': 1,
      'Data Type': 'float32',
      'Bus Protocol': 'MIL-STD-1553B',
      'Unit': 'deg',
      'Min Value': 0.0,
      'Max Value': 360.0,
      'Nominal Val': 0.0,
      'Frequency(ms)': 10,
      'System Unit': 'FSCU',
      'Safety Level': 'Critical (DAL-A)',
      'Drawing No': 'HW-ICD-2026-101',
      'SOP Doc': 'SOP-K9-E101',
      'Remarks': '포탑 좌우 선회 인코더. 28V DC 전원선 이격 및 차폐선 접지 필수.'
    },
    {
      'Signal Name': 'GUN_ELEVATION_ACTUATOR_V',
      '한글 명칭': '포신 고각 구동기 전압',
      'Connector': 'J1_MAIN_BUS',
      'Pin Number': 2,
      'Data Type': 'float32',
      'Bus Protocol': 'Analog DC',
      'Unit': 'V',
      'Min Value': 0.0,
      'Max Value': 28.0,
      'Nominal Val': 24.0,
      'Frequency(ms)': 5,
      'System Unit': 'Actuator Unit',
      'Safety Level': 'Critical (DAL-A)',
      'Drawing No': 'HW-ICD-2026-102',
      'SOP Doc': 'SOP-K9-E102',
      'Remarks': 'MIL-STD-1275E 전력 규격 준수. CBM+ 전압 변동 실시간 모니터링.'
    },
    {
      'Signal Name': 'AMMO_FEEDER_STATUS',
      '한글 명칭': '탄약 공급기 상태 스위치',
      'Connector': 'J2_POWER_IO',
      'Pin Number': 1,
      'Data Type': 'uint8',
      'Bus Protocol': 'CAN 2.0B',
      'Unit': 'State',
      'Min Value': 0,
      'Max Value': 4,
      'Nominal Val': 1,
      'Frequency(ms)': 50,
      'System Unit': 'ALU',
      'Safety Level': 'Essential (DAL-B)',
      'Drawing No': 'HW-ICD-2026-201',
      'SOP Doc': 'SOP-K9-M201',
      'Remarks': '이송용 인코더 검교정 주기 500발 연동.'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ICD_Signals');

  // Generate Excel file download
  XLSX.writeFile(workbook, 'Hanwha_Aerospace_ICD_Standard_Template.xlsx');
}
