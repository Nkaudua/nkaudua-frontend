export const MARKETS = ['Akpanandem', 'Itam Market', 'Udua Ebod', 'Anua Market'];
export const YES_NO = ['Yes', 'No'];

export interface FormState {
  done: boolean;
  message: string;
  errors: Partial<Record<'name' | 'phone' | 'email' | 'area' | 'markets' | 'bicycle' | 'experience' | 'reason' | 'guarantor' | 'consent', string>>;
}

export const INITIAL_STATE: FormState = { done: false, message: '', errors: {} };
