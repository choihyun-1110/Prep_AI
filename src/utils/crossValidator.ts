import { ICDSignal, ValidationError, BaselineDiffItem } from '../types/icd';

/**
 * Runs rule validation logic on all ICD signals
 */
export function runCrossValidation(signals: ICDSignal[]): ValidationError[] {
  const errors: ValidationError[] = [];

  // 1. Duplicate Pin Assignment Check per Connector
  const connectorPinMap = new Map<string, { signalId: string; signalName: string }[]>();

  signals.forEach(sig => {
    const key = `${sig.connectorId}::PIN_${sig.pinNumber}`;
    if (!connectorPinMap.has(key)) {
      connectorPinMap.set(key, []);
    }
    connectorPinMap.get(key)!.push({ signalId: sig.id, signalName: sig.signalName });
  });

  connectorPinMap.forEach((matchedSignals, key) => {
    if (matchedSignals.length > 1) {
      const [connectorId, pinStr] = key.split('::PIN_');
      const pinNum = parseInt(pinStr, 10);
      const names = matchedSignals.map(s => s.signalName).join(', ');

      matchedSignals.forEach(sig => {
        errors.push({
          id: `ERR-DUP-${sig.signalId}`,
          signalId: sig.signalId,
          signalName: sig.signalName,
          connectorId,
          pinNumber: pinNum,
          severity: 'ERROR',
          category: 'DUPLICATE_PIN',
          message: `커넥터 [${connectorId}] 내 동일한 핀 [Pin ${pinNum}]에 중복 할당되었습니다. (충돌 신호: ${names})`,
          suggestedFix: `커넥터 ${connectorId}의 비어 있는 핀 번호로 재할당하십시오.`,
          autoFixable: true
        });
      });
    }
  });

  // 2. Physical Limits & MIL-STD Specifications Check
  signals.forEach(sig => {
    // Voltage checks
    if (sig.unit.toUpperCase().includes('V') || sig.busProtocol === 'Analog DC') {
      if (sig.maxVal > 36.0) {
        errors.push({
          id: `ERR-VOLT-${sig.id}`,
          signalId: sig.id,
          signalName: sig.signalName,
          connectorId: sig.connectorId,
          pinNumber: sig.pinNumber,
          severity: 'WARNING',
          category: 'VOLTAGE_OUT_OF_BOUNDS',
          message: `최대 전압 수치(${sig.maxVal}V)가 MIL-STD-1275E 허용 서지 한계(36V DC)를 초과할 위험이 있습니다.`,
          suggestedFix: `전압 상한치를 28V~32V 이하로 재설정하거나 서지 보호 회로(TVS) 규격을 확인하십시오.`,
          autoFixable: false
        });
      }
      if (sig.minVal < 0 && sig.busProtocol === 'Analog DC') {
        errors.push({
          id: `ERR-NEGBOUND-${sig.id}`,
          signalId: sig.id,
          signalName: sig.signalName,
          connectorId: sig.connectorId,
          pinNumber: sig.pinNumber,
          severity: 'WARNING',
          category: 'VOLTAGE_OUT_OF_BOUNDS',
          message: `단극성 Analog DC 라인에 음수 범주(Min: ${sig.minVal}V)가 설정되어 있습니다.`,
          suggestedFix: `최소값을 0V로 조정하거나 양극성 차동 라인(RS-422)으로 프로토콜을 변경하십시오.`,
          autoFixable: true
        });
      }
    }

    // Min vs Max check
    if (sig.minVal > sig.maxVal) {
      errors.push({
        id: `ERR-RANGE-${sig.id}`,
        signalId: sig.id,
        signalName: sig.signalName,
        connectorId: sig.connectorId,
        pinNumber: sig.pinNumber,
        severity: 'ERROR',
        category: 'VOLTAGE_OUT_OF_BOUNDS',
        message: `최소 허용치(${sig.minVal})가 최대 허용치(${sig.maxVal})보다 크게 정의되었습니다.`,
        suggestedFix: `최소/최대 상하한 범위를 정상 입력하십시오.`,
        autoFixable: true
      });
    }

    // Transmission frequency check
    if (sig.frequencyMs <= 0) {
      errors.push({
        id: `ERR-FREQ-${sig.id}`,
        signalId: sig.id,
        signalName: sig.signalName,
        connectorId: sig.connectorId,
        pinNumber: sig.pinNumber,
        severity: 'ERROR',
        category: 'FREQUENCY_INVALID',
        message: `전송 주기(${sig.frequencyMs}ms)가 올바르지 않습니다. (1ms 이상 필수)`,
        suggestedFix: `주기를 10ms 또는 20ms로 조정하십시오.`,
        autoFixable: true
      });
    }

    // Critical signal safety check
    if (sig.safetyLevel === 'Critical (DAL-A)' && !sig.remarks.includes('3중화') && !sig.remarks.includes('이중')) {
      errors.push({
        id: `ERR-SAFETY-${sig.id}`,
        signalId: sig.id,
        signalName: sig.signalName,
        connectorId: sig.connectorId,
        pinNumber: sig.pinNumber,
        severity: 'INFO',
        category: 'SAFETY_SPEC_VIOLATION',
        message: `DAL-A 비행/사격 안전 등급 신호이나 3중화(Redundancy) 또는 하드웨어 이중화 명시가 비고란에 누락되었습니다.`,
        suggestedFix: `비고란에 Redundant 채널 정보를 기록하여 추적성을 확보하십시오.`,
        autoFixable: false
      });
    }
  });

  return errors;
}

