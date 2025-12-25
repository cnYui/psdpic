import React from 'react';
import { Tree } from 'antd';
import type { Psd, Layer } from 'ag-psd';
import { FolderOutlined, FileImageOutlined } from '@ant-design/icons';

interface LayerPanelProps {
  psdData: Psd | null;
}

const LayerPanel: React.FC<LayerPanelProps> = ({ psdData }) => {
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
        selectable
        onSelect={(selectedKeys) => {
          console.log('Selected:', selectedKeys);
        }}
      />
    </div>
  );
};

export default LayerPanel;
