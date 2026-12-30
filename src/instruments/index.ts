import { f1 } from '@/instruments/drawings/f1';
import { forgegpt } from '@/instruments/drawings/forgegpt';
import { inference } from '@/instruments/drawings/inference';
import { paypulse } from '@/instruments/drawings/paypulse';
import { productiq } from '@/instruments/drawings/productiq';
import { ragent } from '@/instruments/drawings/ragent';
import { routing } from '@/instruments/drawings/routing';
import { tenderlens } from '@/instruments/drawings/tenderlens';
import type { InstrumentName } from '@/instruments/names';
import type { Drawing } from '@/instruments/pen';

export { mountDrawing } from '@/instruments/mount';

export const drawings: Record<InstrumentName, Drawing> = { tenderlens, ragent, productiq, forgegpt, routing, inference, paypulse, f1 };
