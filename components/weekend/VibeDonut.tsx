"use client";

import { useEffect, useRef } from "react";
import type { Chart } from "chart.js";

const VIBE_COLORS: Record<string, string> = {
  Foodie: "#2dd4bf",
  Nightlife: "#818cf8",
  "Family Outing": "#f472b6",
  "Art & Culture": "#facc15",
  "Budget-Friendly": "#4ade80",
};

/**
 * "Vibe Breakdown" donut for the weekend guide. Chart.js is dynamically
 * imported on mount so it never enters the initial bundle, and the chart
 * updates in place as filters change.
 */
export default function VibeDonut({ counts }: { counts: Record<string, number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart<"doughnut"> | null>(null);

  useEffect(() => {
    let cancelled = false;
    const labels = Object.keys(counts);
    const data = labels.map((l) => counts[l]);

    async function render() {
      const { Chart: ChartJs, ArcElement, DoughnutController, Legend, Tooltip } =
        await import("chart.js");
      if (cancelled || !canvasRef.current) return;
      ChartJs.register(ArcElement, DoughnutController, Legend, Tooltip);

      if (chartRef.current) {
        chartRef.current.data.labels = labels;
        chartRef.current.data.datasets[0].data = data;
        chartRef.current.data.datasets[0].backgroundColor = labels.map(
          (l) => VIBE_COLORS[l] ?? "#71717a"
        );
        chartRef.current.update();
        return;
      }

      chartRef.current = new ChartJs(canvasRef.current, {
        type: "doughnut",
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: labels.map((l) => VIBE_COLORS[l] ?? "#71717a"),
              borderColor: "#09090b",
              borderWidth: 3,
            },
          ],
        },
        options: {
          cutout: "68%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#a1a1aa", boxWidth: 10, font: { size: 11 } },
            },
          },
        },
      });
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [counts]);

  useEffect(
    () => () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    },
    []
  );

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <figure className="rounded-lg border border-surface-edge bg-surface-card p-5">
      <figcaption className="text-sm font-bold uppercase tracking-widest text-zinc-400">
        Vibe breakdown · {total} pick{total === 1 ? "" : "s"}
      </figcaption>
      <div className="relative mx-auto mt-3 h-56 w-56">
        <canvas ref={canvasRef} role="img" aria-label="Donut chart of filtered picks by vibe" />
      </div>
    </figure>
  );
}