/**
 * Automatically fixes fixable errors (e.g. reassigning overlapping pin numbers)
 */
export function autoFixPinErrors(signals: ICDSignal[]): ICDSignal[] {
  const copy = signals.map(s => ({ ...s }));
  
  // Track used pins per connector
  const usedPinsMap = new Map<string, Set<number>>();

  copy.forEach(sig => {
    if (!usedPinsMap.has(sig.connectorId)) {
      usedPinsMap.set(sig.connectorId, new Set<number>());
    }

    const pinSet = usedPinsMap.get(sig.connectorId)!;

    if (pinSet.has(sig.pinNumber)) {
      // Find next free pin number
      let nextFreePin = sig.pinNumber + 1;
      while (pinSet.has(nextFreePin)) {
        nextFreePin++;
      }
      sig.pinNumber = nextFreePin;
      pinSet.add(nextFreePin);
    } else {
      pinSet.add(sig.pinNumber);
    }

    // Fix min > max if needed
    if (sig.minVal > sig.maxVal) {
      const temp = sig.minVal;
      sig.minVal = sig.maxVal;
      sig.maxVal = temp;
    }

    // Fix frequency <= 0
    if (sig.frequencyMs <= 0) {
      sig.frequencyMs = 10;
    }
  });

  return copy;
}

/**
 * Compares current ICD signals against a baseline version
 */
export function compareWithBaseline(
  currentSignals: ICDSignal[],
  baselineSignals: ICDSignal[]
): BaselineDiffItem[] {
  const diffs: BaselineDiffItem[] = [];
  const baselineMap = new Map<string, ICDSignal>();

  baselineSignals.forEach(sig => {
    baselineMap.set(sig.signalName, sig);
  });

  const currentMap = new Map<string, ICDSignal>();

  currentSignals.forEach(curr => {
    currentMap.set(curr.signalName, curr);
    const base = baselineMap.get(curr.signalName);

    if (!base) {
      // Newly Added Signal
      diffs.push({
        signalId: curr.id,
        signalName: curr.signalName,
        changeType: 'ADDED'
      });
    } else {
      // Check for modifications
      const fieldChanges: { fieldName: string; oldValue: string | number; newValue: string | number }[] = [];

      if (base.pinNumber !== curr.pinNumber) {
        fieldChanges.push({ fieldName: '핀 번호 (Pin)', oldValue: `Pin ${base.pinNumber}`, newValue: `Pin ${curr.pinNumber}` });
      }
      if (base.connectorId !== curr.connectorId) {
        fieldChanges.push({ fieldName: '커넥터 (Connector)', oldValue: base.connectorId, newValue: curr.connectorId });
      }
      if (base.minVal !== curr.minVal) {
        fieldChanges.push({ fieldName: '최소 범위 (Min)', oldValue: base.minVal, newValue: curr.minVal });
      }
      if (base.maxVal !== curr.maxVal) {
        fieldChanges.push({ fieldName: '최대 범위 (Max)', oldValue: base.maxVal, newValue: curr.maxVal });
      }
      if (base.frequencyMs !== curr.frequencyMs) {
        fieldChanges.push({ fieldName: '전송 주기 (Freq)', oldValue: `${base.frequencyMs}ms`, newValue: `${curr.frequencyMs}ms` });
      }
      if (base.dataType !== curr.dataType) {
        fieldChanges.push({ fieldName: '데이터 타입 (Type)', oldValue: base.dataType, newValue: curr.dataType });
      }

      if (fieldChanges.length > 0) {
        diffs.push({
          signalId: curr.id,
          signalName: curr.signalName,
          changeType: 'MODIFIED',
          fieldChanges
        });
      } else {
        diffs.push({
          signalId: curr.id,
          signalName: curr.signalName,
          changeType: 'UNCHANGED'
        });
      }
    }
  });

  // Check for Removed Signals
  baselineSignals.forEach(base => {
    if (!currentMap.has(base.signalName)) {
      diffs.push({
        signalId: base.id,
        signalName: base.signalName,
        changeType: 'REMOVED'
      });
    }
  });

  return diffs;
}
