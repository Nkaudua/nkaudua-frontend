export const TRANSPORT = ['On foot', 'Bicycle', 'Motorcycle', 'Keke', 'Car'];
export const AVAILABILITY = ['Full time', 'Part time (weekdays)', 'Weekends only'];

export interface FormState {
  done: boolean;
  message: string;
  errors: Partial<Record<'name' | 'phone' | 'email' | 'area' | 'markets' | 'transport' | 'availability' | 'consent', string>>;
}

export const INITIAL_STATE: FormState = { done: false, message: '', errors: {} };
