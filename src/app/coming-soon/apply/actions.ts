'use server';

import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { AVAILABILITY, TRANSPORT, type FormState } from './fields';

/* Applications are saved one per line in data/agent-applications.jsonl.
   This needs a server with a permanent disk. On hosts like Vercel or Netlify,
   replace the save step with a database, sheet or email service. */
const FILE = path.join(process.cwd(), 'data', 'agent-applications.jsonl');

export async function applyAsAgent(_previous: FormState, formData: FormData): Promise<FormState> {
  const text = (key: string, max = 100) => String(formData.get(key) ?? '').trim().slice(0, max);

  // Hidden field that people never see; bots tend to fill it in
  if (text('website')) return { done: true, message: '', errors: {} };

  const application = {
    name: text('name'),
    phone: text('phone', 30).replace(/[\s()-]/g, ''),
    email: text('email'),
    area: text('area'),
    markets: text('markets', 300),
    transport: text('transport'),
    availability: text('availability'),
    about: text('about', 1000),
  };

  const errors: FormState['errors'] = {};
  if (application.name.length < 3) errors.name = 'Enter your full name.';
  if (!/^(\+?234|0)[789][01]\d{8}$/.test(application.phone)) errors.phone = 'Enter a Nigerian phone number, like 0803 123 4567.';
  if (application.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email)) errors.email = 'Check your email address.';
  if (!application.area) errors.area = 'Tell us where you live.';
  if (!application.markets) errors.markets = 'Name at least one market.';
  if (!TRANSPORT.includes(application.transport)) errors.transport = 'Choose how you get around.';
  if (!AVAILABILITY.includes(application.availability)) errors.availability = 'Choose when you can work.';
  if (!formData.get('consent')) errors.consent = 'Please confirm before applying.';

  if (Object.keys(errors).length) return { done: false, message: 'Please fix the highlighted fields.', errors };

  try {
    await mkdir(path.dirname(FILE), { recursive: true });
    await appendFile(FILE, JSON.stringify({ submittedAt: new Date().toISOString(), ...application }) + '\n', { mode: 0o600 });
  } catch (error) {
    console.error('Could not save agent application', error);
    return { done: false, message: 'We could not save your application. Please try again.', errors: {} };
  }

  return { done: true, message: '', errors: {} };
}
