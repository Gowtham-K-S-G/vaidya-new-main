"use client";

import { useState, useEffect, useRef } from 'react';
import { analyzeSymptoms, AnalyzeSymptomsOutput } from '@/ai/flows/analyze-symptoms';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { speechToText } from '@/ai/flows/speech-to-text';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Loader2, Volume2, AlertCircle } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Label } from './ui/label';
import { translations } from '@/lib/i18n';

interface SymptomAnalysisProps {
  language: string;
}

export default function SymptomAnalysis({ language }: SymptomAnalysisProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeSymptomsOutput | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [isClient, setIsClient] = useState(false);
  const t = translations[language as keyof typeof translations] || translations.en;
  
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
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
      setAiError("Sorry, I couldn't read that aloud.");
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
    if (analysisResult) {
      const textToSpeak = `${t.diagnosis} ${analysisResult.diagnosis}. ${t.medication} ${analysisResult.medication}. ${t.healthTips} ${analysisResult.healthTips}`;
      speak(textToSpeak);
    }
  }, [analysisResult, t, language]);

  const startRecording = async () => {
    setAiError(null);
    setTextInput('');
    setAnalysisResult(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        stopRecording(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.onerror = () => {
        setAiError(t.speechNetworkError);
        setIsRecording(false);
        stream.getTracks().forEach(track => track.stop());
      }

      mediaRecorderRef.current.start();
      setIsRecording(true);
      
    } catch (err) {
        console.error("Error accessing microphone:", err);
        setAiError("Microphone access denied. Please enable it in your browser settings.");
    }
  };
  
  const stopRecordingAndProcess = () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
          setIsLoading(true);
      }
  }


  const stopRecording = async (recordedBlob: Blob) => {
    try {
      const reader = new FileReader();
      reader.readAsDataURL(recordedBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result as string;
        try {
          const sttResult = await speechToText({
            audioDataUri: base64Audio,
            language: language === 'kn' ? 'kn-IN' : 'en-US',
          });
          if (sttResult.transcript) {
            setTextInput(sttResult.transcript);
            await handleSymptomAnalysis(sttResult.transcript);
          } else {
            setAiError("Could not understand audio. Please try again.");
          }
        } catch(e) {
            console.error(e);
            if (e instanceof Error && e.message.includes('network')) {
                setAiError(t.speechNetworkError);
            } else {
                setAiError(t.symptomAnalysisError)
            }
        } finally {
            setIsLoading(false);
        }
      };
    } catch(e) {
        console.error(e);
        setAiError(t.symptomAnalysisError);
        setIsLoading(false);
    }
  };

  const handleSymptomAnalysis = async (symptoms?: string) => {
    const symptomsToAnalyze = symptoms || textInput;
    if (!symptomsToAnalyze) return;
    setIsLoading(true);
    setAiError(null);
    setAnalysisResult(null);
    setAudioUrl(null);
    try {
      const result = await analyzeSymptoms({ symptoms: symptomsToAnalyze, language });
      setAnalysisResult(result);
    } catch (e) {
      console.error(e);
      setAiError(t.symptomAnalysisError);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakResult = () => {
    if (analysisResult) {
      const textToSpeak = `${t.diagnosis} ${analysisResult.diagnosis}. ${t.medication} ${analysisResult.medication}. ${t.healthTips} ${analysisResult.healthTips}`;
      speak(textToSpeak);
    }
  };
  
  if (!isClient) {
    return null;
  }

  return (
    <Card className="w-full shadow-lg transition-all hover:shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="text-primary" />
          <span>{t.symptomAnalysis}</span>
        </CardTitle>
        <CardDescription>
          {t.symptomAnalysisDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
            <Label htmlFor="symptom-text">{t.typeSymptoms}</Label>
            <Textarea
                id="symptom-text"
                className="w-full min-h-[100px]"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={t.typeSymptomsPlaceholder}
                disabled={isRecording || isLoading}
            />
        </div>

        <div className="flex flex-col items-center gap-4">
        <Button
            size="lg"
            className="w-full"
            onClick={isRecording ? stopRecordingAndProcess : startRecording}
            disabled={isLoading && !isRecording}
        >
            {isRecording ? (
            <>
                <MicOff className="mr-2 h-5 w-5 animate-pulse" /> {t.listening}
            </>
            ) : (
            <>
                <Mic className="mr-2 h-5 w-5" /> {t.startListening}
            </>
            )}
        </Button>
        </div>


        <Button
            onClick={() => handleSymptomAnalysis()}
            disabled={!textInput || isLoading || isRecording}
            className="w-full"
        >
            {isLoading && !isRecording ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : null}
            {t.analyzeSymptoms}
        </Button>

        {aiError && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{t.error}</AlertTitle>
                <AlertDescription>{aiError}</AlertDescription>
            </Alert>
        )}

        {analysisResult && (
          <div className="p-4 bg-secondary/50 rounded-lg space-y-4 animate-in fade-in-50">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-primary">{t.analysisResult}</h3>
                <Button variant="ghost" size="icon" onClick={handleSpeakResult} disabled={isSpeaking}>
                    <Volume2 className="h-5 w-5" />
                    <span className="sr-only">{t.readAloud}</span>
                </Button>
            </div>
            <div>
              <h4 className="font-bold">{t.diagnosis}</h4>
              <p className="text-muted-foreground">{analysisResult.diagnosis}</p>
            </div>
            <div>
              <h4 className="font-bold">{t.medication}</h4>
              <p className="text-muted-foreground">{analysisResult.medication}</p>
            </div>
            <div>
              <h4 className="font-bold">{t.healthTips}</h4>
              <p className="text-muted-foreground">{analysisResult.healthTips}</p>
            </div>
            <p className="text-xs text-muted-foreground italic">
              {t.disclaimer}
            </p>
          </div>
        )}
        {audioUrl && <audio ref={audioRef} src={audioUrl} />}
      </CardContent>
    </Card>
  );
}
