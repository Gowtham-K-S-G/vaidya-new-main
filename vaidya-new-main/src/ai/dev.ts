import { config } from 'dotenv';
config();

import '@/ai/flows/image-based-diagnosis.ts';
import '@/ai/flows/analyze-symptoms.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/speech-to-text.ts';
