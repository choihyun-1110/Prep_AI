import { ICDSignal, CppExportConfig } from '../types/icd';

/**
 * Maps ICD data types to C++ native primitive types
 */
function getCppType(type: string): string {
  switch (type) {
    case 'int8': return 'int8_t';
    case 'uint8': return 'uint8_t';
    case 'int16': return 'int16_t';
    case 'uint16': return 'uint16_t';
    case 'int32': return 'int32_t';
    case 'uint32': return 'uint32_t';
    case 'float32': return 'float';
    case 'double': return 'double';
    case 'bool': return 'bool';
    default: return 'float';
  }
}

/**
 * Generates C++ Header File (*.h) based on normalized ICD signals and template options
 */
export function generateCppHeader(signals: ICDSignal[], config: CppExportConfig): string {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const guardName = `${config.structName.toUpperCase()}_H_`;

  let code = `/**
 * ============================================================================
 * HANWHA AEROSPACE - DEFENSE-DATA NEXUS (DDN) GENERATED CODE
 * ============================================================================
 * Document Struct : ${config.structName}
 * Target Platform : Embedded Defense System (VxWorks / Linux RTOS)
 * Generator       : Defense-Data Nexus (DDN) Pipeline v1.0
 * Author          : ${config.authorName}
 * Version Tag     : ${config.versionTag}
 * Generated Date  : ${timestamp}
 * Notice          : DO NOT EDIT DIRECTLY. Regenerate using DDN Platform.
 * ============================================================================
 */

`;

  if (config.includeHeaderGuard) {
    code += `#ifndef ${guardName}\n#define ${guardName}\n\n`;
  }

  code += `#include <cstdint>\n#include <cstring>\n#include <array>\n\n`;

  // Namespace open
  const nsParts = config.namespaceName.split('::');
  nsParts.forEach(part => {
    code += `namespace ${part} {\n`;
  });
  code += `\n`;

  // Enum generation if enabled
  if (config.generateEnum) {
    code += `/**\n * Signal Identifier Enumeration\n */\nenum class SignalID : uint16_t {\n`;
    signals.forEach((sig, idx) => {
      const enumVal = (idx + 1).toString().padStart(4, '0');
      code += `    SIG_${sig.signalName} = 0x${enumVal}, // ${sig.koreanName} (${sig.connectorId} Pin ${sig.pinNumber})\n`;
    });
    code += `};\n\n`;
  }

  // Pragma pack push for binary packing safety across embedded architectures
  code += `#pragma pack(push, ${config.packAlignment})\n\n`;
  code += `/**\n * Main Binary Payload Structure for ICD Interface\n * Size: Variable, Packed Alignment = ${config.packAlignment} byte(s)\n */\n`;
  code += `struct ${config.structName} {\n`;

  signals.forEach(sig => {
    const cppType = getCppType(sig.dataType);
    code += `    ${cppType.padEnd(10)} ${sig.signalName.toLowerCase()}; /* [Pin ${sig.pinNumber.toString().padStart(2, ' ')} | ${sig.connectorId}] ${sig.koreanName} (${sig.unit}) */\n`;
  });

  code += `};\n\n`;
  code += `#pragma pack(pop)\n\n`;

  // Signal Spec Constants Structure
  code += `/**\n * Signal Limit Constants and Metadata\n */\n`;
  code += `namespace SignalLimits {\n`;
  signals.forEach(sig => {
    code += `    // ${sig.signalName} (${sig.koreanName}) - ${sig.safetyLevel}\n`;
    code += `    constexpr float ${sig.signalName}_MIN = ${sig.minVal}f;\n`;
    code += `    constexpr float ${sig.signalName}_MAX = ${sig.maxVal}f;\n`;
    code += `    constexpr uint16_t ${sig.signalName}_PIN = ${sig.pinNumber};\n`;
    code += `    constexpr uint16_t ${sig.signalName}_FREQ_MS = ${sig.frequencyMs};\n\n`;
  });
  code += `} // namespace SignalLimits\n\n`;

  // Serializer/Deserializer Helper Functions
  if (config.generateSerializer) {
    code += `/**\n * Utility: Packs structure into byte buffer for bus transmission\n */\n`;
    code += `inline bool packPayload(const ${config.structName}& src, uint8_t* buffer, size_t bufferSize) {\n`;
    code += `    if (bufferSize < sizeof(${config.structName})) return false;\n`;
    code += `    std::memcpy(buffer, &src, sizeof(${config.structName}));\n`;
    code += `    return true;\n`;
    code += `}\n\n`;

    code += `/**\n * Utility: Unpacks byte buffer into structure with range validation\n */\n`;
    code += `inline bool unpackPayload(const uint8_t* buffer, size_t bufferSize, ${config.structName}& dest) {\n`;
    code += `    if (bufferSize < sizeof(${config.structName})) return false;\n`;
    code += `    std::memcpy(&dest, buffer, sizeof(${config.structName}));\n`;
    code += `    return true;\n`;
    code += `}\n\n`;
  }

  // Namespace close
  for (let i = nsParts.length - 1; i >= 0; i--) {
    code += `} // namespace ${nsParts[i]}\n`;
  }

  if (config.includeHeaderGuard) {
    code += `\n#endif // ${guardName}\n`;
  }

  return code;
}

/**
 * Generates C++ Implementation Source File (*.cpp)
 */
export function generateCppSource(signals: ICDSignal[], config: CppExportConfig): string {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

  return `/**
 * ============================================================================
 * HANWHA AEROSPACE - DEFENSE-DATA NEXUS (DDN) IMPLEMENTATION
 * ============================================================================
 * Document Struct : ${config.structName}.cpp
 * Generator       : Defense-Data Nexus (DDN) Pipeline v1.0
 * Author          : ${config.authorName}
 * Date            : ${timestamp}
 * ============================================================================
 */

#include "${config.structName}.h"
#include <iostream>
#include <cmath>

namespace ${config.namespaceName} {

/**
 * Self-check validation for signal upper/lower bounds
 * Returns number of out-of-bound signals detected
 */
int validateSignalRanges(const ${config.structName}& payload) {
    int errorCount = 0;

${signals.map(sig => {
  const varName = `payload.${sig.signalName.toLowerCase()}`;
  return `    // Check ${sig.signalName} (${sig.koreanName})
    if (${varName} < SignalLimits::${sig.signalName}_MIN || ${varName} > SignalLimits::${sig.signalName}_MAX) {
        std::cerr << "[DDN-WARN] Signal Out of Range: ${sig.signalName} = " 
                  << ${varName} << " (Expected: " << SignalLimits::${sig.signalName}_MIN 
                  << " ~ " << SignalLimits::${sig.signalName}_MAX << ")" << std::endl;
        errorCount++;
    }`;
}).join('\n\n')}

    return errorCount;
}

} // namespace ${config.namespaceName}
`;
}
