import type { ConceptMapData, ConceptMapNode } from '../types/ricerche';

export const DEFAULT_CONCEPT_MAP_ARROW_COLOR = '#1E3A8A';

export const CONCEPT_MAP_ARROW_COLORS = [
  { label: 'Blu Inchiostro', hex: '#1E3A8A' },
  { label: 'Blu Chiaro', hex: '#1D4ED8' },
  { label: 'Ottanio', hex: '#0F766E' },
  { label: 'Ocra Antico', hex: '#B45309' },
  { label: 'Terracotta', hex: '#9A3412' },
  { label: 'Salvia', hex: '#14532D' },
  { label: 'Ardesia', hex: '#475569' },
];

const DEFAULT_SLOT_LAYOUT: Array<{
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}> = [
  // Top row (3)
  { x: 20, y: 12, targetX: 40, targetY: 36 },
  { x: 50, y: 10, targetX: 50, targetY: 34 },
  { x: 80, y: 12, targetX: 60, targetY: 36 },
  // Left column (2)
  { x: 12, y: 38, targetX: 36, targetY: 44 },
  { x: 12, y: 63, targetX: 36, targetY: 56 },
  // Right column (2)
  { x: 88, y: 38, targetX: 64, targetY: 44 },
  { x: 88, y: 63, targetX: 64, targetY: 56 },
  // Bottom row (3)
  { x: 20, y: 88, targetX: 40, targetY: 64 },
  { x: 50, y: 90, targetX: 50, targetY: 66 },
  { x: 80, y: 88, targetX: 60, targetY: 64 },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampPercent(value: number, min = 5, max = 95): number {
  if (!Number.isFinite(value)) return 50;
  return clamp(Number(value.toFixed(2)), min, max);
}

export function createNodeId(index: number): string {
  return `cmnode_${Date.now().toString(36)}_${index}_${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

export function createDefaultConceptMapNodes(count = 10): ConceptMapNode[] {
  const total = Math.max(10, count);
  const nodes: ConceptMapNode[] = [];
  for (let i = 0; i < total; i++) {
    const slot = DEFAULT_SLOT_LAYOUT[i % DEFAULT_SLOT_LAYOUT.length];
    const ringOffset = Math.floor(i / DEFAULT_SLOT_LAYOUT.length) * 3;
    nodes.push({
      id: createNodeId(i),
      title: `Dettaglio ${i + 1}`,
      description: '',
      x: clampPercent(slot.x + ringOffset),
      y: clampPercent(slot.y + (i >= DEFAULT_SLOT_LAYOUT.length ? ringOffset : 0)),
      targetX: clampPercent(slot.targetX),
      targetY: clampPercent(slot.targetY),
    });
  }
  return nodes;
}

export function createEmptyConceptMap(): ConceptMapData {
  return {
    centerScale: 100,
    centerOffsetX: 0,
    centerOffsetY: 0,
    showArrows: true,
    arrowColor: DEFAULT_CONCEPT_MAP_ARROW_COLOR,
    nodes: createDefaultConceptMapNodes(10),
  };
}

export function createNextConceptMapNode(
  existingNodes: ConceptMapNode[]
): ConceptMapNode {
  const idx = existingNodes.length;
  const angle = ((idx * 47) % 360) * (Math.PI / 180);
  const rx = 38;
  const ry = 37;
  const x = clampPercent(50 + Math.cos(angle) * rx, 8, 92);
  const y = clampPercent(50 + Math.sin(angle) * ry, 10, 90);
  const targetX = clampPercent(50 + Math.cos(angle) * 12, 25, 75);
  const targetY = clampPercent(50 + Math.sin(angle) * 12, 25, 75);

  return {
    id: createNodeId(idx),
    title: `Dettaglio ${idx + 1}`,
    description: '',
    x,
    y,
    targetX,
    targetY,
  };
}

export function autoArrangeConceptMapNodes(
  nodes: ConceptMapNode[]
): ConceptMapNode[] {
  const total = nodes.length;
  if (total === 0) return [];

  if (total <= 10) {
    return nodes.map((node, i) => {
      const slot = DEFAULT_SLOT_LAYOUT[i];
      return {
        ...node,
        x: slot.x,
        y: slot.y,
        targetX: slot.targetX,
        targetY: slot.targetY,
      };
    });
  }

  // Distribute dynamically around an ellipse framing the central image
  return nodes.map((node, i) => {
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = clampPercent(50 + Math.cos(angle) * 40, 9, 91);
    const y = clampPercent(50 + Math.sin(angle) * 40, 10, 90);
    const targetX = clampPercent(50 + Math.cos(angle) * 14, 28, 72);
    const targetY = clampPercent(50 + Math.sin(angle) * 14, 28, 72);
    return { ...node, x, y, targetX, targetY };
  });
}
