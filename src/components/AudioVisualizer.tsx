"use client";

import { motion } from "framer-motion";

interface AudioVisualizerProps {
  isActive: boolean;
  color?: string;
  barsCount?: number;
}

export function AudioVisualizer({ isActive, color = "bg-indigo-500", barsCount = 12 }: AudioVisualizerProps) {
  const bars = Array.from({ length: barsCount });

  return (
    <div className="flex items-center justify-center gap-[2px] h-6 px-1">
      {bars.map((_, i) => {
        // Natural frequency bell distribution (center higher than edges)
        const centerOffset = Math.abs(i - barsCount / 2);
        const maxHeight = Math.max(10, 24 - centerOffset * 2.5);

        return (
          <motion.div
            key={i}
            className={`w-[2.5px] rounded-full ${color}`}
            animate={
              isActive
                ? {
                    height: [
                      4,
                      Math.floor(Math.random() * maxHeight) + 6,
                      3,
                      Math.floor(Math.random() * maxHeight) + 8,
                      4
                    ],
                  }
                : { height: 3 }
            }
            transition={
              isActive
                ? {
                    duration: 0.5 + (i % 3) * 0.12,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                    delay: i * 0.04,
                  }
                : { duration: 0.2 }
            }
          />
        );
      })}
    </div>
  );
}
