// Simple test for TSP algorithm
function testTSPAlgorithm() {
    console.log("Testing TSP Algorithm with obstacles...");
    
    // Test case 1: Simple 3-node graph without obstacles
    const adjacencyMatrix1 = {
        "0-1": 10,
        "1-0": 10,
        "0-2": 15,
        "2-0": 15,
        "1-2": 20,
        "2-1": 20
    };
    
    console.log("Test 1 - No obstacles:");
    console.log("Adjacency Matrix:", adjacencyMatrix1);
    
    // Test case 2: 3-node graph with obstacle
    const adjacencyMatrix2 = {
        "0-1": 10,
        "1-0": 10,
        "0-2": 99999, // Obstacle
        "2-0": 99999, // Obstacle
        "1-2": 20,
        "2-1": 20
    };
    
    console.log("Test 2 - With obstacle between nodes 0 and 2:");
    console.log("Adjacency Matrix:", adjacencyMatrix2);
    
    // Test case 3: Completely disconnected graph
    const adjacencyMatrix3 = {
        "0-1": 99999, // All obstacles
        "1-0": 99999,
        "0-2": 99999,
        "2-0": 99999,
        "1-2": 99999,
        "2-1": 99999
    };
    
    console.log("Test 3 - All obstacles (should return No Solution):");
    console.log("Adjacency Matrix:", adjacencyMatrix3);
}

// Run the test
testTSPAlgorithm();