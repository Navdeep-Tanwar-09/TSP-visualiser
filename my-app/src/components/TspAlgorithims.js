// Contains TSP algorithms 

// Dynamic Programming TSP using Held-Karp algorithm
// Formula: C(S,j) = min{C(S−{j},i) + d(i,j)} where i ∈ S and i≠j
export const BruteForceTSP = (resetBestTour, numNodes, adjacencyMatrix, setBestTour, setBestWeight) => {
    resetBestTour();
    
    if (numNodes < 2) {
        setBestTour([]);
        setBestWeight(0);
        return 0;
    }

    // Convert adjacency matrix to 2D array for easier access
    // Treat 99999 as obstacle (infinite distance)
    const OBSTACLE = 99999;
    const dist = Array(numNodes).fill(null).map(() => Array(numNodes).fill(Infinity));
    
    for (let i = 0; i < numNodes; i++) {
        for (let j = 0; j < numNodes; j++) {
            if (i === j) {
                dist[i][j] = 0;
            } else if (adjacencyMatrix[`${i}-${j}`] !== undefined) {
                const edgeWeight = adjacencyMatrix[`${i}-${j}`];
                // If edge weight is 99999, treat it as an obstacle (infinite distance)
                dist[i][j] = (edgeWeight === OBSTACLE) ? Infinity : edgeWeight;
            }
        }
    }

    console.log('Distance matrix for', numNodes, 'nodes:');
    console.log(dist);

    // Let the DP algorithm handle obstacle detection naturally
    // If no valid tour exists, it will return "No Solution" at the end

    // DP table: dp[mask][i] = minimum cost to visit all cities in mask ending at city i
    // mask is a bitmask representing the set of visited cities
    const dp = Array(1 << numNodes).fill(null).map(() => Array(numNodes).fill(Infinity));
    const parent = Array(1 << numNodes).fill(null).map(() => Array(numNodes).fill(-1));

    // Base case: start from city 0
    dp[1][0] = 0; // mask = 1 (only city 0 visited), ending at city 0

    // Fill the DP table
    for (let mask = 1; mask < (1 << numNodes); mask++) {
        for (let u = 0; u < numNodes; u++) {
            if ((mask & (1 << u)) === 0) continue; // city u not in current set
            if (dp[mask][u] === Infinity) continue;

            for (let v = 0; v < numNodes; v++) {
                if (u === v) continue;
                if ((mask & (1 << v)) !== 0) continue; // city v already visited
                if (dist[u][v] === Infinity) continue; // Skip obstacles

                const newMask = mask | (1 << v);
                const newCost = dp[mask][u] + dist[u][v];

                if (newCost < dp[newMask][v]) {
                    dp[newMask][v] = newCost;
                    parent[newMask][v] = u;
                }
            }
        }
    }

    // Find the minimum cost tour that visits all cities and returns to start
    const allVisited = (1 << numNodes) - 1; // All bits set
    let minCost = Infinity;
    let lastCity = -1;

    for (let i = 1; i < numNodes; i++) {
        if (dp[allVisited][i] === Infinity) continue; // Skip if no path to this city
        if (dist[i][0] === Infinity) continue; // Skip if no path back to start
        
        const totalCost = dp[allVisited][i] + dist[i][0];
        if (totalCost < minCost) {
            minCost = totalCost;
            lastCity = i;
        }
    }

    // Check if a valid tour was found
    if (minCost === Infinity || lastCity === -1) {
        setBestTour([]);
        setBestWeight("No Solution");
        return "No Solution";
    }

    // Reconstruct the tour starting from city 0
    const tour = [0]; // Always start with city 0
    let currentMask = allVisited;
    let currentCity = lastCity;

    console.log('Starting tour reconstruction from city:', lastCity);
    console.log('Minimum cost found:', minCost);

    // Trace back through the parent table
    while (currentCity !== -1 && currentCity !== 0) {
        console.log(`Adding city ${currentCity} to tour, parent was ${parent[currentMask][currentCity]}`);
        tour.push(currentCity);
        const prevCity = parent[currentMask][currentCity];
        currentMask ^= (1 << currentCity); // Remove current city from mask
        currentCity = prevCity;
    }

    console.log('Raw tour (before reversing):', tour);

    // Reverse the tour (except the first element) since we built it backwards
    const finalTour = [0].concat(tour.slice(1).reverse());
    
    // Add starting city at the end to complete the cycle
    finalTour.push(0);

    console.log('Final tour:', finalTour);
    console.log('Final tour in UI format:', finalTour.map(x => x + 1));

    // Create visualization steps (show complete tour progression)
    const tourSteps = [];
    
    // Add each step of the tour construction
    for (let i = 1; i <= finalTour.length; i++) {
        tourSteps.push(finalTour.slice(0, i));
    }
    
    console.log('Tour steps for visualization:', tourSteps);

    // Set the results
    setBestTour(tourSteps);
    setBestWeight(minCost);

    return minCost;
};

