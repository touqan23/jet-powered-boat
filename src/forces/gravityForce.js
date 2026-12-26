import * as THREE from 'three'; 
 
class GravityForce { 
    constructor(gravity) { 
        this.gravity = gravity; // gravity in m/s^2 
    } 
 
    calculateGravityForce(m) { 
        if (m <= 0) { 
            throw new Error("The mass of the object must be greater than zero."); 
        } 
 
        const forceMagnitude =  m * this.gravity; 
        return new THREE.Vector3(0, -forceMagnitude, 0); // Gravitational force is downward 
    } 
} 
 
export default GravityForce;