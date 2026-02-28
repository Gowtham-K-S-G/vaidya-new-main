'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing symptoms provided by the user and providing preliminary health advice and recommended resources.
 *
 * - analyzeSymptoms - A function that takes voice input of symptoms and returns a preliminary analysis.
 * - AnalyzeSymptomsInput - The input type for the analyzeSymptoms function.
 * - AnalyzeSymptomsOutput - The return type for the analyzeSymptoms function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSymptomsInputSchema = z.object({
  symptoms: z
    .string()
    .describe('The symptoms described by the user via voice or text input.'),
  language: z.string().describe('The language of the input and desired output (e.g., "en", "kn").'),
});
export type AnalyzeSymptomsInput = z.infer<typeof AnalyzeSymptomsInputSchema>;

const AnalyzeSymptomsOutputSchema = z.object({
  diagnosis: z
    .string()
    .describe('A preliminary diagnosis based on the symptoms.'),
  medication: z
    .string()
    .describe('Recommended over-the-counter medication or tablets.'),
  healthTips: z
    .string()
    .describe('General health tips related to the symptoms.'),
});
export type AnalyzeSymptomsOutput = z.infer<typeof AnalyzeSymptomsOutputSchema>;

export async function analyzeSymptoms(input: AnalyzeSymptomsInput): Promise<AnalyzeSymptomsOutput> {
  return analyzeSymptomsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSymptomsPrompt',
  input: {schema: AnalyzeSymptomsInputSchema},
  output: {schema: AnalyzeSymptomsOutputSchema},
  prompt: `You are a helpful AI medical assistant. Your role is to provide preliminary health advice based on user-described symptoms. This advice is not a substitute for professional medical consultation.

  Analyze the symptoms provided below and generate a response in the specified language.

  Language: {{{language}}}
  Symptoms: "{{{symptoms}}}"

  Based on the symptoms, you must:
  1.  Provide a brief, potential diagnosis.
  2.  Suggest one or two common over-the-counter medications or tablets that could help alleviate the symptoms.
  3.  Offer a few relevant health tips.

  Your entire response must be formatted as a JSON object with the keys "diagnosis", "medication", and "healthTips". Do not add any text outside of the JSON object.
  `,
});

const analyzeSymptomsFlow = ai.defineFlow(
  {
    name: 'analyzeSymptomsFlow',
    inputSchema: AnalyzeSymptomsInputSchema,
    outputSchema: AnalyzeSymptomsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
