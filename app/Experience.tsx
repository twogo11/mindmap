"use client";

import { useEffect, useRef, useState } from "react";
import lessonData from "./lesson-data.json";
import { chapters, team } from "./lesson-structure";

type Topic = {
  id: string;
  title: string;
  en: string;
  pages: number[];
  body: string;
  points: string[];
  example: string;
  question: string;
  sourceExample?: boolean;
};

const topics = lessonData.topics as Record<string, Topic>;

const topicAccentMap: Record<string, string> = {};
chapters.forEach((chapter) => {
  chapter.items.forEach((topicId) => {
    topicAccentMap[topicId] = chapter.accent;
  });
});

type Point = { x: number; y: number };
type Camera = { x: number; y: number; scale: number };
type NodeData = { id: string; x: number; y: number; w: number; h: number; label: string; color: string; type: "center" | "branch" | "topic" };

const NODE_PADDING_X = 24;
const NODE_PADDING_Y = 12;
const BRANCH_RADIUS = 320;
const TOPIC_RADIUS = 220;
const BRANCH_LABEL_MAX_W = 220;
const TOPIC_LABEL_MAX_W = 180;

// Client-side text measurement
function measureText(text: string, fontSize: number, maxWidth: number): { lines: string[]; width: number; height: number } {
  if (typeof document === "undefined") {
    // Fallback for SSR
    return { lines: [text], width: maxWidth, height: fontSize * 1.3 };
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  ctx.font = `${fontSize}px "Noto Sans", "Segoe UI", system-ui, sans-serif`;
  
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";
  let maxLineWidth = 0;
  
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && currentLine) {
      lines.push(currentLine);
      maxLineWidth = Math.max(maxLineWidth, ctx.measureText(currentLine).width);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
    maxLineWidth = Math.max(maxLineWidth, ctx.measureText(currentLine).width);
  }
  
  const lineHeight = fontSize * 1.3;
  return {
    lines,
    width: maxLineWidth,
    height: lines.length * lineHeight
  };
}

function computeLayout(): { nodes: NodeData[]; connections: { from: string; to: string; color: string }[]; bounds: { minX: number; maxX: number; minY: number; maxY: number } } {
  const nodes: NodeData[] = [];
  const connections: { from: string; to: string; color: string }[] = [];
  
  // Center node
  const centerLabel = "Стратегийн удирдлага";
  const centerMeasure = measureText(centerLabel, 16, 200);
  const centerW = Math.min(200, centerMeasure.width + NODE_PADDING_X * 2);
  const centerH = centerMeasure.height + NODE_PADDING_Y * 2;
  
  nodes.push({
    id: "center",
    x: 0,
    y: 0,
    w: centerW,
    h: centerH,
    label: centerLabel,
    color: "#60a5fa",
    type: "center"
  });
  
  // Chapter branches
  const branchNodes: Record<string, NodeData> = {};
  
  chapters.forEach((chapter, chapterIndex) => {
    const angle = -Math.PI / 2 + (chapterIndex / chapters.length) * 2 * Math.PI;
    const bx = Math.cos(angle) * BRANCH_RADIUS;
    const by = Math.sin(angle) * BRANCH_RADIUS;
    
    const branchLabel = chapter.title;
    const branchMeasure = measureText(branchLabel, 14, BRANCH_LABEL_MAX_W);
    const branchW = Math.min(BRANCH_LABEL_MAX_W, branchMeasure.width + NODE_PADDING_X * 2);
    const branchH = branchMeasure.height + NODE_PADDING_Y * 2;
    
    const branchNode: NodeData = {
      id: chapter.id,
      x: bx,
      y: by,
      w: branchW,
      h: branchH,
      label: branchLabel,
      color: chapter.accent,
      type: "branch"
    };
    
    nodes.push(branchNode);
    branchNodes[chapter.id] = branchNode;
    connections.push({ from: "center", to: chapter.id, color: chapter.accent });
    
    // Topic nodes
    const topicCount = chapter.items.length;
    const topicAngleStep = 0.4;
    const startAngle = angle - (topicCount - 1) * topicAngleStep / 2;
    
    chapter.items.forEach((topicId, topicIndex) => {
      const topicAngle = startAngle + topicIndex * topicAngleStep;
      const tx = bx + Math.cos(topicAngle) * TOPIC_RADIUS;
      const ty = by + Math.sin(topicAngle) * TOPIC_RADIUS;
      
      const topic = topics[topicId];
      if (!topic) return;
      
      const topicLabel = topic.title;
      const topicMeasure = measureText(topicLabel, 12, TOPIC_LABEL_MAX_W);
      const topicW = Math.min(TOPIC_LABEL_MAX_W, topicMeasure.width + NODE_PADDING_X * 2);
      const topicH = topicMeasure.height + NODE_PADDING_Y * 2;
      
      const topicNode: NodeData = {
        id: topicId,
        x: tx,
        y: ty,
        w: topicW,
        h: topicH,
        label: topicLabel,
        color: chapter.accent,
        type: "topic"
      };
      
      nodes.push(topicNode);
      connections.push({ from: chapter.id, to: topicId, color: chapter.accent });
    });
  });
  
  // Calculate bounds
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  nodes.forEach(node => {
    minX = Math.min(minX, node.x - node.w / 2);
    maxX = Math.max(maxX, node.x + node.w / 2);
    minY = Math.min(minY, node.y - node.h / 2);
    maxY = Math.max(maxY, node.y + node.h / 2);
  });
  
  const padding = 60;
  minX -= padding;
  maxX += padding;
  minY -= padding;
  maxY += padding;
  
  return { nodes, connections, bounds: { minX, maxX, minY, maxY } };
}

