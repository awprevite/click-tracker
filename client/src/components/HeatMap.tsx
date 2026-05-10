import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface Click {
    x: number;
    y: number;
}
export const HeatMap = ({ points }: { points: Click[] }) => {
    const heatMapRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
    	if (!heatMapRef.current || points.length === 0) return;

		const width = 200;
		const height = 200;
		const svg = d3.select(heatMapRef.current);
		svg.attr('width', 200).attr('height', 200);
		//svg.selectAll('*').remove();

    // 1. Create a flat array to represent every pixel (width * height)
    // We initialize it with zeros.
    const values = new Float64Array(width * height).fill(0);

	// 2. Populate the grid with a "Spread"
	points.forEach(p => {
		const centerX = Math.round(p.x);
		const centerY = Math.round(p.y);
		const radius = 15; // How far the "heat" spreads

		for (let dy = -radius; dy <= radius; dy++) {
			for (let dx = -radius; dx <= radius; dx++) {
				const x = centerX + dx;
				const y = centerY + dy;

				if (x >= 0 && x < width && y >= 0 && y < height) {
					// Calculate distance from center to create a fall-off effect
					const distance = Math.sqrt(dx * dx + dy * dy);
					if (distance <= radius) {
						// Points closer to the center get more "heat"
						const heat = 1 - (distance / radius);
						values[y * width + x] += heat;
					}
				}
			}
		}
	});

	const SLATE_900 = "#0f172a";
	const PURPLE_800 = "#8e5ae9ff";

    // 4. Generate Contours
    const contourGenerator = d3.contours()
        .size([width, height])
        .thresholds(20); // Adjust this to see more or fewer "rings"

    const densityData = contourGenerator(Array.from(values)).filter(d => d.value > 0); // Filter out empty contours

    // 5. Color Scale
    const color = d3.scaleLinear<string>()
        .domain([0, d3.max(densityData, d => d.value) || 1])
        .range([SLATE_900, PURPLE_800])
		.interpolate(d3.interpolateHcl);

    // 6. Draw
    svg.selectAll('path')
        .data(densityData)
        .join('path')
        .attr('d', d3.geoPath())
        .attr('fill', d => color(d.value))
        .attr('stroke', 'none')

}, [points]);

    return (
      <svg ref={heatMapRef} className='bg-slate-900'/>
    )
  }