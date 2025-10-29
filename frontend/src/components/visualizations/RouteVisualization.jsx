import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Truck, MapPin, Flag } from 'lucide-react';

const RouteVisualization = ({ type, data, animate }) => {
  const [animationProgress, setAnimationProgress] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (animate) {
      setAnimationProgress(0);
      const interval = setInterval(() => {
        setAnimationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 1;
        });
      }, 40);
      return () => clearInterval(interval);
    }
  }, [animate, data]);

  if (type === 'multistage') {
    return <MultiStageVisualization data={data} progress={animationProgress} />;
  } else if (type === 'tsp') {
    return <TSPVisualization data={data} progress={animationProgress} />;
  }

  return null;
};

const MultiStageVisualization = ({ data, progress }) => {
  const { stages, nodesPerStage, path } = data;
  const width = 600;
  const height = 400;
  const stageSpacing = width / (stages + 1);
  const nodeSpacing = height / (nodesPerStage + 1);

  // Calculate node positions
  const nodePositions = [];
  for (let stage = 0; stage < stages; stage++) {
    nodePositions[stage] = [];
    for (let node = 0; node < nodesPerStage; node++) {
      nodePositions[stage][node] = {
        x: stageSpacing * (stage + 1),
        y: nodeSpacing * (node + 1)
      };
    }
  }

  // Calculate truck position along path
  const pathLength = path.length - 1;
  const currentSegment = Math.floor((progress / 100) * pathLength);
  const segmentProgress = ((progress / 100) * pathLength) % 1;

  let truckX = 0, truckY = 0;
  if (currentSegment < pathLength) {
    const fromNode = nodePositions[currentSegment][path[currentSegment]];
    const toNode = nodePositions[currentSegment + 1][path[currentSegment + 1]];
    truckX = fromNode.x + (toNode.x - fromNode.x) * segmentProgress;
    truckY = fromNode.y + (toNode.y - fromNode.y) * segmentProgress;
  } else {
    const lastNode = nodePositions[stages - 1][path[path.length - 1]];
    truckX = lastNode.x;
    truckY = lastNode.y;
  }

  return (
    <div className="relative bg-muted/30 rounded-lg p-6" style={{ height: height + 80 }}>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Draw all edges lightly */}
        {nodePositions.slice(0, -1).map((stageNodes, stageIdx) =>
          stageNodes.map((fromNode, fromIdx) =>
            nodePositions[stageIdx + 1].map((toNode, toIdx) => (
              <line
                key={`edge-${stageIdx}-${fromIdx}-${toIdx}`}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke="hsl(var(--border))"
                strokeWidth="1"
                opacity="0.3"
              />
            ))
          )
        )}

        {/* Draw optimal path */}
        {path.slice(0, -1).map((nodeIdx, stageIdx) => {
          const fromNode = nodePositions[stageIdx][nodeIdx];
          const toNode = nodePositions[stageIdx + 1][path[stageIdx + 1]];
          const isActive = stageIdx <= currentSegment;
          return (
            <motion.line
              key={`path-${stageIdx}`}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              stroke={isActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
              strokeWidth={isActive ? '3' : '1'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: isActive ? 1 : 0 }}
              transition={{ duration: 0.5 }}
            />
          );
        })}

        {/* Draw all nodes */}
        {nodePositions.map((stageNodes, stageIdx) =>
          stageNodes.map((node, nodeIdx) => {
            const isInPath = path.includes(nodeIdx) && path.indexOf(nodeIdx) === stageIdx;
            const isVisited = isInPath && stageIdx <= currentSegment;
            return (
              <g key={`node-${stageIdx}-${nodeIdx}`}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isInPath ? 12 : 8}
                  fill={isVisited ? 'hsl(var(--accent))' : isInPath ? 'hsl(var(--primary))' : 'hsl(var(--muted))'}
                  stroke={isInPath ? 'hsl(var(--primary))' : 'hsl(var(--border))'}
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fill={isInPath ? 'white' : 'hsl(var(--foreground))'}
                  fontSize="10"
                  fontWeight="600"
                >
                  {nodeIdx}
                </text>
              </g>
            );
          })
        )}

        {/* Animated truck */}
        {progress > 0 && (
          <g transform={`translate(${truckX}, ${truckY})`}>
            <circle cx="0" cy="0" r="16" fill="hsl(var(--warning))" opacity="0.2" />
            <circle cx="0" cy="0" r="12" fill="hsl(var(--warning))" />
            <g transform="translate(-6, -6)">
              <Truck className="w-3 h-3" style={{ color: 'white' }} />
            </g>
          </g>
        )}

        {/* Stage labels */}
        {Array.from({ length: stages }).map((_, i) => (
          <text
            key={`stage-${i}`}
            x={stageSpacing * (i + 1)}
            y={height - 10}
            textAnchor="middle"
            fill="hsl(var(--muted-foreground))"
            fontSize="12"
            fontWeight="500"
          >
            Stage {i + 1}
          </text>
        ))}
      </svg>

      {/* Progress indicator */}
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Route Progress</span>
          <span className="font-medium">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[hsl(var(--primary))]" 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

const TSPVisualization = ({ data, progress }) => {
  const { tour, cityPositions } = data;
  const width = 600;
  const height = 400;

  // Calculate truck position along tour
  const tourLength = tour.length - 1;
  const currentSegment = Math.floor((progress / 100) * tourLength);
  const segmentProgress = ((progress / 100) * tourLength) % 1;

  let truckX = cityPositions[0].x, truckY = cityPositions[0].y;
  if (currentSegment < tourLength) {
    const from = cityPositions[tour[currentSegment]];
    const to = cityPositions[tour[currentSegment + 1]];
    truckX = from.x + (to.x - from.x) * segmentProgress;
    truckY = from.y + (to.y - from.y) * segmentProgress;
  }

  return (
    <div className="relative bg-muted/30 rounded-lg p-6" style={{ height: height + 80 }}>
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Draw tour path */}
        {tour.slice(0, -1).map((cityIdx, i) => {
          const from = cityPositions[cityIdx];
          const to = cityPositions[tour[i + 1]];
          const isActive = i <= currentSegment;
          return (
            <motion.line
              key={`path-${i}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isActive ? 'hsl(var(--secondary))' : 'hsl(var(--border))'}
              strokeWidth={isActive ? '3' : '2'}
              strokeDasharray={isActive ? '0' : '5,5'}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3, delay: i * 0.1 }}
            />
          );
        })}

        {/* Draw cities */}
        {cityPositions.map((pos, idx) => {
          const visitIndex = tour.indexOf(idx);
          const isVisited = visitIndex !== -1 && visitIndex <= currentSegment;
          const isStart = idx === 0;
          return (
            <g key={`city-${idx}`}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isStart ? 16 : 12}
                fill={isVisited ? 'hsl(var(--accent))' : isStart ? 'hsl(var(--warning))' : 'hsl(var(--muted))'}
                stroke={isStart ? 'hsl(var(--warning))' : 'hsl(var(--border))'}
                strokeWidth="2"
              />
              {isStart ? (
                <g transform={`translate(${pos.x - 8}, ${pos.y - 8})`}>
                  <Flag className="w-4 h-4" style={{ color: 'white' }} />
                </g>
              ) : (
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill={isVisited ? 'white' : 'hsl(var(--foreground))'}
                  fontSize="10"
                  fontWeight="600"
                >
                  {idx}
                </text>
              )}
            </g>
          );
        })}

        {/* Animated truck */}
        {progress > 0 && (
          <g transform={`translate(${truckX}, ${truckY})`}>
            <circle cx="0" cy="0" r="20" fill="hsl(var(--secondary))" opacity="0.2" className="animate-pulse-glow" />
            <circle cx="0" cy="0" r="14" fill="hsl(var(--secondary))" />
            <g transform="translate(-7, -7)">
              <Truck className="w-3.5 h-3.5" style={{ color: 'white' }} />
            </g>
          </g>
        )}
      </svg>

      {/* Progress indicator */}
      <div className="mt-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-muted-foreground">Delivery Progress</span>
          <span className="font-medium">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-[hsl(var(--secondary))]" 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default RouteVisualization;