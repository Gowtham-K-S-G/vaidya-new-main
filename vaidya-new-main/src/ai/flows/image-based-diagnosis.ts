'use server';

/**
 * @fileOverview Analyzes an image of a visible symptom to provide a preliminary diagnosis.
 *
 * - imageBasedDiagnosis - A function that handles the image-based diagnosis process.
 * - ImageBasedDiagnosisInput - The input type for the imageBasedDiagnosis function.
 * - ImageBasedDiagnosisOutput - The return type for the imageBasedDiagnosis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageBasedDiagnosisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a visible symptom, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.string().describe('The language for the diagnosis output (e.g., "en", "kn").'),
});
export type ImageBasedDiagnosisInput = z.infer<typeof ImageBasedDiagnosisInputSchema>;

const ImageBasedDiagnosisOutputSchema = z.object({
  diagnosis: z.string().describe('A preliminary diagnosis of potential causes based on the image.'),
});
export type ImageBasedDiagnosisOutput = z.infer<typeof ImageBasedDiagnosisOutputSchema>;

export async function imageBasedDiagnosis(input: ImageBasedDiagnosisInput): Promise<ImageBasedDiagnosisOutput> {
  return imageBasedDiagnosisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageBasedDiagnosisPrompt',
  input: {schema: ImageBasedDiagnosisInputSchema},
  output: {schema: ImageBasedDiagnosisOutputSchema},
  prompt: `You are an AI medical assistant. Your task is to provide a preliminary diagnosis based on an image of a visible symptom. This is not a substitute for professional medical advice.

  Analyze the image provided below and describe potential causes in the specified language.

  Language: {{{language}}}
  Image: {{media url=photoDataUri}}

  Your entire response must be a JSON object with a single key "diagnosis". Do not add any text outside of the JSON object.
  `,
});

const imageBasedDiagnosisFlow = ai.defineFlow(
  {
    name: 'imageBasedDiagnosisFlow',
    inputSchema: ImageBasedDiagnosisInputSchema,
    outputSchema: ImageBasedDiagnosisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
