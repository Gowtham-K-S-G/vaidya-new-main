"use client";

import { useState } from 'react';
import Header from '@/components/header';
import SymptomAnalysis from '@/components/symptom-analysis';
import ImageDiagnosis from '@/components/image-diagnosis';
import MedicationManagement from '@/components/medication-management';

export default function Home() {
  const [language, setLanguage] = useState('en');

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header language={language} setLanguage={setLanguage} />
      <main className="flex-1 p-4 md:p-8 lg:p-12">
        <div className="grid gap-8 lg:grid-cols-2 max-w-7xl mx-auto">
          <div className="space-y-8">
            <SymptomAnalysis language={language} />
            <ImageDiagnosis language={language} />
          </div>
          <div className="lg:col-span-1">
            <MedicationManagement language={language} />
          </div>
        </div>
      </main>
    </div>
  );
}
