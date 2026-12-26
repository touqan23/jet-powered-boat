import * as THREE from 'three';

class DragForce {
    constructor(dragCoefficient, densityOfFluid, referenceArea) {
        this.dragCoefficient = dragCoefficient; // Drag coefficient (dimensionless)   
        this.densityOfFluid = densityOfFluid; // Density of the fluid in kg/m^3
        this.referenceArea = referenceArea; // Cross-sectional area of the boat in m^2   
    }

    calculateDragForce(velocity) {
        const speed = velocity.length(); // Magnitude of the velocity vector        
        const forceMagnitude = 0.5 * this.dragCoefficient * this.densityOfFluid * this.referenceArea * speed * speed;
        const dragDirection = velocity.clone().normalize().negate(); // Direction of the drag force is opposite to the velocity      
        const dragForce = dragDirection.multiplyScalar(forceMagnitude);
        return dragForce;
    }
}

export default DragForce;
