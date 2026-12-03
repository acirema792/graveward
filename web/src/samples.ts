import hallucinated from '../samples/hallucinated-installs.txt?raw';
import hijack from '../samples/hijack-week.json?raw';
import express2019 from '../samples/express-2019.json?raw';

export type SampleId = 'hallucinated-installs' | 'hijack-week' | 'express-2019' | 'own-repo';

export interface Sample {
  id: SampleId;
  title: string;
  blurb: string;
  /** Text loaded into the input box on activation. `null` means "ask for a GitHub URL". */
  text: string | null;
}

/** Every sample is labelled "Sample" in the UI and is only applied when the user activates it. */
export const SAMPLES: Sample[] = [
  {
    id: 'hallucinated-installs',
    title: "An agent's hallucinated installs",
    blurb:
      'Install names an agent might invent, one real look-alike attack, and one honest package.',
    text: hallucinated.trim(),
  },
  {
    id: 'hijack-week',
    title: 'Hijack week, Sept 2025',
    blurb: 'chalk@5.6.1, debug@4.4.2 and @ctrl/tinycolor@4.1.1 beside their clean neighbours.',
    text: hijack.trim(),
  },
  {
    id: 'express-2019',
    title: 'A 2019 Express app',
    blurb: 'request, moment, node-uuid, left-pad, lodash@4.17.15, bluebird and express@4.16.0.',
    text: express2019.trim(),
  },
  {
    id: 'own-repo',
    title: 'Your own repo',
    blurb: 'Paste a GitHub URL and Graveward reads its lockfile.',
    text: null,
  },
];

export function sampleById(id: SampleId): Sample {
  return SAMPLES.find((s) => s.id === id) as Sample;
}

/** The sample whose text equals this input, if any. */
export function sampleForInput(input: string): Sample | undefined {
  const text = input.trim();
  return SAMPLES.find((s) => s.text !== null && s.text === text);
}
