'use server';

import { createClient } from '@supabase/supabase-js';
import { MARKETS, YES_NO, type FormState } from './fields';

/* Saves one application to the agent_applications table in Supabase
   (see supabase/schema.sql). The secret key is only ever used on the server. */
async function save(application: Record<string, string | string[]>) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL or SUPABASE_SECRET_KEY is not set');

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from('agent_applications').insert(application);
  if (error) throw error;
}

export async function applyAsAgent(_previous: FormState, formData: FormData): Promise<FormState> {
  const text = (key: string, max = 100) => String(formData.get(key) ?? '').trim().slice(0, max);

  // Hidden field that people never see; bots tend to fill it in
  if (text('website')) return { done: true, message: '', errors: {} };

  // The listed markets that were ticked, plus anything typed under "Other"
  const markets = formData.getAll('markets').map(String).filter((m) => MARKETS.includes(m));
  if (text('otherMarket')) markets.push(text('otherMarket'));

  const application = {
    name: text('name'),
    phone: text('phone', 30).replace(/[\s()-]/g, ''),
    email: text('email'),
    area: text('area'),
    markets,
    bicycle: text('bicycle'),
    experience: text('experience'),
    reason: text('reason', 1000),
    guarantor: text('guarantor'),
  };

  const errors: FormState['errors'] = {};
  if (application.name.length < 3) errors.name = 'Enter your full name.';
  if (!/^(\+?234|0)[789][01]\d{8}$/.test(application.phone)) errors.phone = 'Enter a Nigerian phone number, like 0803 123 4567.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(application.email)) errors.email = 'Enter a valid email address.';
  if (!application.area) errors.area = 'Tell us where you live.';
  if (!markets.length) errors.markets = 'Choose at least one market.';
  if (!YES_NO.includes(application.bicycle)) errors.bicycle = 'Choose yes or no.';
  if (!YES_NO.includes(application.experience)) errors.experience = 'Choose yes or no.';
  if (!application.reason) errors.reason = 'Tell us why you want to join.';
  if (!YES_NO.includes(application.guarantor)) errors.guarantor = 'Choose yes or no.';
  if (!formData.get('consent')) errors.consent = 'Please confirm before applying.';

  if (Object.keys(errors).length) return { done: false, message: 'Please fix the highlighted fields.', errors };

  try {
    await save(application);
  } catch (error) {
    console.error('Could not save agent application', error);
    return { done: false, message: 'We could not save your application. Please try again.', errors: {} };
  }

  return { done: true, message: '', errors: {} };
}
