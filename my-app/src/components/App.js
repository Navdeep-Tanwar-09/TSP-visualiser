import React, { useState } from 'react';
import '../utils/App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import Graph from './Graph';

// Root of the application
function App() {

  // Stores instance of the graph - start with a simple 4-node example
  const [numNodes, setNumNodes] = useState(4); 
  const [adjacencyMatrix, setAdjacencyMatrix] = useState({
    "0-1": 10, "1-0": 10,
    "0-2": 15, "2-0": 15, 
    "0-3": 20, "3-0": 20,
    "1-2": 35, "2-1": 35,
    "1-3": 25, "3-1": 25,
    "2-3": 30, "3-2": 30
  }); 

  // Stores the best tour and its weight found by the TSP algorithm
  const [bestTour, setBestTour] = useState([]);
  const [bestWeight, setBestWeight] = useState(Number.MAX_VALUE);

  // Stores the intermediate steps of the TSP algorithm
  const [stepNum, setStepNum] = useState(0); 
  const [steps, setSteps] = useState([]);
  const [presentTour, setPresentTour] = useState(false);

  // Keeps track of the edges considered by the TSP algorithm
  const [altSteps, setAltSteps] = useState([]);
  const [consideredStep, setConsideredSteps] = useState([]);

  // Keeps track if we sould show or hide adj matrix on screen
  const [showAdjacencyMatrix, setShowAdjacencyMatrix] = useState(false);

  // Keep track of christodies algorithm
  const [christofidesAlgorithim, setChristofidesAlgorithim] = useState(false);
  const [christofidesStepNum, setChristofidesStepNum] = useState(0);

  // Interactive mode states
  const [interactiveMode, setInteractiveMode] = useState(false);

  // Degree dictionary
  const [degreeDict, setDegreeDict] = useState({});

  return (
    <div className="App ">

      {/* Consists of the graph and the adjacency matrix */}
      <Graph 
        numNodes={numNodes} 
        setNumNodes={setNumNodes} 
        adjacencyMatrix={adjacencyMatrix} 
        setAdjacencyMatrix={setAdjacencyMatrix} 
        bestTour={bestTour}
        setBestTour={setBestTour}
        bestWeight={bestWeight}
        setBestWeight={setBestWeight}
        stepNum={stepNum}
        setStepNum={setStepNum}
        steps={steps}
        setSteps={setSteps}
        altSteps={altSteps}
        setAltSteps={setAltSteps}
        presentTour={presentTour}
        setPresentTour={setPresentTour}
        consideredStep={consideredStep}
        setConsideredSteps={setConsideredSteps}
        showAdjacencyMatrix={showAdjacencyMatrix}
        setShowAdjacencyMatrix={setShowAdjacencyMatrix}
        christofidesAlgorithim={christofidesAlgorithim}
        setChristofidesAlgorithim={setChristofidesAlgorithim}
        christofidesStepNum={christofidesStepNum}
        setChristofidesStepNum={setChristofidesStepNum}
        interactiveMode={interactiveMode}
        setInteractiveMode={setInteractiveMode}
        degreeDict={degreeDict}
        setDegreeDict={setDegreeDict}
      />
    </div>
  );
}

export default App;
