import * as THREE from 'three';

class BuoyantForce {
    constructor(densityOfWater, gravity) {
        this.densityOfWater = densityOfWater; // density of water in kg/m^3
        this.gravity = gravity; // gravity in m/s^2
    }

    calculateVolumeSubmerged(totalMass, maxLoadCapacity, boatVolume) {
        if (totalMass <= 0 || maxLoadCapacity <= 0 || boatVolume <= 0) {
            throw new Error("Total mass, max load capacity, and boat volume must be greater than zero.");
        }

        if (totalMass <= maxLoadCapacity) {
            const volumeSubmerged = totalMass / this.densityOfWater;
            return volumeSubmerged;
        } else {
            return boatVolume;
        }
    }

    calculateBuoyantForce(totalMass, maxLoadCapacity, boatVolume) {
        const volumeSubmerged = this.calculateVolumeSubmerged(totalMass, maxLoadCapacity, boatVolume);
        const forceMagnitude = this.densityOfWater * this.gravity * volumeSubmerged;
        return new THREE.Vector3(0, forceMagnitude, 0); // Buoyant force is upward
    }
}

export default BuoyantForce;
