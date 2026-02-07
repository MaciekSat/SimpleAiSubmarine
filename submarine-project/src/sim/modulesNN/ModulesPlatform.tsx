import { ScrubberNN } from './ScrubberNN.tsx';

export class ModulesPlatform {
    modules: Array<ScrubberNN> = [];

    // inputs: oxygen, co2, maxCrew, scrubberState, scrubberEfficiency, depth, energy
    scrubberNN: ScrubberNN;

    constructor() {
        this.scrubberNN = new ScrubberNN([0, 0, 0, 0, 0, 0, 0]);
        this.modules.push(this.scrubberNN);
    }

    updateModulesNN() {
        for (const module of this.modules) {
            module.runTraining([0, 0, 0, 0, 0, 0, 0]);
        }
    }
}
