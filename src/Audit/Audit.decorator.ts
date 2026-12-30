import { SetMetadata } from '@nestjs/common';

export const AUDIT_KEY = 'audit_action';

// Zet boven een endpoint om te laten vastleggen dat het is aangeroepen.
export const Audit = (action: string) => SetMetadata(AUDIT_KEY, action);