import React from 'react';
import { LevelNodeDefinition, WorldNodeProgress } from '../../types';
import { WorldProgressionMap } from './WorldProgressionMap';

export interface MathMountainMapProps {
  nodes: LevelNodeDefinition[];
  nodeProgress: Record<string, WorldNodeProgress>;
  selectedNodeId: string;
  calmFocusMode: boolean;
  onSelectNode: (node: LevelNodeDefinition) => void;
}

export const MathMountainMap: React.FC<MathMountainMapProps> = ({
  nodes,
  nodeProgress,
  selectedNodeId,
  calmFocusMode,
  onSelectNode,
}) => {
  return (
    <WorldProgressionMap
      worldId="math-mountain"
      worldName="Math Mountain"
      accentColor="#1d4ed8"
      nodes={nodes}
      nodeProgress={nodeProgress}
      selectedNodeId={selectedNodeId}
      calmFocusMode={calmFocusMode}
      onSelectNode={onSelectNode}
    />
  );
};
