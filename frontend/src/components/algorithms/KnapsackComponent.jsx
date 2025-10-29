import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Play, RotateCcw, Clock, TrendingUp, Package } from 'lucide-react';
import PackageVisualization from '@/components/visualizations/PackageVisualization';

export const KnapsackComponent = () => {
  const [capacity, setCapacity] = useState('100');
  const [numPackages, setNumPackages] = useState('8');
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [showAnimation, setShowAnimation] = useState(false);

  // Placeholder for user's fractional knapsack implementation
  const fractionalKnapsack = (cap, n) => {
    const capacity = parseInt(cap);
    const numItems = parseInt(n);
    
    // Generate random packages with weights and values
    const packages = Array(numItems).fill(0).map((_, i) => ({
      id: i,
      weight: Math.floor(Math.random() * 30) + 5,
      value: Math.floor(Math.random() * 100) + 20,
    }));
    
    // Calculate value-to-weight ratio
    packages.forEach(pkg => {
      pkg.ratio = pkg.value / pkg.weight;
    });
    
    // Sort by ratio in descending order (greedy approach)
    packages.sort((a, b) => b.ratio - a.ratio);
    
    let remainingCapacity = capacity;
    let totalValue = 0;
    const selectedPackages = [];
    
    for (const pkg of packages) {
      if (remainingCapacity >= pkg.weight) {
        // Take full package
        selectedPackages.push({
          ...pkg,
          fraction: 1,
          takenWeight: pkg.weight,
          takenValue: pkg.value
        });
        remainingCapacity -= pkg.weight;
        totalValue += pkg.value;
      } else if (remainingCapacity > 0) {
        // Take fractional package
        const fraction = remainingCapacity / pkg.weight;
        selectedPackages.push({
          ...pkg,
          fraction,
          takenWeight: remainingCapacity,
          takenValue: pkg.value * fraction
        });
        totalValue += pkg.value * fraction;
        remainingCapacity = 0;
        break;
      }
    }
    
    return {
      allPackages: packages,
      selectedPackages,
      totalValue: totalValue.toFixed(2),
      usedCapacity: capacity - remainingCapacity,
      capacity,
      efficiency: ((totalValue / capacity) * 100).toFixed(1)
    };
  };

  const handleCalculate = () => {
    setIsCalculating(true);
    setShowAnimation(false);
    
    setTimeout(() => {
      const startTime = performance.now();
      const result = fractionalKnapsack(capacity, numPackages);
      const endTime = performance.now();
      
      setResult({
        ...result,
        computationTime: (endTime - startTime).toFixed(2)
      });
      setIsCalculating(false);
      setShowAnimation(true);
      toast.success('Optimal package selection completed!');
    }, 600);
  };

  const handleReset = () => {
    setResult(null);
    setShowAnimation(false);
    setCapacity('100');
    setNumPackages('8');
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Input Panel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <div className="p-2 bg-[hsl(var(--accent))]/10 rounded-lg">
              <Package className="w-5 h-5 text-[hsl(var(--accent))]" />
            </div>
            Fractional Knapsack Problem
          </CardTitle>
          <CardDescription>
            Maximize profit by selecting optimal packages based on value-to-weight ratios within vehicle capacity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="capacity">Vehicle Capacity (kg)</Label>
            <Input
              id="capacity"
              type="number"
              min="50"
              max="500"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="Enter vehicle capacity"
            />
            <p className="text-xs text-muted-foreground">Maximum weight the vehicle can carry</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="packages">Number of Available Packages</Label>
            <Input
              id="packages"
              type="number"
              min="3"
              max="20"
              value={numPackages}
              onChange={(e) => setNumPackages(e.target.value)}
              placeholder="Enter number of packages"
            />
            <p className="text-xs text-muted-foreground">Total packages to choose from</p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg space-y-2">
            <h4 className="text-sm font-medium">Algorithm Info</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Greedy approach: sorts by value/weight ratio</li>
              <li>• Time complexity: O(n log n)</li>
              <li>• Guarantees optimal solution for fractional variant</li>
              <li>• Can take partial packages to maximize value</li>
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
                  Optimize Load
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
                <div className="p-3 bg-[hsl(var(--accent))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--accent))] mb-1">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs font-medium">Total Value</span>
                  </div>
                  <div className="text-2xl font-bold">${result.totalValue}</div>
                </div>
                <div className="p-3 bg-[hsl(var(--primary))]/10 rounded-lg">
                  <div className="flex items-center gap-2 text-[hsl(var(--primary))] mb-1">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-medium">Time</span>
                  </div>
                  <div className="text-2xl font-bold">{result.computationTime}ms</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Capacity Used</div>
                  <div className="text-lg font-bold">{result.usedCapacity}/{result.capacity} kg</div>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <div className="text-xs text-muted-foreground mb-1">Efficiency</div>
                  <div className="text-lg font-bold">{result.efficiency}%</div>
                </div>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <div className="text-xs font-medium text-muted-foreground mb-2">Selected Packages</div>
                <div className="text-sm">{result.selectedPackages.length} packages loaded</div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Visualization Panel */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Package Loading Visualization</CardTitle>
          <CardDescription>
            Animated view of packages being loaded into the delivery vehicle
          </CardDescription>
        </CardHeader>
        <CardContent>
          {result && showAnimation ? (
            <PackageVisualization
              data={result}
              animate={showAnimation}
            />
          ) : (
            <div className="flex items-center justify-center h-[400px] bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <div className="text-center">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Configure settings and click Optimize to visualize</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default KnapsackComponent;