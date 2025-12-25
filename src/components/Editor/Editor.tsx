import React, { useState } from 'react';
import { Layout, message } from 'antd';
import Toolbar from './Toolbar';
import LayerPanel from './LayerPanel';
import CanvasArea from './CanvasArea';
import type { Psd } from 'ag-psd';

const { Header, Sider, Content } = Layout;

const Editor: React.FC = () => {
  const [psdData, setPsdData] = useState<Psd | null>(null);
  const [scale] = useState(1);

  const handlePsdLoaded = (data: Psd) => {
    setPsdData(data);
    message.success('PSD 加载成功');
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Header style={{ background: '#fff', padding: '0 20px', display: 'flex', alignItems: 'center', borderBottom: '1px solid #f0f0f0' }}>
        <h2 style={{ margin: '0 20px 0 0' }}>PSD Editor</h2>
        <Toolbar onPsdLoaded={handlePsdLoaded} />
      </Header>
      <Layout>
        <Content style={{ position: 'relative', background: '#e0e0e0', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <CanvasArea psdData={psdData} scale={scale} />
        </Content>
        <Sider width={300} theme="light" style={{ borderLeft: '1px solid #f0f0f0' }}>
          <LayerPanel psdData={psdData} />
        </Sider>
      </Layout>
    </Layout>
  );
};

export default Editor;
