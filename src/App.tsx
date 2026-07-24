import React, { useState } from 'react';
import { ICDSignal } from './types/icd';
import { K9A1_ICD_SAMPLE, REDBACK_ICD_SAMPLE, FA50_ICD_SAMPLE } from './data/mockICDSamples';
import { runCrossValidation } from './utils/crossValidator';
import { Navbar } from './components/Navbar';
import { ExcelParserView } from './components/ExcelParserView';
import { CrossValidatorView } from './components/CrossValidatorView';
import { CppGeneratorView } from './components/CppGeneratorView';
import { DashboardView } from './components/DashboardView';
import { SignalDetailModal } from './components/SignalDetailModal';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';

export default function App() {
  const [activeTab, setActiveTab] = useState<'parser' | 'validator' | 'cpp' | 'dashboard'>('parser');
  const [selectedSystem, setSelectedSystem] = useState<string>('K9A1');
  const [signals, setSignals] = useState<ICDSignal[]>(K9A1_ICD_SAMPLE);
  const [selectedSignalModal, setSelectedSignalModal] = useState<ICDSignal | null>(null);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState<boolean>(false);

  // Handle Preset System Switch
  const handleSystemChange = (sysKey: string) => {
    setSelectedSystem(sysKey);
    if (sysKey === 'K9A1') setSignals(K9A1_ICD_SAMPLE);
    else if (sysKey === 'REDBACK') setSignals(REDBACK_ICD_SAMPLE);
    else if (sysKey === 'FA50') setSignals(FA50_FA50_SAMPLE);
  };

  // Helper for preset selector in parser view
  const handlePresetLoad = (presetKey: string) => {
    handleSystemChange(presetKey);
  };

  const FA50_FA50_SAMPLE = FA50_ICD_SAMPLE;

  // Run validation stats for Navbar
  const validationErrors = runCrossValidation(signals);
  const criticalErrorCount = validationErrors.filter(e => e.severity === 'ERROR').length;
  const warningCount = validationErrors.filter(e => e.severity === 'WARNING').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white flex flex-col">
      
      {/* Top Main Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedSystem={selectedSystem}
        setSelectedSystem={handleSystemChange}
        errorCount={criticalErrorCount}
        warningCount={warningCount}
        totalSignalsCount={signals.length}
        onResetData={() => setSignals(K9A1_ICD_SAMPLE)}
        onOpenAiDrawer={() => setIsAiDrawerOpen(true)}
      />

      {/* Main Tab View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'parser' && (
          <ExcelParserView
            signals={signals}
            setSignals={setSignals}
            onPresetLoad={handlePresetLoad}
            onSelectSignal={(sig) => setSelectedSignalModal(sig)}
          />
        )}

        {activeTab === 'validator' && (
          <CrossValidatorView
            signals={signals}
            setSignals={setSignals}
            onSelectSignal={(sig) => setSelectedSignalModal(sig)}
          />
        )}

        {activeTab === 'cpp' && (
          <CppGeneratorView
            signals={signals}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            signals={signals}
            onSelectSignal={(sig) => setSelectedSignalModal(sig)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 text-center text-xs text-slate-500 font-mono">
        <p>Hanwha Aerospace Defense-Data Nexus (DDN) | AX Digitalization Single Source of Truth Platform</p>
      </footer>

      {/* Signal Detail Modal */}
      <SignalDetailModal
        signal={selectedSignalModal}
        onClose={() => setSelectedSignalModal(null)}
      />

      {/* AX AI Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={() => setIsAiDrawerOpen(false)}
        signals={signals}
      />

    </div>
  );
}
