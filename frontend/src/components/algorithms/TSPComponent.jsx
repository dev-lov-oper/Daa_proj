import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Play, RotateCcw, Clock, TrendingDown, Route as RouteIcon } from 'lucide-react';
import RouteVisualization from '@/components/visualizations/RouteVisualization';

export const TSPComponent = () => {
  const [numCities, setNumCities] = useState('6');
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

  // Placeholder for user's TSP algorithm implementation
  const solveTSP = (n) => {
    const cities = parseInt(n);
    
    // Generate random city positions
    const cityPositions = Array(cities).fill(0).map(() => ({
      x: Math.random() * 500 + 50,
      y: Math.random() * 300 + 50
    }));
    
    // Calculate distance matrix
    const distances = Array(cities).fill(0).map(() => Array(cities).fill(0));
    for (let i = 0; i < cities; i++) {
      for (let j = 0; j < cities; j++) {
        if (i !== j) {
          const dx = cityPositions[i].x - cityPositions[j].x;
          const dy = cityPositions[i].y - cityPositions[j].y;
          distances[i][j] = Math.sqrt(dx * dx + dy * dy);
        }
      }
    }
    
    // Greedy nearest neighbor heuristic (users can implement better algorithms)
    const visited = Array(cities).fill(false);
    const tour = [0];
    visited[0] = true;
    let totalDistance = 0;
    
    for (let i = 0; i < cities - 1; i++) {
      let currentCity = tour[tour.length - 1];
      let nearestCity = -1;
      let minDistance = Infinity;
      
      for (let j = 0; j < cities; j++) {
        if (!visited[j] && distances[currentCity][j] < minDistance) {
          minDistance = distances[currentCity][j];
          nearestCity = j;
        }
      }
      
      if (nearestCity !== -1) {
        tour.push(nearestCity);
        visited[nearestCity] = true;
        totalDistance += minDistance;
      }
    }
    
    // Return to start
    totalDistance += distances[tour[tour.length - 1]][0];
    tour.push(0);
    
    return {
      tour,
      totalDistance: totalDistance.toFixed(2),
      cityPositions,
      numCities: cities
    };
  };

  const handleCalculate = () => {
    setIsCalculating(true);
    setShowAnimation(false);
    
    setTimeout(() => {
      const startTime = performance.now();
      const result = solveTSP(numCities);
      const endTime = performance.now();
      
      setResult({
        ...result,
        computationTime: (endTime - startTime).toFixed(2)
      });
      setIsCalculating(false);
      setShowAnimation(true);
      toast.success('TSP route calculated successfully!');
    }, 800);
  };

  const handleReset = () => {
    setResult(null);
    setShowAnimation(false);
    setNumCities('6');
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Input Panel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-[hsl(var(--secondary))]/10 rounded-lg">
              <RouteIcon className="w-5 h-5 text-[hsl(var(--secondary))]" />
            </div>
            Traveling Salesman Problem
          </CardTitle>
          <CardDescription>
            Find the shortest route visiting all delivery locations exactly once and returning to the starting point.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="cities">Number of Delivery Locations</Label>
            <Input
              id="cities"
              type="number"
              min="3"
              max="15"
              value={numCities}
              onChange={(e) => setNumCities(e.target.value)}
              placeholder="Enter number of cities"
            />
            <p className="text-xs text-muted-foreground">Recommended: 4-10 locations for optimal visualization</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <h4 className="text-sm font-medium">Algorithm Info</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Uses nearest neighbor heuristic</li>
              <li>• Time complexity: O(n²)</li>
              <li>• Guaranteed to find a tour (may not be optimal)</li>
              <li>• Replace with your own TSP implementation</li>
            </ul>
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
                <div className="p-3 bg-[hsl(var(--secondary))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--secondary))] mb-1">
                    <TrendingDown className="w-4 h-4" />
                    <span className="text-xs font-medium">Distance</span>
                  </div>
                  <div className="text-2xl font-bold">{result.totalDistance} km</div>
                </div>
                <div className="p-3 bg-[hsl(var(--accent))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--accent))] mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-medium">Time</span>
                  </div>
                  <div className="text-2xl font-bold">{result.computationTime}ms</div>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="text-xs font-medium text-muted-foreground mb-2">Tour Sequence</div>
                <div className="flex flex-wrap gap-2">
                  {result.tour.map((city, index) => (
                    <div key={index} className="flex items-center gap-1">
                      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                        index === 0 || index === result.tour.length - 1
                          ? 'bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]'
                          : 'bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]'
                      }`}>
                        City {city}
                      </div>
                      {index < result.tour.length - 1 && (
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
            Animated delivery truck following the optimal TSP route
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result && showAnimation ? (
            <RouteVisualization
              type="tsp"
              data={result}
              animate={showAnimation}
            />
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <div className="text-center">
                <RouteIcon className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Configure settings and click Calculate to visualize</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TSPComponent;