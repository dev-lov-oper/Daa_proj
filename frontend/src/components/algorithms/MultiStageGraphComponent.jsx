import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Play, RotateCcw, Clock, TrendingDown, MapPin } from 'lucide-react';
import RouteVisualization from '@/components/visualizations/RouteVisualization';

export const MultiStageGraphComponent = () => {
  const [stages, setStages] = useState('4');
  const [nodesPerStage, setNodesPerStage] = useState('3');
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

  // Placeholder for user's algorithm implementation
  const multiStageGraph = (numStages, numNodes) => {
    // Demo implementation - users will replace with their own logic
    const stages = parseInt(numStages);
    const nodes = parseInt(numNodes);
    
    // Generate random costs between stages
    const costs = [];
    for (let i = 0; i < stages - 1; i++) {
      costs[i] = [];
      for (let j = 0; j < nodes; j++) {
        costs[i][j] = [];
        for (let k = 0; k < nodes; k++) {
          costs[i][j][k] = Math.floor(Math.random() * 50) + 10;
        }
      }
    }

    // DP approach - find minimum cost path
    const dp = Array(stages).fill(0).map(() => Array(nodes).fill(Infinity));
    const path = Array(stages).fill(0).map(() => Array(nodes).fill(-1));
    
    // Initialize first stage
    for (let j = 0; j < nodes; j++) {
      dp[0][j] = 0;
    }
    
    // Fill DP table
    for (let i = 0; i < stages - 1; i++) {
      for (let j = 0; j < nodes; j++) {
        for (let k = 0; k < nodes; k++) {
          if (dp[i][j] + costs[i][j][k] < dp[i + 1][k]) {
            dp[i + 1][k] = dp[i][j] + costs[i][j][k];
            path[i + 1][k] = j;
          }
        }
      }
    }
    
    // Find minimum cost in final stage
    let minCost = Infinity;
    let lastNode = -1;
    for (let j = 0; j < nodes; j++) {
      if (dp[stages - 1][j] < minCost) {
        minCost = dp[stages - 1][j];
        lastNode = j;
      }
    }
    
    // Reconstruct path
    const optimalPath = [lastNode];
    let currentNode = lastNode;
    for (let i = stages - 1; i > 0; i--) {
      currentNode = path[i][currentNode];
      optimalPath.unshift(currentNode);
    }
    
    return {
      minCost: minCost,
      path: optimalPath,
      stages: stages,
      nodesPerStage: nodes
    };
  };

  const handleCalculate = () => {
    setIsCalculating(true);
    setShowAnimation(false);
    
    setTimeout(() => {
      const startTime = performance.now();
      const result = multiStageGraph(stages, nodesPerStage);
      const endTime = performance.now();
      
      setResult({
        ...result,
        computationTime: (endTime - startTime).toFixed(2)
      });
      setIsCalculating(false);
      setShowAnimation(true);
      toast.success('Optimal path calculated successfully!');
    }, 500);
  };

  const handleReset = () => {
    setResult(null);
    setShowAnimation(false);
    setStages('4');
    setNodesPerStage('3');
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Input Panel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-[hsl(var(--primary))]/10 rounded-lg">
              <MapPin className="w-5 h-5 text-[hsl(var(--primary))]" />
            </div>
            Multi-Stage Graph Settings
          </CardTitle>
          <CardDescription>
            Configure the number of stages and nodes per stage for optimal route calculation through distribution hubs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="stages">Number of Stages (Distribution Hubs)</Label>
            <Input
              id="stages"
              type="number"
              min="2"
              max="10"
              value={stages}
              onChange={(e) => setStages(e.target.value)}
              placeholder="Enter number of stages"
            />
            <p className="text-xs text-muted-foreground">Recommended: 3-6 stages</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="nodes">Nodes per Stage (Locations)</Label>
            <Input
              id="nodes"
              type="number"
              min="2"
              max="8"
              value={nodesPerStage}
              onChange={(e) => setNodesPerStage(e.target.value)}
              placeholder="Enter nodes per stage"
            />
            <p className="text-xs text-muted-foreground">Recommended: 2-5 nodes</p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleCalculate}
              disabled={isCalculating}
              className="flex-1 gap-2"
            >
              {isCalculating ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
                  Calculating...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Calculate Route
                </>
              )}
            </Button>
            <Button onClick={handleReset} variant="outline" className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset
            </Button>
          </div>

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3 pt-4 border-t border-border"
            >
              <h4 className="font-semibold text-sm">Results Summary</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[hsl(var(--primary))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--primary))] mb-1">
                    <TrendingDown className="w-4 h-4" />
                    <span className="text-xs font-medium">Total Cost</span>
                  </div>
                  <div className="text-2xl font-bold">${result.minCost}</div>
                </div>
                <div className="p-3 bg-[hsl(var(--accent))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--accent))] mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-medium">Computation</span>
                  </div>
                  <div className="text-2xl font-bold">{result.computationTime}ms</div>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="text-xs font-medium text-muted-foreground mb-2">Optimal Path</div>
                <div className="flex flex-wrap gap-2">
                  {result.path.map((node, index) => (
                    <div key={index} className="flex items-center gap-1">
                      <div className="px-3 py-1 bg-[hsl(var(--primary))] text-primary-foreground rounded-full text-sm font-medium">
                        Node {node}
                      </div>
                      {index < result.path.length - 1 && (
                        <span className="text-muted-foreground">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Visualization Panel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Route Visualization</CardTitle>
          <CardDescription>
            Visual representation of the optimal delivery path through distribution hubs
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result && showAnimation ? (
            <RouteVisualization
              type="multistage"
              data={result}
              animate={showAnimation}
            />
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Configure settings and click Calculate to visualize</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiStageGraphComponent;