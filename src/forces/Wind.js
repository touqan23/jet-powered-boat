import * as THREE from 'three';

class Wind {
    constructor(Roe) {
        this.Roe = Roe;
    }

    calculateWind(theta, Vwind,Ablown) {
        const Fwind = this.Roe * Ablown * Vwind;
        const fx = Fwind * Math.cos(theta);
        const fz = Fwind * Math.sin(theta);

        return new THREE.Vector3(fx, 0, fz);
    }
}

export default Wind;
