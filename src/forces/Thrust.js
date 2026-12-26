// import * as THREE from 'three';

// class Thrust {
//     constructor(massFlowRate) {  // Mass flow rate per second (kg/s)
//         this.massFlowRate = massFlowRate;
//     }

//     // This function now allows for thrust in any direction
//     calculateThrust(Vout, Vin, direction = new THREE.Vector3(1, 0, 0)) {
//         let thrustMagnitude = this.massFlowRate * (Vout - Vin);  // Calculate the magnitude of thrust
//         // Return a thrust vector in the specified direction
//         return direction.clone().multiplyScalar(thrustMagnitude);
//     }
// }

// export default Thrust;


import * as THREE from 'three';

class Thrust {
    constructor(massOfWater) {
        this.massOfWater = massOfWater;
    }

    calculateThrust(Vout,Vin) {
        let T = this.massOfWater*(Vout-Vin);
        
       
        return new THREE.Vector3(T, 0, 0); 
    }
}

export default Thrust;
