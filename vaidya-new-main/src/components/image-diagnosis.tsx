"use client";

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { imageBasedDiagnosis, ImageBasedDiagnosisOutput } from '@/ai/flows/image-based-diagnosis';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Camera, Loader2, AlertCircle, Volume2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { translations } from '@/lib/i18n';

interface ImageDiagnosisProps {
  language: string;
}

export default function ImageDiagnosis({ language }: ImageDiagnosisProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<ImageBasedDiagnosisOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[language as keyof typeof translations] || translations.en;

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = async (text: string) => {
    if (isSpeaking) {
      audioRef.current?.pause();
      setIsSpeaking(false);
      setAudioUrl(null);
      return;
    }
    setIsSpeaking(true);
    try {
      const response = await textToSpeech({ text, language });
      if (response.audioDataUri) {
        setAudioUrl(response.audioDataUri);
      }
    } catch (e) {
      console.error(e);
      setError("Sorry, I couldn't read that aloud.");
    } finally {
      setIsSpeaking(false);
    }
  };
  
  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Audio playback failed", e));
    }
  }, [audioUrl]);

  useEffect(() => {
    if (diagnosisResult) {
        speak(`${t.diagnosis} ${diagnosisResult.diagnosis}`);
    }
  }, [diagnosisResult, t, language]);


  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setDiagnosisResult(null);
      setAudioUrl(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleImageDiagnosis = async () => {
    if (!preview) return;
    setIsLoading(true);
    setError(null);
    setDiagnosisResult(null);
    setAudioUrl(null);
    try {
      const result = await imageBasedDiagnosis({ photoDataUri: preview, language });
      setDiagnosisResult(result);
    } catch (e) {
      console.error(e);
      setError(t.imageDiagnosisError);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSpeakResult = () => {
    if (diagnosisResult) {
      const textToSpeak = `${t.diagnosis} ${diagnosisResult.diagnosis}`;
      speak(textToSpeak);
    }
  };

  return (
    <Card className="w-full shadow-lg transition-all hover:shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="text-primary" />
          <span>{t.imageDiagnosis}</span>
        </CardTitle>
        <CardDescription>
          {t.imageDiagnosisDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div 
          className="relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {preview ? (
            <Image src={preview} alt="Symptom preview" fill objectFit="contain" className="rounded-lg p-2" data-ai-hint="medical symptom" />
          ) : (
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              <Camera className="h-10 w-10 mb-2" />
              <p className="text-sm">{t.uploadPrompt}</p>
            </div>
          )}
        </div>
        <Input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept="image/*" 
          onChange={handleFileChange}
        />

        <Button
          onClick={handleImageDiagnosis}
          disabled={!file || isLoading}
          className="w-full"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : null}
          {t.analyzeImage}
        </Button>
        
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>{t.error}</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {diagnosisResult && (
          <div className="p-4 bg-secondary/50 rounded-lg space-y-2 animate-in fade-in-50">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-primary">{t.diagnosisResult}</h3>
              <Button variant="ghost" size="icon" onClick={handleSpeakResult} disabled={isSpeaking}>
                  <Volume2 className="h-5 w-5" />
                  <span className="sr-only">{t.readAloud}</span>
              </Button>
            </div>
            <p className="text-muted-foreground">{diagnosisResult.diagnosis}</p>
            <p className="text-xs text-muted-foreground italic">
              {t.imageDisclaimer}
            </p>
          </div>
        )}
        {audioUrl && <audio ref={audioRef} src={audioUrl} />}
      </CardContent>
    </Card>
  );
}