function Icon({ name, size = 20, style }: { name: "close" | "info" | "user" | "fit"; size?: number; style?: React.CSSProperties }) {
  const paths = {
    close: "M18 6L6 18M6 6l12 12",
    info: "M12 5v14M12 5a7 7 0 0 1 0 14M12 17v1",
    user: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 3.13a4 4 0 1 1 0 7.74",
    fit: "M8 3H3v5M21 3h-5v5M3 21v-5h5M21 21h-5v-5",
  };
  return (
    <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style}>
      <path d={paths[name]} />
    </svg>
  );
}

function TopicDetail({ topic, accent, onClose }: { topic: Topic; accent: string; onClose: () => void }) {
  return (
    <div
      className="topic-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="topic-title"
    >
      <div className="topic-panel" onClick={(e) => e.stopPropagation()} style={{ "--accent": accent } as React.CSSProperties}>
        <header className="topic-header">
          <h2 id="topic-title">{topic.title}</h2>
          <span className="topic-english">{topic.en}</span>
          <button className="close-btn" onClick={onClose} aria-label="Хаах"><Icon name="close" size={20} /></button>
        </header>
        <div className="topic-content">
          <p className="topic-body">{topic.body}</p>
          {topic.points.length > 0 && (
            <div className="topic-points">
              {topic.points.map((point, index) => (
                <p key={`${topic.id}-${index}`}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {point}
                </p>
              ))}
            </div>
          )}
          <div className="topic-example">
            <span className="example-label">
              {topic.sourceExample ? "Лекцийн жишээ" : "Сургалтын жишээ · нэмэлт тайлбар"}
            </span>
            <p>{topic.example}</p>
          </div>
          <div className="topic-question">
            <span>Бодоод үзээрэй</span>
            <p>{topic.question}</p>
          </div>
          <nav className="topic-sources" aria-label="Лекцийн эх сурвалж">
            {topic.pages.map((page) => (
              <a
                key={page}
                href={`/assets/lecture.pdf#page=${page}`}
                target="_blank"
                rel="noreferrer"
              >
                <Icon name="info" size={14} />
                Лекц · {page}-р хуудас
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

function TeamModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  if (!isOpen) return null;
  return (
    <div className="topic-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="team-title">
      <div className="topic-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px" }}>
        <header className="topic-header">
          <h2 id="team-title">Багийн гишүүд</h2>
          <span className="topic-english">MGM121 · 1-29 · Олон улсын худалдаа + AI</span>
          <button className="close-btn" onClick={onClose} aria-label="Хаах"><Icon name="close" size={20} /></button>
        </header>
        <div className="team-list">
          {team.map((member) => (
            <div key={member.code} className="team-member">
              <Icon name="user" size={18} />
              <div>
                <strong>{member.fullName}</strong>
                <span>{member.code}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Experience() {
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const cameraRef = useRef<Camera>({ x: 0, y: 0, scale: 1 });
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [showTeam, setShowTeam] = useState(false);
  const [fitted, setFitted] = useState(false);
  const [layout] = useState<ReturnType<typeof computeLayout>>(() => {
    if (typeof window !== "undefined") return computeLayout();
    return { nodes: [], connections: [], bounds: { minX: 0, maxX: 0, minY: 0, maxY: 0 } };
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pointersRef = useRef<Map<number, Point>>(new Map());
  const dragRef = useRef<{ origin: Point; camera: Camera } | null>(null);
  const pinchRef = useRef<{ distance: number; center: Point } | null>(null);

  // Auto-fit on first render and resize
  useEffect(() => {
    if (!containerRef.current || !svgRef.current || fitted || !layout) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();

    const contentWidth = layout.bounds.maxX - layout.bounds.minX;
    const contentHeight = layout.bounds.maxY - layout.bounds.minY;

    const scaleX = rect.width / contentWidth;
    const scaleY = rect.height / contentHeight;
    const scale = Math.min(scaleX, scaleY, 1);

    const cx = (layout.bounds.minX + layout.bounds.maxX) / 2;
    const cy = (layout.bounds.minY + layout.bounds.maxY) / 2;

    const x = rect.width / 2 - cx * scale;
    const y = rect.height / 2 - cy * scale;

    const newCamera = { x, y, scale };
    cameraRef.current = newCamera;
    setCamera(newCamera);
    setFitted(true);
  }, [fitted, layout]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current) return;
      if (fitted) {
        setFitted(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [fitted]);

  function setCameraSafely(next: Camera) {
    const normalized = { ...next, scale: Math.max(0.1, Math.min(4, next.scale)) };
    cameraRef.current = normalized;
    setCamera(normalized);
  }

  function getPoint(clientX: number, clientY: number): Point {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button, a, .topic-panel")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = getPoint(event.clientX, event.clientY);
    pointersRef.current.set(event.pointerId, point);
    if (pointersRef.current.size === 1) dragRef.current = { origin: point, camera: cameraRef.current };
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      dragRef.current = null;
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointersRef.current.has(event.pointerId)) return;
    const point = getPoint(event.clientX, event.clientY);
    pointersRef.current.set(event.pointerId, point);

    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const previous = pinchRef.current;
      if (previous && previous.distance > 0) {
        const current = cameraRef.current;
        const scale = current.scale * distance / previous.distance;
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const base = { x: rect.width / 2, y: rect.height / 2 };
        const next = {
          scale,
          x: center.x - base.x - (previous.center.x - base.x - current.x) * (scale / current.scale),
          y: center.y - base.y - (previous.center.y - base.y - current.y) * (scale / current.scale),
        };
        setCameraSafely(next);
      }
      pinchRef.current = { distance, center };
      return;
    }

    const drag = dragRef.current;
    if (drag) {
      setCameraSafely({ ...drag.camera, x: drag.camera.x + point.x - drag.origin.x, y: drag.camera.y + point.y - drag.origin.y });
    }
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (pointersRef.current.size === 0) dragRef.current = null;
  }

  function onWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const current = cameraRef.current;
    const scale = current.scale * Math.exp(-event.deltaY * 0.001);
    setCameraSafely({
      x: x - (x - current.x) * (scale / current.scale),
      y: y - (y - current.y) * (scale / current.scale),
      scale,
    });
  }

  function zoom(factor: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = rect.width / 2;
    const y = rect.height / 2;
    const current = cameraRef.current;
    const scale = current.scale * factor;
    setCameraSafely({ x: x - (x - current.x) * (scale / current.scale), y: y - (y - current.y) * (scale / current.scale), scale });
  }

  function resetView() {
    if (!containerRef.current || !layout) return;
    const rect = containerRef.current.getBoundingClientRect();

    const contentWidth = layout.bounds.maxX - layout.bounds.minX;
    const contentHeight = layout.bounds.maxY - layout.bounds.minY;

    const scaleX = rect.width / contentWidth;
    const scaleY = rect.height / contentHeight;
    const scale = Math.min(scaleX, scaleY, 1);

    const cx = (layout.bounds.minX + layout.bounds.maxX) / 2;
    const cy = (layout.bounds.minY + layout.bounds.maxY) / 2;

    const x = rect.width / 2 - cx * scale;
    const y = rect.height / 2 - cy * scale;

    setCameraSafely({ x, y, scale });
  }

  function openTopic(id: string) {
    const topic = topics[id];
    if (topic) setSelectedTopic(topic);
  }

  const transform = `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`;

  if (!layout) {
    return (
      <div className="app" ref={containerRef} style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
        <div style={{ color: "#60a5fa" }}>Оюуны зураглал уншиж байна...</div>
      </div>
    );
  }

  const { nodes, connections, bounds } = layout;

  return (
    <div className="app" ref={containerRef}>
      {/* Single SVG for everything */}
      <div
        className="map-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        onWheel={onWheel}
        style={{ touchAction: "none", width: "100%", height: "100%" }}
        aria-label="Оюуны зураглал. Чирж зөөх, хулганы дугуйгаар эсвэл хоёр хуруугаар томруулна."
      >
        <svg
          ref={svgRef}
          className="map-svg"
          viewBox={`${bounds.minX} ${bounds.minY} ${bounds.maxX - bounds.minX} ${bounds.maxY - bounds.minY}`}
          preserveAspectRatio="none"
          style={{ transform, transformOrigin: "0 0", width: "100%", height: "100%" }}
        >
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#999" />
            </marker>
          </defs>

          {/* Connections - drawn first so they're behind nodes */}
          <g className="connections" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {connections.map((conn, idx) => {
              const fromNode = nodes.find(n => n.id === conn.from);
              const toNode = nodes.find(n => n.id === conn.to);
              if (!fromNode || !toNode) return null;

              const dx = toNode.x - fromNode.x;
              const dy = toNode.y - fromNode.y;
              const dist = Math.hypot(dx, dy);
              if (dist === 0) return null;

              const ux = dx / dist;
              const uy = dy / dist;

              const fromEdgeX = fromNode.x + ux * (fromNode.w / 2 + 4);
              const fromEdgeY = fromNode.y + uy * (fromNode.h / 2 + 4);

              const toEdgeX = toNode.x - ux * (toNode.w / 2 + 4);
              const toEdgeY = toNode.y - uy * (toNode.h / 2 + 4);

              const isBranchConnection = fromNode.type === "center" || toNode.type === "center";
              let pathD = "";

              if (isBranchConnection) {
                const midX = (fromEdgeX + toEdgeX) / 2;
                const midY = (fromEdgeY + toEdgeY) / 2;
                const curveX = midX + uy * 40;
                const curveY = midY - ux * 40;
                pathD = `M${fromEdgeX} ${fromEdgeY} Q${curveX} ${curveY} ${toEdgeX} ${toEdgeY}`;
              } else {
                pathD = `M${fromEdgeX} ${fromEdgeY} L${toEdgeX} ${toEdgeY}`;
              }

              return (
                <path
                  key={`conn-${idx}`}
                  d={pathD}
                  stroke={conn.color}
                  strokeOpacity={fromNode.type === "center" ? 0.7 : 0.4}
                  strokeDasharray={fromNode.type === "center" ? "none" : "6 4"}
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g className="nodes">
            {nodes.map((node) => {
              const isCenter = node.type === "center";
              const isBranch = node.type === "branch";

              const fontSize = isCenter ? 16 : isBranch ? 14 : 12;
              const fontWeight = isCenter ? 700 : isBranch ? 600 : 500;
              const borderRadius = isCenter ? 16 : 12;
              const strokeWidth = isCenter ? 3 : isBranch ? 2.5 : 2;

              const measure = measureText(node.label, fontSize, node.w - NODE_PADDING_X * 2);
              const lineHeight = fontSize * 1.3;
              const textY = -(measure.height - lineHeight) / 2;

              // Unique key to avoid conflicts (e.g. "mission" is both chapter and topic)
              const nodeKey = `${node.type}-${node.id}`;

              return (
                <g
                  key={nodeKey}
                  className={`node-group node-${node.type}`}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => !isCenter && openTopic(node.id)}
                  onKeyDown={(e: React.KeyboardEvent) => { if ((e.key === "Enter" || e.key === " ") && !isCenter) { e.preventDefault(); openTopic(node.id); }}}
                  tabIndex={isCenter ? -1 : 0}
                  role={isCenter ? undefined : "button"}
                  aria-label={isCenter ? undefined : `${node.label} - дэлгэрэнгүй`}
                  style={{ cursor: isCenter ? "default" : "pointer" }}
                >
                  {/* Node background */}
                  <rect
                    x={-node.w / 2}
                    y={-node.h / 2}
                    width={node.w}
                    height={node.h}
                    rx={borderRadius}
                    ry={borderRadius}
                    fill="#121214"
                    stroke={node.color}
                    strokeWidth={strokeWidth}
                    filter="drop-shadow(0 4px 12px rgba(0,0,0,0.4))"
                  />

                  {/* Node label */}
                  <text
                    x="0"
                    y={textY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#fafafa"
                    fontSize={fontSize}
                    fontWeight={fontWeight}
                    fontFamily='"Noto Sans", "Segoe UI", system-ui, sans-serif'
                    style={{ userSelect: "none" }}
                  >
                    {measure.lines.map((line, i) => (
                      <tspan key={i} x="0" dy={i === 0 ? 0 : lineHeight}>
                        {line}
                      </tspan>
                    ))}
                  </text>

                  {/* Subtitle for center */}
                  {isCenter && (
                    <text
                      x="0"
                      y={textY + measure.height + 6}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#a1a1aa"
                      fontSize={10}
                      fontWeight={500}
                      fontFamily='"Noto Sans", "Segoe UI", system-ui, sans-serif'
                      letterSpacing="0.08em"
                      style={{ userSelect: "none", textTransform: "uppercase" }}
                    >
                      MGM121
                    </text>
                  )}

                  {/* Subtitle for branches - English title */}
                  {isBranch && (
                    <text
                      x="0"
                      y={textY + measure.height + 4}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#888"
                      fontSize={9}
                      fontWeight={400}
                      fontFamily='"Noto Sans", "Segoe UI", system-ui, sans-serif'
                      fontStyle="italic"
                      style={{ userSelect: "none" }}
                    >
                      {chapters.find(c => c.id === node.id)?.english}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Minimal UI controls */}
      <div className="controls" aria-label="Зураглалын удирдлага">
        <button className="control-btn" onClick={() => zoom(1.25)} aria-label="Томруулах (+25%)"><Icon name="fit" size={18} /></button>
        <button className="control-btn" onClick={() => zoom(0.8)} aria-label="Жижигрүүлэх (-20%)"><Icon name="info" size={18} /></button>
        <button className="control-btn" onClick={resetView} aria-label="Эхний нүдэнд буцах"><Icon name="fit" size={18} style={{ transform: "rotate(45deg)" }} /></button>
        <button className="control-btn" onClick={() => setShowTeam(true)} aria-label="Багийн гишүүд харах"><Icon name="user" size={18} /></button>
      </div>

      {/* Topic detail modal */}
      {selectedTopic && (
        <TopicDetail
          topic={selectedTopic}
          accent={topicAccentMap[selectedTopic.id] || "#60a5fa"}
          onClose={() => setSelectedTopic(null)}
        />
      )}

      {/* Team modal */}
      <TeamModal isOpen={showTeam} onClose={() => setShowTeam(false)} />
    </div>
  );
}