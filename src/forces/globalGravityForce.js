class GlobalGravityForce {
    constructor(G, M, r) {
        this.G = G; // Gravitational constant in N(m^2/kg^2)
        this.M = M; // Mass of the Earth in kg
        this.r = r; // Average radius of the Earth in meters
    }

    calculateGravity() {
        // Calculate gravitational acceleration g
        const g = (this.G * this.M) / (this.r * this.r);
        return g;
    }
}

export default GlobalGravityForce;