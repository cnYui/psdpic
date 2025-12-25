import React from 'react';
import { Tree } from 'antd';
import type { Psd, Layer } from 'ag-psd';
import { FolderOutlined, FileImageOutlined } from '@ant-design/icons';

interface LayerPanelProps {
  psdData: Psd | null;
  selectedLayerId: string;
  onSelectLayer: (id: string) => void;
}

const LayerPanel: React.FC<LayerPanelProps> = ({ psdData, selectedLayerId, onSelectLayer }) => {
  if (!psdData) return <div style={{ padding: 20 }}>暂无图层信息</div>;

  const convertToTreeData = (layers: Layer[], parentKey: string = '0'): any[] => {
    return layers.map((layer, index) => {
      const key = `${parentKey}-${index}`;
      const isGroup = layer.children && layer.children.length > 0;
      
      return {
        title: layer.name || `Layer ${index}`,
        key: key,
        icon: isGroup ? <FolderOutlined /> : <FileImageOutlined />,
        children: layer.children ? convertToTreeData(layer.children, key) : [],
        isLeaf: !isGroup,
      };
    });
  };

  const treeData = psdData.children ? convertToTreeData(psdData.children) : [];

  return (
    <div style={{ padding: '10px 0', height: '100%', overflowY: 'auto' }}>
      <h3 style={{ padding: '0 15px', marginBottom: 10 }}>图层</h3>
      <Tree
        showIcon
        defaultExpandAll
        treeData={treeData}
        selectedKeys={[selectedLayerId]}
        onSelect={(selectedKeys) => {
          if (selectedKeys.length > 0) {
            onSelectLayer(selectedKeys[0] as string);
          } else {
            onSelectLayer('');
          }
        }}
      />
    </div>
  );
};

export default LayerPanel;
