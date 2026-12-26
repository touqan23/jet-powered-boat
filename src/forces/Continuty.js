
import * as THREE from 'three';
class Continuity {
    constructor(Ain, Vin, Aout, maxVout = 300) {
        this.Ain = Ain;
        this.Vin = Vin;
        this.Aout = Aout;
        this.maxVout = maxVout;
    }

    calculateVout() {
        let Vout = this.Ain * this.Vin / this.Aout;
        if (Vout > this.maxVout) {
            console.warn(`Vout (${Vout}) exceeds maximum value (${this.maxVout}). Capping Vout.`);
            Vout = this.maxVout;
        }
          return Vout; 
    }

    updateVin(Vout) {
        this.Vin = Vout;
    }
}

export default Continuity;
