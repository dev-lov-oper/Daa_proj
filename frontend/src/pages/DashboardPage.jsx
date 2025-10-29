import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Truck, Home, Route, Package, GitBranch } from 'lucide-react';
import MultiStageGraphComponent from '@/components/algorithms/MultiStageGraphComponent';
import TSPComponent from '@/components/algorithms/TSPComponent';
import KnapsackComponent from '@/components/algorithms/KnapsackComponent';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('multistage');

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 backdrop-blur-sm bg-background/95 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
              <div className="p-2 bg-[hsl(var(--primary))] rounded-lg">
                <Truck className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">LogiOptimize</h1>
                <p className="text-xs text-muted-foreground">Optimization Dashboard</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/')} className="gap-2">
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold mb-2">Algorithm Dashboard</h2>
          <p className="text-muted-foreground">Select an optimization algorithm to visualize and analyze delivery routes</p>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 lg:w-[600px] h-auto p-1">
            <TabsTrigger value="multistage" className="gap-2 py-3">
              <GitBranch className="w-4 h-4" />
              <span className="hidden sm:inline">Multi-Stage</span>
            </TabsTrigger>
            <TabsTrigger value="tsp" className="gap-2 py-3">
              <Route className="w-4 h-4" />
              <span className="hidden sm:inline">TSP</span>
            </TabsTrigger>
            <TabsTrigger value="knapsack" className="gap-2 py-3">
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Knapsack</span>
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="multistage" className="space-y-6">
              <motion.div
                key="multistage"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <MultiStageGraphComponent />
              </motion.div>
            </TabsContent>

            <TabsContent value="tsp" className="space-y-6">
              <motion.div
                key="tsp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <TSPComponent />
              </motion.div>
            </TabsContent>

            <TabsContent value="knapsack" className="space-y-6">
              <motion.div
                key="knapsack"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <KnapsackComponent />
              </motion.div>
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}