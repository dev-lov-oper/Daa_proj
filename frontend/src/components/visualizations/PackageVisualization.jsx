import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Truck } from 'lucide-react';

const PackageVisualization = ({ data, animate }) => {
  const [loadedPackages, setLoadedPackages] = useState([]);
  const { allPackages, selectedPackages, capacity, usedCapacity } = data;

  useEffect(() => {
    if (animate) {
      setLoadedPackages([]);
      selectedPackages.forEach((pkg, index) => {
        setTimeout(() => {
          setLoadedPackages(prev => [...prev, pkg]);
        }, index * 400);
      });
    }
  }, [animate, selectedPackages]);

  const capacityPercentage = (usedCapacity / capacity) * 100;

  return (
    <div className="space-y-6">
      {/* Truck Container */}
      <div className="relative">
        <div className="glass-card rounded-lg p-6 min-h-[300px]">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[hsl(var(--warning))]/10 rounded-lg">
              <Truck className="w-6 h-6 text-[hsl(var(--warning))]" />
            </div>
            <div>
              <h4 className="font-semibold">Delivery Vehicle</h4>
              <p className="text-sm text-muted-foreground">
                {usedCapacity}/{capacity} kg ({capacityPercentage.toFixed(1)}% full)
              </p>
            </div>
          </div>

          {/* Capacity Bar */}
          <div className="mb-6">
            <div className="h-8 bg-muted rounded-lg overflow-hidden relative border border-border">
              <motion.div
                className="h-full bg-[hsl(var(--accent))]" 
                initial={{ width: 0 }}
                animate={{ width: `${capacityPercentage}%` }}
                transition={{ duration: 1, delay: 0.5 }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-sm font-medium">
                {usedCapacity} kg loaded
              </div>
            </div>
          </div>

          {/* Loaded Packages Grid */}
          <div className="grid grid-cols-4 gap-3">
            <AnimatePresence>
              {loadedPackages.map((pkg, index) => (
                <motion.div
                  key={pkg.id}
                  initial={{ opacity: 0, y: -50, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="relative"
                >
                  <div
                    className={`p-3 rounded-lg border-2 ${
                      pkg.fraction === 1
                        ? 'bg-[hsl(var(--accent))]/20 border-[hsl(var(--accent))]'
                        : 'bg-[hsl(var(--warning))]/20 border-[hsl(var(--warning))]'
                    }`}
                    style={{
                      height: `${Math.max(60, pkg.weight * 2)}px`
                    }}
                  >
                    <Package className="w-5 h-5 mb-1" />
                    <div className="text-xs font-medium">#{pkg.id}</div>
                    <div className="text-xs text-muted-foreground">
                      {pkg.takenWeight.toFixed(1)}kg
                    </div>
                    {pkg.fraction < 1 && (
                      <div className="text-xs font-medium text-[hsl(var(--warning))]">
                        {(pkg.fraction * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {loadedPackages.length === 0 && (
            <div className="flex items-center justify-center h-40 text-muted-foreground">
              <div className="text-center">
                <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Loading packages...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Package Details Table */}
      <div className="glass-card rounded-lg p-6">
        <h4 className="font-semibold mb-4">Package Details</h4>
        <div className="space-y-2 max-h-[200px] overflow-y-auto">
          {allPackages.map((pkg) => {
            const selected = selectedPackages.find(p => p.id === pkg.id);
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: selected ? 1 : 0.5 }}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  selected
                    ? 'bg-[hsl(var(--accent))]/10 border-[hsl(var(--accent))]/30'
                    : 'bg-muted/30 border-border'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    selected
                      ? 'bg-[hsl(var(--accent))]/20'
                      : 'bg-muted'
                  }`}>
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Package #{pkg.id}</div>
                    <div className="text-xs text-muted-foreground">
                      {pkg.weight}kg • ${pkg.value} • Ratio: {pkg.ratio.toFixed(2)}
                    </div>
                  </div>
                </div>
                {selected && (
                  <div className="text-sm font-medium text-[hsl(var(--accent))]">
                    {selected.fraction === 1 ? 'Full' : `${(selected.fraction * 100).toFixed(0)}%`}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PackageVisualization;