import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';

interface D3SparklineProps {
  values: number[];
  positive: boolean;
  width?: number;
  height?: number;
  interactive?: boolean;
  showBaseline?: boolean;
  className?: string;
  onHoverValue?: (val: number | null, index: number | null) => void;
}

/**
 * Dynamic D3.js sparkline with smooth monotone curve, gradient area fill,
 * optional opening-price dashed baseline, and interactive pointer scrubbing.
 */
export const D3Sparkline: React.FC<D3SparklineProps> = ({
  values,
  positive,
  width = 160,
  height = 48,
  interactive = false,
  showBaseline = false,
  className = '',
  onHoverValue,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    if (!values || values.length < 2) return [1, 1];
    return values.slice(-24);
  }, [values]);

  const strokeColor = positive ? '#0ECB81' : '#F6465D';

  const geometry = useMemo(() => {
    const padX = 4;
    const padY = 5;
    const minVal = d3.min(series) ?? 0;
    const maxVal = d3.max(series) ?? 1;
    const span = maxVal - minVal;
    const domainPad = span > 0 ? span * 0.12 : Math.max(1e-4, Math.abs(maxVal) * 0.01);

    const xScale = d3
      .scaleLinear()
      .domain([0, Math.max(1, series.length - 1)])
      .range([padX, width - padX]);

    const yScale = d3
      .scaleLinear()
      .domain([minVal - domainPad, maxVal + domainPad])
      .range([height - padY, padY]);

    const lineGen = d3
      .line<number>()
      .x((_, i) => xScale(i))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<number>()
      .x((_, i) => xScale(i))
      .y0(height)
      .y1((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    return {
      xScale,
      yScale,
      linePath: lineGen(series) ?? '',
      areaPath: areaGen(series) ?? '',
      baselineY: yScale(series[0]),
      lastX: xScale(series.length - 1),
      lastY: yScale(series[series.length - 1]),
    };
  }, [series, width, height]);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    svg
      .select<SVGPathElement>('.d3-spark-area')
      .attr('d', geometry.areaPath);

    svg
      .select<SVGPathElement>('.d3-spark-line')
      .attr('d', geometry.linePath)
      .attr('stroke', strokeColor);

    svg
      .select<SVGLineElement>('.d3-spark-base')
      .attr('y1', geometry.baselineY)
      .attr('y2', geometry.baselineY);

    svg
      .select<SVGCircleElement>('.d3-spark-dot')
      .attr('cx', geometry.lastX)
      .attr('cy', geometry.lastY)
      .attr('fill', strokeColor);

    svg
      .select<SVGCircleElement>('.d3-spark-halo')
      .attr('cx', geometry.lastX)
      .attr('cy', geometry.lastY)
      .attr('fill', strokeColor);
  }, [geometry, strokeColor]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * width;
    const rawIdx = Math.round(geometry.xScale.invert(relX));
    const clamped = Math.max(0, Math.min(series.length - 1, rawIdx));
    setHoverIdx(clamped);
    onHoverValue?.(series[clamped], clamped);
  };

  const handlePointerLeave = () => {
    if (!interactive) return;
    setHoverIdx(null);
    onHoverValue?.(null, null);
  };

  const activePoint =
    hoverIdx !== null
      ? {
          x: geometry.xScale(hoverIdx),
          y: geometry.yScale(series[hoverIdx]),
        }
      : null;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={`overflow-visible select-none ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sparkGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
          <stop offset="75%" stopColor={strokeColor} stopOpacity="0.04" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {showBaseline && (
        <line
          className="d3-spark-base"
          x1={0}
          x2={width}
          y1={geometry.baselineY}
          y2={geometry.baselineY}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      )}

      <path
        className="d3-spark-area"
        d={geometry.areaPath}
        fill={`url(#sparkGrad-${uid})`}
      />

      <path
        className="d3-spark-line"
        d={geometry.linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={interactive ? 2 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Live Endpoint Marker */}
      {!activePoint && (
        <>
          <circle
            className="d3-spark-halo"
            cx={geometry.lastX}
            cy={geometry.lastY}
            r={interactive ? 5.5 : 3.5}
            fill={strokeColor}
            opacity="0.22"
          />
          <circle
            className="d3-spark-dot"
            cx={geometry.lastX}
            cy={geometry.lastY}
            r={interactive ? 2.6 : 1.9}
            fill={strokeColor}
          />
        </>
      )}

      {/* Interactive Scrubbing Crosshair */}
      {activePoint && (
        <g>
          <line
            x1={activePoint.x}
            x2={activePoint.x}
            y1={2}
            y2={height - 2}
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="5.5"
            fill={strokeColor}
            opacity="0.25"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="3"
            fill={strokeColor}
            stroke="#0F141E"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
};

interface D3EquityCurveProps {
  values: number[];
  positive: boolean;
  onHoverPoint?: (value: number | null, index: number | null) => void;
}

/**
 * Full-width interactive D3.js Portfolio Equity Performance Chart
 */
export const D3EquityCurve: React.FC<D3EquityCurveProps> = ({
  values,
  positive,
  onHoverPoint,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const W = 680;
  const H = 116;
  const strokeColor = positive ? '#0ECB81' : '#F6465D';

  const series = useMemo(() => {
    if (!values || values.length < 2) return [1, 1];
    return values;
  }, [values]);

  const geom = useMemo(() => {
    const padX = 6;
    const padY = 12;
    const minVal = d3.min(series) ?? 0;
    const maxVal = d3.max(series) ?? 1;
    const span = maxVal - minVal;
    const pad = span > 0 ? span * 0.14 : Math.max(1, Math.abs(maxVal) * 0.008);

    const xScale = d3
      .scaleLinear()
      .domain([0, Math.max(1, series.length - 1)])
      .range([padX, W - padX]);

    const yScale = d3
      .scaleLinear()
      .domain([minVal - pad, maxVal + pad])
      .range([H - padY, padY]);

    const lineGen = d3
      .line<number>()
      .x((_, i) => xScale(i))
      .y((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    const areaGen = d3
      .area<number>()
      .x((_, i) => xScale(i))
      .y0(H)
      .y1((d) => yScale(d))
      .curve(d3.curveMonotoneX);

    return {
      xScale,
      yScale,
      linePath: lineGen(series) ?? '',
      areaPath: areaGen(series) ?? '',
      lastX: xScale(series.length - 1),
      lastY: yScale(series[series.length - 1]),
    };
  }, [series]);

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    svg.select<SVGPathElement>('.d3-eq-area').attr('d', geom.areaPath);
    svg.select<SVGPathElement>('.d3-eq-line').attr('d', geom.linePath).attr('stroke', strokeColor);
  }, [geom, strokeColor]);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
    const idx = Math.max(0, Math.min(series.length - 1, Math.round(geom.xScale.invert(relX))));
    setHoverIdx(idx);
    onHoverPoint?.(series[idx], idx);
  };

  const handlePointerLeave = () => {
    setHoverIdx(null);
    onHoverPoint?.(null, null);
  };

  const activePt =
    hoverIdx !== null
      ? { x: geom.xScale(hoverIdx), y: geom.yScale(series[hoverIdx]) }
      : null;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="w-full h-24 sm:h-28 overflow-visible cursor-crosshair select-none"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`eqGrad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.28" />
          <stop offset="80%" stopColor={strokeColor} stopOpacity="0.03" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[28, 62, 94].map((y) => (
        <line
          key={y}
          x1={0}
          x2={W}
          y1={y}
          y2={y}
          stroke="rgba(255,255,255,0.05)"
          strokeDasharray="4 4"
        />
      ))}

      <path className="d3-eq-area" d={geom.areaPath} fill={`url(#eqGrad-${uid})`} />
      <path
        className="d3-eq-line"
        d={geom.linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {activePt ? (
        <g>
          <line
            x1={activePt.x}
            x2={activePt.x}
            y1={4}
            y2={H - 4}
            stroke="rgba(245, 211, 122, 0.35)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle cx={activePt.x} cy={activePt.y} r="6.5" fill={strokeColor} opacity="0.25" />
          <circle
            cx={activePt.x}
            cy={activePt.y}
            r="3.5"
            fill={strokeColor}
            stroke="#0A0E16"
            strokeWidth="1.5"
          />
        </g>
      ) : (
        <g>
          <circle cx={geom.lastX} cy={geom.lastY} r="7" fill={strokeColor} opacity="0.2" />
          <circle cx={geom.lastX} cy={geom.lastY} r="3.5" fill={strokeColor} />
        </g>
      )}
    </svg>
  );
};
