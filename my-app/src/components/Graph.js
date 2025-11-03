// Graph.js

import React from "react";

// External imports
import "react-toggle/style.css";
import "../utils/Graph.css";
import Tooltip from '@mui/material/Tooltip';
import { generateNodeCoordinates, renderCustomNode } from "../utils/GraphUtil";
import { GiPerspectiveDiceSixFacesRandom } from "react-icons/gi";
import { FaSave, FaDownload, FaSquare ,FaPlay, FaPause, FaStepForward, FaStepBackward, FaFastForward , FaPlus, FaMinus, FaEraser, FaSync, FaEye, FaRandom , FaRuler , FaRegHandPointLeft, FaFastBackward} from 'react-icons/fa';
import { IoIosCheckmarkCircle } from "react-icons/io";
import { BiSolidError } from "react-icons/bi";
import { FaPersonHiking } from "react-icons/fa6";
import { AiTwotoneExperiment } from "react-icons/ai";
import { useState , useEffect, useCallback } from "react";
import { motion } from "framer-motion";

import Toggle from 'react-toggle';

// Internal imports
import {calculateTextAttributes, generateTextJSX, functionName, findMatchingEdges, edgesAreEqual} from "../utils/GraphUtil";
import { BruteForceTSP } from "./TspAlgorithims";
import presetGraphs from '../utils/preset_graphs.json';



