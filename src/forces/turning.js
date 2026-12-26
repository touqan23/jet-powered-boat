import * as THREE from 'three';

export default class Turning {
    constructor(maxRudderAngle, turnSpeed) {
        this.maxRudderAngle = maxRudderAngle; // Maximum rudder angle (radians)
        this.turnSpeed = turnSpeed; // Speed at which the boat turns
        this.rudderAngle = 0; // Current rudder angle (radians)
    }

    setRudderAngle(angle) {
        this.rudderAngle = THREE.MathUtils.clamp(angle, -this.maxRudderAngle, this.maxRudderAngle);
        console.log(`Set Rudder Angle: ${this.rudderAngle}`); // Debug log
    }

    update(boat, deltaTime) {
        if (boat.velocity.z !== 0) {
            // Calculate the turning rate
            const turnRate = this.rudderAngle * this.turnSpeed;
            boat.rotation.y += turnRate * deltaTime;

            // Update the boat's position based on the current heading
            const direction = new THREE.Vector3(
                Math.sin(boat.rotation.y),
                0,
                Math.cos(boat.rotation.y)
            );
            boat.position.add(direction.multiplyScalar(boat.velocity.z * deltaTime));

            // Debugging
            console.log(`Turning - Position: ${boat.position.toArray()}, Rotation: ${boat.rotation.y}, velocity: ${boat.velocity.z}, Rudder Angle: ${this.rudderAngle}, Turn Rate: ${turnRate}`);
        } else {
            console.log('Boat is not moving. velocity is 0.');
        }
    }
}
