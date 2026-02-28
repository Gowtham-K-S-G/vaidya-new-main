"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Trash2, Pill } from 'lucide-react';
import type { Medication } from '@/types';
import { ScrollArea } from './ui/scroll-area';
import { translations } from '@/lib/i18n';

interface MedicationManagementProps {
  language: string;
}

export default function MedicationManagement({ language }: MedicationManagementProps) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedSchedule, setNewMedSchedule] = useState('');
  const [isClient, setIsClient] = useState(false);
  const t = translations[language as keyof typeof translations] || translations.en;
  
  useEffect(() => {
    setIsClient(true);
    try {
      const storedMeds = localStorage.getItem('medications');
      if (storedMeds) {
        setMedications(JSON.parse(storedMeds));
      }
    } catch (error) {
      console.error("Could not load medications from localStorage", error);
    }
  }, []);

  useEffect(() => {
    if(isClient) {
      try {
        localStorage.setItem('medications', JSON.stringify(medications));
      } catch (error) {
        console.error("Could not save medications to localStorage", error);
      }
    }
  }, [medications, isClient]);

  const addMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMedName.trim() === '' || newMedDosage.trim() === '' || newMedSchedule.trim() === '') return;
    
    const newMed: Medication = {
      id: Date.now().toString(),
      name: newMedName.trim(),
      dosage: newMedDosage.trim(),
      schedule: newMedSchedule.trim()
    };
    setMedications([...medications, newMed]);
    setNewMedName('');
    setNewMedDosage('');
    setNewMedSchedule('');
  };

  const deleteMedication = (id: string) => {
    setMedications(medications.filter(med => med.id !== id));
  };
  
  if (!isClient) {
    return null;
  }

  return (
    <Card className="w-full h-full shadow-lg transition-all hover:shadow-xl flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Pill className="text-primary" />
          <span>{t.medicationManagement}</span>
        </CardTitle>
        <CardDescription>
          {t.medicationManagementDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <form onSubmit={addMedication} className="space-y-4 p-4 border rounded-lg">
          <h3 className="font-semibold">{t.addNewMedication}</h3>
          <div className="space-y-2">
            <Label htmlFor="med-name">{t.medicationName}</Label>
            <Input id="med-name" value={newMedName} onChange={(e) => setNewMedName(e.target.value)} placeholder={t.medicationNamePlaceholder} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="med-dosage">{t.dosage}</Label>
            <Input id="med-dosage" value={newMedDosage} onChange={(e) => setNewMedDosage(e.target.value)} placeholder={t.dosagePlaceholder} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="med-schedule">{t.schedule}</Label>
            <Input id="med-schedule" value={newMedSchedule} onChange={(e) => setNewMedSchedule(e.target.value)} placeholder={t.schedulePlaceholder} />
          </div>
          <Button type="submit" className="w-full">
            <PlusCircle className="mr-2 h-4 w-4" /> {t.addReminder}
          </Button>
        </form>

        <div className="flex-1 flex flex-col min-h-0">
          <h3 className="font-semibold mb-2">{t.yourMedications}</h3>
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-3">
              {medications.length > 0 ? (
                medications.map(med => (
                  <div key={med.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg animate-in fade-in-50">
                    <div className="flex items-center gap-3">
                      <Pill className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">{med.dosage} - {med.schedule}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteMedication(med.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                      <span className="sr-only">{t.delete}</span>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground py-8 h-full">
                  <p>{t.noMedications}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