// Represents the graph and its adjacency matrix
function Graph ({numNodes, setNumNodes, adjacencyMatrix, setAdjacencyMatrix, bestTour, setBestTour, bestWeight, setBestWeight , stepNum, setStepNum , steps, setSteps , altSteps, setAltSteps , presentTour, setPresentTour , consideredStep, setConsideredSteps, showAdjacencyMatrix, setShowAdjacencyMatrix , christofidesAlgorithim, setChristofidesAlgorithim, setChristofidesStepNum, christofidesStepNum , interactiveMode, setInteractiveMode}) {

    // States to handel graph visualisation
    const [algo, setAlgo] = useState("Select Algorithm");
    const [stop, setStop] = useState(true);
    const [clickedNode, setClickedNode] = useState(null);
    const [clickedEdge, setClickedEdge] = useState(null);
    const [beginInteractiveMode, setBeginInteractiveMode] = useState(false);
    const [beginVisualisationMode, setBeginVisualisationMode] = useState(false);


    // States to handel the Christofides algorithim interactive mode
  // Christofides-specific states removed (not used in DP mode)
  const [oddDegreeVerticies] = useState([]);
    
    const [eularianTour, setEularianTour] = useState([]);
    const [hamiltonianTour, setHamiltonianTour] = useState([]);
    const [expectingInput, setExpectingInput] = useState(false);
  // Removed unused Christofides inputs/state to satisfy linter

    // Error handeling
    const [errorAlertVisible, setErrorAlertVisible] = useState(false);
    const [errorAlertMessage, setErrorAlertMessage] = useState('');
    const [errorAlertTimeout, setErrorAlertTimeout] = useState(null); // State for managing timeout ID

    // Function to show error alert
    const showErrorAlert = useCallback((errorMessage) => {
      setErrorAlertMessage(errorMessage);
      setErrorAlertVisible(true);
      clearTimeout(errorAlertTimeout); 
      setErrorAlertTimeout(setTimeout(() => {
        setErrorAlertVisible(false);
      }, 4000)); // Hides the alert after 5 seconds
    }, [errorAlertTimeout]);


    useEffect(() => {
      if (clickedEdge) {
        setTimeout(() => {
          setClickedEdge(null);
        }, 1);
      }
    }, [clickedEdge]);

    useEffect(() => {
      if (clickedNode) {
        setTimeout(() => {
          setClickedNode(null);
        }, 1);
      }
    }, [clickedNode]);




    // Function to restart states
    const resetBestTour = () => {
      setBestTour([]);
      setBestWeight(Number.MAX_VALUE);
      setSteps([]);
      setStepNum(0);
      setPresentTour(false);
      setConsideredSteps([]);
      setAltSteps([]);
      setChristofidesAlgorithim(false);
      setChristofidesStepNum(0);
      setClickedNode(null);
      setExpectingInput(false);
  // Removed unused Christofides state resets
      setStop(true);
      setEularianTour([]);
      setHamiltonianTour([]);


    }




  


      const generateAdjacencyMatrix = () => {
        const newMatrix = Array.from({ length: numNodes }, () =>
            Array(numNodes).fill(0)); // Initialize all to 0
    
        for (const [edge, weight] of Object.entries(adjacencyMatrix)) {
            const [node1, node2] = edge.split('-').map(Number);
            if (newMatrix[node1] && newMatrix[node2]) {
                newMatrix[node1][node2] = isFinite(weight) ? weight : 0;
                newMatrix[node2][node1] = isFinite(weight) ? weight : 0;
            }
        }
        return newMatrix;
    };
    

    // ------------ Graph creation functions ------------
    const addNode = () => {
      resetBestTour();
      setNumNodes(numNodes + 1);
    };
  
    const removeNode = () => {
      if (numNodes > 0) {
        resetBestTour();
        setNumNodes(numNodes - 1);
        const newAdjacencyMatrix = { ...adjacencyMatrix };
        for (const key in newAdjacencyMatrix) {
          const [node1, node2] = key.split('-').map(Number);
          if (node1 === numNodes - 1 || node2 === numNodes - 1) {
            delete newAdjacencyMatrix[key];
          }
        }
        setAdjacencyMatrix(newAdjacencyMatrix);
      }
    };
  
    const resetGraph = () => {
      resetBestTour();
      setNumNodes(0);
      setAdjacencyMatrix({});
    };
  
    const clearWeights = () => {
      // make every edge inside the adjacency matrix 0 for every edge
      const newWeights = { ...adjacencyMatrix };
      for (let i = 0; i < numNodes; i++) {
        for (let j = 0; j < numNodes; j++) {
          if (i !== j) {
            newWeights[`${i}-${j}`] = 0;
          }
        }
      }
      setAdjacencyMatrix(newWeights);
      

      resetBestTour();

      setInteractiveMode(false);
    };

    const saveGraph = () => {
      const graph = {
        numNodes,
        adjacencyMatrix
      };
      const json = JSON.stringify(graph);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "graph.json";
      a.click();
    };
  
    const loadGraph = () => {
      const input = document.createElement("input");
      input.type = "file";
      input.onchange = (e) => {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.readAsText(file, "UTF-8");
        reader.onload = (readerEvent) => {
          resetBestTour();
          const content = readerEvent.target.result;
          const graph = JSON.parse(content);
          setNumNodes(graph.numNodes);
          setAdjacencyMatrix(graph.adjacencyMatrix);
        };
      };
      input.click();
    };

    // imports preset graphs from preset_graphs.json
    const randomPresetGraph = () => {
      resetBestTour();
      const randomIndex = Math.floor(Math.random() * presetGraphs.length);
      const randomGraph = presetGraphs[randomIndex];
      setNumNodes(randomGraph.numNodes);
      setAdjacencyMatrix(randomGraph.adjacencyMatrix);
    };
    
    // Function to update edge weight in the adjacency matrix
    const updateEdgeWeight = (node1, node2, weight) => {
      resetBestTour();
      const newWeights = { ...adjacencyMatrix }; 
      newWeights[`${node1}-${node2}`] = Number(weight);
      newWeights[`${node2}-${node1}`] = Number(weight); // Symmetrically assign weight
      if (weight === "") {
        newWeights[`${node1}-${node2}`] = 0;
        newWeights[`${node2}-${node1}`] = 0; 
      }
      setAdjacencyMatrix(newWeights);
    };

    // Automatically make the weights of any undefined edges in the adjacency matrix 0 using effect
    useEffect(() => {
      // Use functional update to avoid depending on adjacencyMatrix,
      // and fill any missing edges when node count changes
      setAdjacencyMatrix(prev => {
        const newWeights = { ...prev };
        for (let i = 0; i < numNodes; i++) {
          for (let j = 0; j < numNodes; j++) {
            if (i !== j && !newWeights[`${i}-${j}`]) {
              newWeights[`${i}-${j}`] = 0;
            }
          }
        }
        return newWeights;
      });
    }, [numNodes, setAdjacencyMatrix]);


    
    // Function to add random weights to the adjacency matrix without triangle inequality
    const generateRandomWeights = () => {
      resetBestTour();
      let newWeights = {};

      // Brute-force approach to ensure no triangle inequality
      while (true) {
          newWeights = generateWeights();
          if (!hasTriangleInequality(newWeights)) {
              break; // Found valid weights without triangle inequality
          }
      }

      setAdjacencyMatrix(newWeights);
    };

    // Generate random weights
    const generateWeights = () => {
      const weights = {};
      for (let i = 0; i < numNodes; i++) {
          for (let j = i + 1; j < numNodes; j++) {
              const weight = Math.floor(Math.random() * 50) + 1; // Generate a random weight between 1 and 20
              weights[`${i}-${j}`] = weight;
              weights[`${j}-${i}`] = weight; // Symmetrically assign weight
          }
      }
      return weights;
    };

    // Check for triangle inequality
    const hasTriangleInequality = (weights) => {
      for (const [edge1, weight1] of Object.entries(weights)) {
          const [i, j] = edge1.split('-').map(Number);
          for (const [edge2, weight2] of Object.entries(weights)) {
              const [j2, k] = edge2.split('-').map(Number);
              if (j === j2 && i !== k) {
                  const edge3 = `${i}-${k}`;
                  const weight3 = weights[edge3] || weights[`${k}-${i}`];
                  if (weight3 && (weight1 + weight2 <= weight3 || weight1 + weight3 <= weight2 || weight2 + weight3 <= weight1)) {
                      return true; // Triangle inequality violated
                  }
              }
          }
      }
      return false; // No triangle inequality found
    };

    const showAdjMatrix = () => {
      setShowAdjacencyMatrix(!showAdjacencyMatrix);
    };

    // Function to return the component that renders the adjacency matrix
    const renderAdjacencyMatrix = () => {
      
      const adjacencyMatrix = generateAdjacencyMatrix()
      

      let percent = (stepNum / bestTour.length) * 100;
      if (interactiveMode && algo === "Christofides") {
        percent = (christofidesStepNum / bestTour.length) * 100;
      }


      return (
          showAdjacencyMatrix ? (
          <>
          <div className="table-responsive" data-testid="distance-matrix">
              <table id="adjMatrix" className="table  table-sm adjacency-matrix">
                  <thead>
                      <tr>
                          <th>Node</th>
                          {[...Array(numNodes).keys()].map((node) => (
                              <th key={node}>{node + 1}</th>
                          ))}
                      </tr>
                  </thead>
                  <tbody>
                    
                      {adjacencyMatrix.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                              <td>{rowIndex + 1}</td>
                              {row.map((weight, columnIndex) => (
                                  <td key={columnIndex}>
                                      {columnIndex === rowIndex ? (
                                           <div className="bg-secondary rounded bg-dark " style={{ width: '100%', height: '100%' }}></div> // Gray box for the node itself
                                      ) : (
                                              <input
                                                  className="form-control form-control-sm"
                                                  inputMode="numeric" 
                                                  id={`${rowIndex}-${columnIndex}`}
                                                  placeholder='0'
                                                  value={weight || ''}
                                                  onChange={(e) => {
                                                      updateEdgeWeight(rowIndex, columnIndex, e.target.value)
                                                  }
                                           
                                                  }
                                              />
                                          )}
                                  </td>
                              ))}
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
          <button onClick={() => showAdjMatrix()} className="btn btn-outline-dark btn-sm"> <IoIosCheckmarkCircle /> Done </button>
          </>
      ) : <div>  

          {
            <div>
              {errorAlertVisible && (
                <div className="alert alert-danger d-flex align-items-center" role="alert">
                  <span className="fw-bold">
                  <BiSolidError className="pr-5" /> 
                  {" " + errorAlertMessage}
                  </span>
                </div>
              )}
              {interactiveMode ? (
              <div className="alert alert-warning d-flex align-items-center " role="alert">
                  <span className="fw-bold"> <AiTwotoneExperiment /> Interactive mode</span>
              </div>
              ) : ( 
                <div className="alert alert-warning d-flex align-items-center " role="alert">
                  <span className="fw-bold"> <FaEye />    Visualisation mode</span>
                </div>

               )}

                {algo !== "Select Algorithm" ? (
                    <div>

                        <div className="alert alert-info d-flex align-items-cente" role="alert">
                        <span className="fw-bold">{algo} Algorithm</span>
                        </div>

                        <div className="key">
                        <div className="progress mb-4">
                          <div
                            className="progress-bar progress-bar-striped bg-info "
                            role="progressbar"
                            style={{ width: `${percent}%` }}
                            aria-valuenow={percent}
                            aria-valuemin="0"
                            aria-valuemax="100"
                          ></div>
                        </div>
                            <h5>Key:</h5>
                            <ul className="list-group">
                                {algo === "Dynamic Programming TSP" && (
                                    <>
                                        <li className="algorithm">
                                            <FaSquare className="icon" style={{ color: '#ff8a27' }} />
                                            <span className="badge bg-primary"></span> Current Tour {(presentTour === false ) ? <FaRegHandPointLeft /> : null}
                                        </li>
                                        <li className="algorithm">
                                            <FaSquare className="icon" style={{ color: '#ff0000' }} />
                                            <span className="badge bg-primary"></span> Final Tour {(presentTour === true ) ? <FaRegHandPointLeft /> : null}
                                        </li>
                                    </>
                                )}

                            </ul>                       
                        </div>

                    </div>
                ) : (
                    <div>
                      <div className="alert alert-primary text-left" role="alert">
                          <h4>Instructions:</h4> 
                          <p className="text-left d-flex justify-content-start">1) Create the graph and assign weights.</p>
                          <p className="text-left d-flex justify-content-start">2) Select the Dynamic Programming TSP algorithm for visualization.</p>
                          <p className="text-left d-flex justify-content-start">3) <strong>Obstacles:</strong> Use weight <code>99999</code> to create obstacles between nodes.</p>
                          <p className="text-left d-flex justify-content-start">4) The algorithm will find the shortest path avoiding obstacles, or show "No Solution" if impossible.</p>
                          <p>You can use the preset graphs or create your own with obstacles.</p>
                      </div>
                    </div>
                )}
            </div>
        }
      </div>
      );
    };

    const showWeight = (e, node1, node2) => {
      // const weight = adjacencyMatrix[`${node1}-${node2}`];
      return;
    }
    
    const showWeightedEdges = (e, node1, node2) => {
      showWeight(e, node1, node2);
    }
  
    const showUnweightedEdges = (e, node1, node2) => {
      showWeight(e, node1, node2);
    }
  
    // When clicking an edge in the graph, select the adjacnecy matrix input
    const SelectAdjMatrix = (e, node1, node2) => {
      // Adj matrix not shown if interactive mode is on
      if (interactiveMode) {
        setClickedEdge([node1, node2]);
        setShowAdjacencyMatrix(false);
        return;
      }
      setShowAdjacencyMatrix(true);
      setTimeout(() => {
        const inputId = `${node1}-${node2}`;
        const inputElement = document.getElementById(inputId);
        if (inputElement) {
          setClickedEdge([node1, node2]);
          inputElement.focus(); // Focus on the input element
        }
      }, 1); 
    };




    
    // Move forwards in the TSP simulation
    const nextStep = useCallback(() => {
      if (stepNum < bestTour.length) {
        // Proceed to the next step in the visualization
        setPresentTour(false);
        setSteps(prevSteps => [...prevSteps, bestTour[stepNum]]);
        setStepNum(prevStepNum => prevStepNum + 1);
      } else {
        // On the last step, show the final tour (graph becomes red)
        if (!(steps.length === 0)) {
          setPresentTour(true);
        }
      }
    }, [stepNum, bestTour, steps, setPresentTour, setSteps, setStepNum]);
    
    // Move backwards in the TSP simulation
    const prevStep = () => {
      if (stepNum > 0) {
        setPresentTour(false);
        setSteps(steps.slice(0, -1));
        setStepNum(stepNum - 1);
      }
    };

    // Show the answer of the TSP simulation
    const fastForward = () => {
      if (algo !== "Select Algorithm") {
        setSteps(bestTour);
        setStepNum(bestTour.length);
        setPresentTour(true);
      }
    };

    // Restart the TSP simulation
    const restart = () => {
      setSteps([]);
      setStepNum(0);
      setPresentTour(false);
    };

    // Play the TSP simulation
    const play = () => {
      if (stepNum === bestTour.length) {
        restart();
      }
      setStop(!stop);
    };

    // Plays the TSP simulation
    useEffect(() => {
      if (!stop) {
        const interval = setInterval(() => {
          nextStep();
        }, 1000);
        return () => clearInterval(interval);
      }
    }, [stop, nextStep]);
    
    useEffect(() => {
      if (presentTour) {
        setStop(true);
      }
    }, [presentTour]);




    // Function to render nodes
    const renderNodes = () => {
      let nodeCoordinates = generateNodeCoordinates(numNodes);
      
      // Safety check: Don't render if nodeCoordinates is empty
      if (!nodeCoordinates || nodeCoordinates.length === 0) {
        return [];
      }
      
      const flattenedSteps = steps.flat(); // Flatten the steps array if it's 2D
      const flattendedLastStep = (christofidesAlgorithim && lastStep) ? lastStep.flat() : []; // Flatten the last step array if it's 2D

      const filteredNodes = nodeCoordinates.filter(node => node && typeof node.x !== 'undefined' && typeof node.y !== 'undefined');
      
      return filteredNodes.map((node, index) => {
  return renderCustomNode(node, index, (flattenedSteps.includes(index) || flattendedLastStep.includes(index))  , (steps[steps.length - 1] === index), presentTour , christofidesAlgorithim, christofidesStepNum, setClickedNode, interactiveMode , (oddDegreeVerticies.includes(index) && interactiveMode && christofidesStepNum===2));
      });
    };

   
    // Helper function to generate TSP algorithm handlers
    const generateTSPHandler = (tspAlgorithm) => {

      // time how long the algorithm takes to run
      return () => {
        setAlgo(functionName(tspAlgorithm));
        const result = tspAlgorithm(resetBestTour, numNodes, adjacencyMatrix, setBestTour, setBestWeight);

        // If no valid tour exists due to obstacles, show the result immediately
        if (result === "No Solution") {
          // Ensure visual state reflects final result without requiring any button clicks
          setSteps([]);
          setStepNum(0);
          setPresentTour(true);
        }

       
      };
    };

    // Prevent interactive mode for the Dynamic Programming TSP algorithm
    useEffect(() => {
      if (algo === "Dynamic Programming TSP") {
        setInteractiveMode(false);
      }
    }, [algo, setInteractiveMode]);


    // Interactive mode is not supported for Brute Force algorithm
    useEffect(() => {
      if (interactiveMode) {
        showErrorAlert("Interactive mode is not available for Dynamic Programming TSP algorithm");
        setInteractiveMode(false);
      }
    }, [interactiveMode, showErrorAlert, setInteractiveMode]);

    // Maintain the states that stores if viusalsaition or interaction is running
    useEffect(() => {
      if (!interactiveMode && stepNum >= 1 && !beginInteractiveMode) {
        setBeginInteractiveMode(false);
        setBeginVisualisationMode(true);
      }
      if (stepNum === 0 && !interactiveMode) {
        setBeginInteractiveMode(false);
        setBeginVisualisationMode(false);
      }
    }, [interactiveMode, stepNum, beginInteractiveMode]);

    useEffect(() => {
      setAlgo("Select Algorithm");
    }, [adjacencyMatrix, numNodes]);



    // Variables that will help us render the graph
    const nodeCoordinates = generateNodeCoordinates(numNodes);
    const AdjMatrix = generateAdjacencyMatrix();
    
    // Early return if nodeCoordinates is not properly initialized
    if (!nodeCoordinates || !Array.isArray(nodeCoordinates)) {
        return <div>Loading...</div>;
    }
    
    // Additional safety check: ensure all nodes in the array are valid
    const validNodeCoordinates = nodeCoordinates.filter(node => 
        node && typeof node.x !== 'undefined' && typeof node.y !== 'undefined'
    );
    
    // Helper function to safely get node coordinates
    const safeGetNode = (index) => {
        if (nodeCoordinates && nodeCoordinates[index] && 
            typeof nodeCoordinates[index].x !== 'undefined' && 
            typeof nodeCoordinates[index].y !== 'undefined') {
            return nodeCoordinates[index];
        }
        return null;
    };
    
    const lastStep = steps[steps.length - 1];
    const currentAltStep = altSteps[altSteps.length - 1];

    let edgesShown = [];

    // Generate the weights for the edges of the graph
    const textOverlays = [];
    if (validNodeCoordinates && validNodeCoordinates.length > 0) {
      validNodeCoordinates.forEach((node, index) => {
        // Safety check: ensure current node exists
        if (!node || typeof node.x === 'undefined' || typeof node.y === 'undefined') {
          return;
        }
        
        validNodeCoordinates.slice(index + 1).forEach((nextNode, nextIndex) => {
          // Safety check: ensure next node exists
          if (!nextNode || typeof nextNode.x === 'undefined' || typeof nextNode.y === 'undefined') {
            return;
          }
          
          const node1 = index;
          const node2 = index + nextIndex + 1;
          const result = AdjMatrix[node1][node2] === 0;
  
          if (!result) {
            textOverlays.push(generateTextJSX(node, nextNode, node1, node2, AdjMatrix, calculateTextAttributes(node1, node2, numNodes)));
          }
        });
      });
    }

    // No safety check needed here - let the component render normally

    // Render the graph and adjacency matrix
    return (
      <div className="Graph" data-testid="graph-container">


        {/* Top of page */}
        <div className="title-bar bg-dark p-3 px-4 d-flex justify-content-between">
          {/* Page Title */}
          <div>
            <h2 className="text-white fw-bold d-flex align-items-center justify-content-between">
              <FaPersonHiking className="me-2" />
              <span>TSP Algorithm Visualiser</span>
            </h2>
          </div>

          {/* Dropdown to select the algorithm */}
          <div>
            <div className="btn-group">
              <a className="btn btn-light dropdown-toggle" role="button" id="dropdownMenuLink" data-bs-toggle="dropdown" aria-expanded="false">
                <span className="fw-bold">Select Algorithim</span>
              </a>
              <ul className="dropdown-menu">
                
                <li><button type="button" onClick={generateTSPHandler(BruteForceTSP)} className={numNodes < 3 ||  numNodes > 9 ? "dropdown-item disabled" : "dropdown-item"}>Dynamic Programming TSP</button></li>
              </ul>
            </div>
  
            {/* Save and load buttons with icons */}
            <button className="btn btn-light mx-4" onClick={saveGraph}>
              <FaSave className="me-1" />
              <span className="fw-bold">Save</span>
            </button>
            <button className="btn btn-light" onClick={loadGraph} >
              <FaDownload className="me-1" />
              <span className="fw-bold">Load</span>
            </button>
          </div>
        </div>

        {/* Middle section */}
        <div className="container-fluid d-flex flex-column">
          <div className="row flex-grow-1">
         
          {/* Graph */}
          <div className="col-lg-8">
          <svg width="700" height="700">

          {/* Render connections between the nodes */}
          {nodeCoordinates && nodeCoordinates.length > 0 && nodeCoordinates.map((node, index) => {
            // Safety check: ensure current node exists
            if (!node || typeof node.x === 'undefined' || typeof node.y === 'undefined') {
              return null;
            }
            
            // Go through each node
            return (
              // For each node, find its connections to other nodes
              nodeCoordinates.slice(index + 1).map((nextNode, nextIndex) => {
                // Safety check: ensure next node exists
                if (!nextNode || typeof nextNode.x === 'undefined' || typeof nextNode.y === 'undefined') {
                  return null;
                }

                // Define the current node and the node it's connected to
                const node1 = index;
                const node2 = index + nextIndex + 1;
                const result = AdjMatrix[node1][node2] === 0; // Check if the value is not "NA"

                              
                return (
                  
                  // Check if node-node2 in the adjacency matrix has a value not "NA"
                  result ? (
                    <line
                      className="edge"
                      data-testid="line-undefined"
                      key={`${node1}-${node2}`} // Line with undefined weight
                      x1={node.x} 
                      y1={node.y} 
                      x2={nextNode.x} 
                      y2={nextNode.y} 
                      stroke= "black"
                      strokeOpacity="0.1"
                      strokeWidth="3"
                      onMouseMove={(e) => { showUnweightedEdges(e,node1,node2)}}
                      onClick = {(e) => { SelectAdjMatrix(e,node1,node2); }}
                    />
                  ) : (

                    // If numNodes bigger than 9, then show the weights USING tooltips
                    numNodes > 9 ? (
                      <Tooltip title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                      <line
                        className="edge"
                        data-testid="line-defined"
                        key={`${node1}-${node2}`} // Line with defined weight
                        x1={node.x}
                        y1={node.y}
                        x2={nextNode.x}
                        y2={nextNode.y}
                        stroke="black"
                        strokeOpacity="0.5"
                        strokeWidth="3"
                        onMouseMove={(e) => {
                          showWeightedEdges(e, node1, node2);
                        }}
                        onClick={(e) => {
                          SelectAdjMatrix(e, node1, node2);
                        }}
                      />
                    </Tooltip>
                    ) : (
                      <line
                        className="edge"
                        data-testid="line-defined"
                        key={`${node1}-${node2}`} // Line with defined weight
                        x1={node.x}
                        y1={node.y}
                        x2={nextNode.x}
                        y2={nextNode.y}
                        stroke="black"
                        strokeOpacity="0.5"
                        strokeWidth="3"
                        onMouseMove={(e) => {
                          showWeightedEdges(e, node1, node2);
                        }}
                        onClick={(e) => {
                          SelectAdjMatrix(e, node1, node2);
                        }}
                      />
                    )




      
                  ) // Show line differently if the value is "NA"
                );
                
              })
            );
          })}

          {/* Render all alternate connections, if it exists */}
          { currentAltStep && currentAltStep.map((altNode, index) => {
            const currentNode = steps[steps.length - 1]; // Get the current node
            
            // Safety check: ensure both nodes exist
            const currentNodeCoords = safeGetNode(currentNode);
            const altNodeCoords = safeGetNode(altNode);
            
            if (!currentNodeCoords || !altNodeCoords) {
              return null;
            }
            
            const x1 = currentNodeCoords.x;
            const y1 = currentNodeCoords.y;
            const x2 = altNodeCoords.x;
            const y2 = altNodeCoords.y;
            const color = "#30bbd1";
            
            
            
            return (
              numNodes > 9 ? (
                <Tooltip title={adjacencyMatrix[`${currentNode}-${altNode}`]} followCursor >
                <motion.line
                  className="edge"
                  data-testid="line-defined-algo"
                  key={`${currentNode}-${altNode}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeOpacity="0.5"
                  strokeWidth="4"
  
                  initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                  animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                  transition={{ duration: 0.45 , delay: 0.45 }} // Adjust the duration of the animation
                  
                  onMouseMove={(e) => { showWeightedEdges(e, currentNode, altNode) }}
                  onClick={(e) => { SelectAdjMatrix(e, currentNode, altNode); }}
                  // onMouseOut={(e) => { e.target.style.stroke = color; }}
                />
                </Tooltip>
              ) : (
                <motion.line
                className="edge"
                data-testid="line-defined-algo"
                key={`${currentNode}-${altNode}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeOpacity="0.5"
                strokeWidth="4"

                initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                transition={{ duration: 0.45 , delay: 0.45 }} // Adjust the duration of the animation
                
                onMouseMove={(e) => { showWeightedEdges(e, currentNode, altNode) }}
                onClick={(e) => { SelectAdjMatrix(e, currentNode, altNode); }}
                // onMouseOut={(e) => { e.target.style.stroke = color; }}
                />
                
              )

              

    
            );
        })}

          {/* Render the current / final TSP tour */}
          {/* There is a difference in rendering tours for each algorithim, for example nearest neighbor has the nodes inside the tour, while the other algorithms have the edges inside the tour */}
          {christofidesAlgorithim ? (
            
              lastStep && lastStep.map((node, index) => {
                  if (Array.isArray(node)) {
                      const node1 = node[0];
                      const node2 = node[1];

                      // Safety check: ensure both nodes exist
                      const node1Coords = safeGetNode(node1);
                      const node2Coords = safeGetNode(node2);
                      
                      if (!node1Coords || !node2Coords) {
                        return null;
                      }

                      const x1 = node1Coords.x;
                      const y1 = node1Coords.y;
                      const x2 = node2Coords.x;
                      const y2 = node2Coords.y;

                    
                      let mstEdges = [];
                      let matchingEdges = [];
                      if  (steps[0]){
                        mstEdges = steps[0];
                      }
                      if (steps[1]){
                        matchingEdges = steps[1];
                      }


                      
                      // edges where its in mstEdge and matchingEdges
                      let matchingEdgesBoth = findMatchingEdges(mstEdges, matchingEdges);


   
                      
                      let color = "#ff8a27"

                      if (christofidesStepNum === 1) {
                        color = "#2730ff";
                      }
                      else if (christofidesStepNum === 2) {
                        color = "#ff2730";
                      }
                      else if (christofidesStepNum === 3) {
                        color = "#e100ff"; // default color
                      
                        // Define the current edge using node1 and node2
                        const currentEdge = [node1, node2];
                      
                        // Check if the current edge is in matchingEdgesBoth
                        if (algo === "Christofides" && !interactiveMode &&  matchingEdgesBoth.some(matchEdge => edgesAreEqual(matchEdge, currentEdge))) {
                          color = "#9e00b3"; // Change color if the edge is in matchingEdgesBoth
                        }
                        // if interactive mode on and we are at expectting input is true then become purple
                        if (algo === "Christofides" && expectingInput && matchingEdgesBoth.some(matchEdge => edgesAreEqual(matchEdge, currentEdge))) {
                          color = "#9e00b3"; // Change color if the edge is in matchingEdgesBoth
                        }
                      }

                      // if already in edgesShown then dont show it
                      
                      


                      if (edgesShown.includes(`${node1}-${node2}`) || edgesShown.includes(`${node2}-${node1}`)) {
                        return null;
                      }
                      else{
                        edgesShown.push(`${node1}-${node2}`);
                      }
                      
                      return (

                          (numNodes > 9 )? (
                            <Tooltip title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                            <motion.line
                                className="edge"
                                data-testid="line-defined-algo"
                                key={`${node1}-${node2}`} 
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke={color}
                                strokeWidth="4"
                                initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                                animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                                transition={{ duration: 0.5}} // Adjust the duration of the animation
                                onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
  
                            />
                            </Tooltip>
                          ) : (
                            <motion.line
                            className="edge"
                            data-testid="line-defined-algo"
                            key={`${node1}-${node2}`} 
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={color}
                            strokeWidth="4"
                            initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                            animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                            transition={{ duration: 0.5}} // Adjust the duration of the animation
                            onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                            onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}

                            />
                            
                          )
    

                        
 
                      );
                  } else {
                      if (index < lastStep.length - 1) {
                          const node1 = lastStep[index];
                          const node2 = lastStep[index + 1];
                          
                          // Safety check: ensure both nodes exist
                          const node1Coords = safeGetNode(node1);
                          const node2Coords = safeGetNode(node2);
                          
                          if (!node1Coords || !node2Coords) {
                            return null;
                          }
                          
                          const x1 = node1Coords.x;
                          const y1 = node1Coords.y;
                          const x2 = node2Coords.x;
                          const y2 = node2Coords.y;
                          let color = "#ff8a27"
                          if (christofidesStepNum === 4) {
                            color = presentTour ? "#ff0000" : "#ff8a27";
                          }
                          return (
                              numNodes > 9 ? (
                                                            
                                <Tooltip title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                                <motion.line
                                    className="edge"
                                    key={`${node1}-${node2}`}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    stroke={color}
                                    strokeWidth="4"   
                                    initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                                    animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                                    transition={{ duration: 0.45 }} // Adjust the duration of the animation
                                    onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                    onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
                                />
                                </Tooltip>
                              ) : (
                                <motion.line
                                className="edge"
                                key={`${node1}-${node2}`}
                                x1={x1}
                                y1={y1}
                                x2={x2}
                                y2={y2}
                                stroke={color}
                                strokeWidth="4"   
                                initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                                animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                                transition={{ duration: 0.45 }} // Adjust the duration of the animation
                                onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
                            />
                                
                              )
        


                          );
                      }
                      else{
                        return null;
                      }
                  }
              })


          ) : (
              // All other algorithms
              steps.map((node, index) => {
                if (Array.isArray(node)) {

                    if (algo === "Dynamic Programming TSP") {
                      console.log(`DP TSP: Rendering tour step ${index}, nodes:`, node);
                      
                      return (
                        <g key={`dp-tour-${index}`}>
                            { node.map((nodeIn, nodeIndex) => {
                                // For each node in the tour, draw edge to next node
                                let nextNodeIndex;
                                if (nodeIndex < node.length - 1) {
                                    nextNodeIndex = nodeIndex + 1;
                                } else {
                                    // Skip the last node (don't draw closing edge automatically)
                                    return null;
                                }
                                
                                const node1 = node[nodeIndex];
                                const node2 = node[nextNodeIndex];
                                
                                console.log(`DP TSP: Drawing edge ${node1} -> ${node2} (${node1+1} -> ${node2+1} in UI)`);
                                
                                // Safety check: ensure both nodes exist
                                const node1Coords = safeGetNode(node1);
                                const node2Coords = safeGetNode(node2);
                                
                                if (!node1Coords || !node2Coords) {
                                  console.log(`DP TSP: Skipping edge ${node1}->${node2}: missing coordinates`);
                                  return null;
                                }
                                
                                const x1 = node1Coords.x;
                                const y1 = node1Coords.y;
                                const x2 = node2Coords.x;
                                const y2 = node2Coords.y;
                                const color = presentTour ? "#ff0000" : "#ff8a27";
                                
                                return (
                                    numNodes > 9 ? (
                                        <Tooltip key={`tooltip-${node1}-${node2}`} title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                                            <motion.line
                                                className="edge"
                                                key={`dp-edge-${index}-${nodeIndex}-${node1}-${node2}`}
                                                x1={x1}
                                                y1={y1}
                                                x2={x2}
                                                y2={y2}
                                                stroke={color}
                                                strokeWidth="4"
                                                initial={{ pathLength: 0, x2: x1, y2: y1 }}
                                                animate={{ pathLength: 1, x2: x2, y2: y2 }}
                                                transition={{ duration: 0.45 }}
                                                onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                                onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
                                            />
                                        </Tooltip>
                                    ) : (
                                        <motion.line
                                            className="edge"
                                            key={`dp-edge-${index}-${nodeIndex}-${node1}-${node2}`}
                                            x1={x1}
                                            y1={y1}
                                            x2={x2}
                                            y2={y2}
                                            stroke={color}
                                            strokeWidth="4"
                                            initial={{ pathLength: 0, x2: x1, y2: y1 }}
                                            animate={{ pathLength: 1, x2: x2, y2: y2 }}
                                            transition={{ duration: 0.45 }}
                                            onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                            onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
                                        />
                                    )
                                );
                            })}
                        </g>
                      );
                    }
                    else{ 
                    const node1 = node[0];
                    const node2 = node[1];
                    
                    // Safety check: ensure both nodes exist
                    const node1Coords = safeGetNode(node1);
                    const node2Coords = safeGetNode(node2);
                    
                    if (!node1Coords || !node2Coords) {
                      return null;
                    }
                    
                    const x1 = node1Coords.x;
                    const y1 = node1Coords.y;
                    const x2 = node2Coords.x;
                    const y2 = node2Coords.y;
                    const color = presentTour ? "#ff0000" : "#ff8a27";
                    return (

                        numNodes > 9 ? (
                          <Tooltip title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                          <motion.line
                              className="edge"
                              key={`${node1}-${node2}`}
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={color}
                              strokeWidth="4"
  
                              initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                              animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                              transition={{ duration: 0.45 }} // Adjust the duration of the animation
  
                              onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                              onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}
  
                          />
                          </Tooltip>
                        ) : (
                          <motion.line
                          className="edge"
                          key={`${node1}-${node2}`}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={color}
                          strokeWidth="4"

                          initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                          animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                          transition={{ duration: 0.45 }} // Adjust the duration of the animation

                          onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                          onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}

                      />
                        )
  

                    );
                  }
                  } else {
                      if (index < steps.length - 1) {
                          const node1 = steps[index];
                          const node2 = steps[index + 1];
                          
                          // Safety check: ensure both nodes exist
                          const node1Coords = safeGetNode(node1);
                          const node2Coords = safeGetNode(node2);
                          
                          if (!node1Coords || !node2Coords) {
                            return null;
                          }
                          
                          const x1 = node1Coords.x;
                          const y1 = node1Coords.y;
                          const x2 = node2Coords.x;
                          const y2 = node2Coords.y;
                          const color = presentTour ? "#ff0000" : "#ff8a27";
                          return (

                                numNodes > 9 ? (
                                  
                                <Tooltip title={adjacencyMatrix[`${node1}-${node2}`]} followCursor>
                                <motion.line
                                    className="edge"
                                    key={`${node1}-${node2}`}
                                    x1={x1}
                                    y1={y1}
                                    x2={x2}
                                    y2={y2}
                                    stroke={color}
                                    strokeWidth="4"
                                    initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                                    animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                                    transition={{ duration: 0.45 }} // Adjust the duration of the animation
                                    onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                    onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}

                                />
                                </Tooltip>
                                ) : (
                                  <motion.line
                                  className="edge"
                                  key={`${node1}-${node2}`}
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke={color}
                                  strokeWidth="4"
                                  initial={{ pathLength: 0, x2: x1, y2: y1 }} // Initial values
                                  animate={{ pathLength: 1, x2: x2, y2: y2 }} // Animate to final values
                                  transition={{ duration: 0.45 }} // Adjust the duration of the animation
                                  onMouseMove={(e) => { showWeightedEdges(e, node1, node2); }}
                                  onClick={(e) => { SelectAdjMatrix(e, node1, node2); }}

                              />
                                )

                          );
                      }
                      else {
                        return null;
                      }
                  }
              })
          )}

          {/* Render nodes */}
          {renderNodes()}
          {textOverlays}





          </svg>

          </div>
            {/* Right panel of screen */}
            <div className="col-lg-4 py-5 d-flex flex-column justify-content-between">
              
              {/* Adjacency Matrix */}
              <div className="adjacency-matrix-container">
              {renderAdjacencyMatrix()} 
              </div>
              {
                  (!interactiveMode && eularianTour.length > 0 && christofidesStepNum ===3)  && (
                  <div className="alert alert-info text-left" role="alert">
                    {/* Shows weight and tour when found */}
                    <span className="fw-bold text-left">Eularian Tour: </span> 
                    {eularianTour.map((item, index) => (
                      <span key={index}>
                        {item + 1}{index < eularianTour.length - 1 ? ' → ' : ''}
                      </span>
                    ))}
                  
                    <br/>
                  </div>
                )
              }

              {
                  (!interactiveMode && hamiltonianTour.length > 0 && christofidesStepNum ===4)  && (
                  <div className="alert alert-info text-left" role="alert">
                    {/* Shows weight and tour when found */}
                    <span className="fw-bold text-left">Hamiltonian Cycle: </span> 
                    {hamiltonianTour.map((item, index) => (
                      <span key={index}>
                        {item + 1}{index < hamiltonianTour.length - 1 ? ' → ' : ''}
                      </span>
                    ))}
                  
                    <br/>
                  </div>
                )

              }
              {              
                presentTour && (
                  <div className={bestWeight === "No Solution" ? "alert alert-danger text-left" : "alert alert-success text-left"} role="alert">
                    {bestWeight === "No Solution" ? (
                      <>
                        <span className="fw-bold text-left">No Solution Found!</span>
                        <br/>
                        <span className="text-left">There are obstacles (distance = 99999) that prevent a complete tour. All cities must be reachable to solve TSP.</span>
                      </>
                    ) : (
                      <>
                        <span className="fw-bold text-left">Final Tour</span> has been found! 
                        <br/>
                        <span className="fw-bold text-left"> Weight: {bestWeight} </span>
                      </>
                    )}
                  </div>
                )
              }

              {/* Buttons to edit graph  */}
              { /*  <button onClick={() => generateRandomWeights()} className="btn btn-outline-dark btn-sm"><FaRuler /> Script to generate Confirm</button> */}
              <div className="edit-graph-box p-3 border">
                <h3>Edit Graph</h3>
                <div className="d-flex flex-wrap gap-2 justify-content-evenly">
                  <button onClick={() => addNode()} className="btn btn-outline-dark btn-sm " data-testid="add-node">  <FaPlus/> Add Node</button>
                  <button onClick={() => removeNode()} disabled={numNodes === 0} className="btn btn-outline-dark btn-sm"><FaMinus /> Remove Node</button>
                  <button onClick={() => resetGraph()} className="btn btn-outline-dark btn-sm"><FaSync /> Reset Graph</button>
                  <button onClick={() => clearWeights()} className="btn btn-outline-dark btn-sm"><FaEraser /> Clear Weights</button>
                  <button onClick={randomPresetGraph} className="btn btn-outline-dark btn-sm"><FaRandom /> Random Graph</button>
                  <button onClick={() => showAdjMatrix()} className="btn btn-outline-dark btn-sm"><FaRuler /> Show Distance</button>
                  <button onClick={() => generateRandomWeights()} className="btn btn-outline-dark btn-sm" disabled={numNodes > 7} ><GiPerspectiveDiceSixFacesRandom /> Random Weights</button>
                 
                </div>
              </div>
            </div>
          </div>

          {/* Control buttons */}

          <div className="title-bar bg-dark d-flex fixed-bottom w-100 p-3 ">
            <div className="container-fluid">
              <div className="row justify-content-center">
                <div className="col text-center">
                  {interactiveMode ? (
                    <>
                      {/* Christofides algorithm UI removed - only Dynamic Programming TSP available */}
                    </>
                  ) : (
                    // Control buttons for the TSP simulation

                    
                    <div className = "controller">
                      <button className="btn btn-light mx-1" onClick={restart} disabled={algo === "Select Algorithm"}>
                        <FaFastBackward />
                      </button>
                      <button className="btn btn-light mx-1" onClick={prevStep} disabled={ (beginInteractiveMode && algo === "Christofides") || algo === "Select Algorithm" }>
                        <FaStepBackward />
                      </button>
                      <button className="btn btn-light mx-1" onClick={play} disabled={(beginInteractiveMode && algo === "Christofides") || algo === "Select Algorithm"}>
                        {stop ? <FaPlay /> : <FaPause />}
                      </button>
                      <button className="btn btn-light mx-1" onClick={nextStep} disabled={ (beginInteractiveMode && algo === "Christofides") || algo === "Select Algorithm"}>
                        <FaStepForward />
                      </button>
                      <button className="btn btn-light mx-1" onClick={fastForward} disabled={algo === "Select Algorithm"}>
                        <FaFastForward />
                      </button>
                    </div>
                  )
                  }
                </div>
                
                {/* Interactive Mode toggle on the right side */}
                <div className="flicker col-auto">
                  <Toggle
                    id='cheese-status'
                    data-testid="interactive-mode-toggle"
                    checked={interactiveMode} // Set checked prop to interactiveMode
                    onChange={() => {
                      if (!presentTour) {
                        setInteractiveMode(!interactiveMode);
                        setClickedNode(null);
                        setShowAdjacencyMatrix(false);
                        restart();
                      }
                    }}
                    disabled={(beginVisualisationMode && algo === "Christofides") || algo === "Dynamic Programming TSP"}
                  />
                  <span className="flicker-text ms-2 text-white">Interactive Mode</span>
                </div>
              </div>
            </div>
          </div>

          
        </div>
      </div>
    );
  }


  export default Graph;