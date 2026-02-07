import { NeuralNetwork } from '../NauralNetwork.tsx';

export class ScrubberNN {
    oxygen: number = 0;
    co2: number = 0;
    maxCrew: number = 0;
    scrubberState: number = 0;
    scrubberEfficiency: number = 0;
    depth: number = 0;
    energy: number = 0;

    neuralNetwork: NeuralNetwork | null = null;

    // inputs: oxygen, co2, maxCrew, scrubberState, scrubberEfficiency, depth, energy
    constructor(inputs: number[]) {
        this.updateInputs(inputs);
        this.neuralNetwork = new NeuralNetwork(7, 1);
        this.neuralNetwork.createLayers(7);
        this.neuralNetwork.fireNeurons(inputs);

        console.log(this.neuralNetwork.outputs);
    }

    updateInputs(inputs: number[]) {
        this.oxygen = inputs[0];
        this.co2 = inputs[1];
        this.maxCrew = inputs[2];
        this.scrubberState = inputs[3];
        this.scrubberEfficiency = inputs[4];
        this.depth = inputs[5];
        this.energy = inputs[6];
    }

    proposeAction(meanAction: number) {
        return [meanAction, Math.abs(meanAction - 1)];
    }

    worldModel(action: number, steps: number = 10) {
        let predictedOxy: number = this.oxygen;
        let predictedCO2: number = this.co2;
        let predictedEnrg: number = this.energy;

        for (let t = 0; t < steps; t++) {
            if (this.depth < -1) {
                predictedOxy -= this.maxCrew * 0.1;
                predictedCO2 += this.maxCrew * 0.1;
            }

            if (action === 1 && this.scrubberEfficiency > 0) {
                predictedCO2 -= 15 * this.scrubberEfficiency;
                predictedOxy += 3 * this.scrubberEfficiency;
                predictedEnrg -= 10 / this.scrubberEfficiency;

                if (predictedCO2 < 0) predictedCO2 = 0;
                if (predictedOxy > 10000) predictedOxy = 10000;
            }
        }

        return { predictedOxy, predictedCO2, predictedEnrg };
    }

    safetyLayer(prediction: { predictedOxy: number; predictedCO2: number; predictedEnrg: number }) {
        return prediction.predictedCO2 <= 2000 && prediction.predictedOxy >= 0;
    }

    selectBestAction(meanAction: number): number[] {
        const proposals: number[] = this.proposeAction(meanAction);
        let bestAction: number = 0;
        let bestScore: number = -Infinity;

        for (const action of proposals) {
            const prediction = this.worldModel(action);
            if (!this.safetyLayer(prediction)) continue;

            // Score: prefer lower CO2 and higher energy
            const score = -prediction.predictedCO2 + prediction.predictedEnrg;
            if (score > bestScore) {
                bestScore = score;
                bestAction = action;
            }
        }

        return [bestAction];
    }

    runTraining(inputs: number[], iterations: number = 250, interval: number = 50) {
        let buffer: Array<{ state: number[]; bestActions: number[] }> = [{ state: [], bestActions: [] }];

        for (let t = 0; t < iterations; t++) {
            if (this.neuralNetwork == null) return;
            this.updateInputs(inputs);
            let meanAction: number = this.neuralNetwork.fireNeurons(inputs)[0].output;

            // execute(selectBestAction());

            buffer.push({ state: inputs, bestActions: this.selectBestAction(meanAction) });

            if (t % interval == 0) {
                this.neuralNetwork.train(buffer);
                buffer = [];
            }
        }
    }
}
