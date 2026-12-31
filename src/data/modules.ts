import { MODULES_PART_1 } from './modulesPart1';
import { MODULES_PART_2 } from './modulesPart2';
import type { ModuleData } from './modulesTypes';

export const MODULES: ModuleData[] = [...MODULES_PART_1, ...MODULES_PART_2];
export type { ModuleData, SimulationKind } from './modulesTypes';
