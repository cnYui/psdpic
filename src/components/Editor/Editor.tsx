import React, { useState } from 'react';
import { Layout, message } from 'antd';
import Toolbar from './Toolbar';
import LayerPanel from './LayerPanel';
import CanvasArea from './CanvasArea';
import type { Psd } from 'ag-psd';

const { Header, Sider, Content } = Layout;

const Editor: React.FC = () => {
  const [psdData, setPsdData] = useState<Psd | null>(null);
  const [scale, setScale] = useState(1);
  const [selectedLayerId, setSelectedLayerId] = useState<string>('');

  const handlePsdLoaded = (data: Psd) => {
    setPsdData(data);
    setSelectedLayerId(''); // 重置选中状态
    
    // 计算自动缩放比例
    // 假设 Content 区域减去 Sidebar (300px) 和 Header (64px)
    // 简单估算：宽度 = window.innerWidth - 300 - 40(padding)
    // 高度 = window.innerHeight - 64 - 40(padding)
    const maxWidth = window.innerWidth - 340;
    const maxHeight = window.innerHeight - 100;
    
    const scaleX = maxWidth / data.width;
    const scaleY = maxHeight / data.height;
    
    // 取较小的缩放比例，并限制最大为 1
    const newScale = Math.min(scaleX, scaleY, 1);
    setScale(newScale); // 确保缩放不为 0
    
    message.success(`PSD 加载成功 (缩放: ${(newScale * 100).toFixed(0)}%)`);
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 20px', display: 'flex', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <h2 style={{ margin: '0 20px 0 0' }}>PSD Editor</h2>
        <Toolbar onPsdLoaded={handlePsdLoaded} />
      </Header>
      <Layout>
        <Content style={{ position: 'relative', background: '#e0e0e0', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <CanvasArea psdData={psdData} scale={scale} selectedLayerId={selectedLayerId} onSelectLayer={setSelectedLayerId} />
        </Content>
        <Sider width={300} theme="light" style={{ borderLeft: '1px solid #f0f0f0' }}>
          <LayerPanel psdData={psdData} selectedLayerId={selectedLayerId} onSelectLayer={setSelectedLayerId} />
        </Sider>
      </Layout>
    </Layout>
  );
};

export default Editor;
