import React from 'react';
import { Upload, Button, message } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { readPsd, type Psd } from 'ag-psd';

interface ToolbarProps {
  onPsdLoaded: (psd: Psd) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ onPsdLoaded }) => {
  const handleUpload = async (file: File) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      // 读取 PSD，确保获取图层图像数据
      const psd = readPsd(arrayBuffer, {
        skipLayerImageData: false,
        skipThumbnail: true,
      });
      console.log('Parsed PSD:', psd);
      onPsdLoaded(psd);
    } catch (error) {
      console.error('PSD parsing error:', error);
      message.error('PSD 解析失败');
    }
    return false; // 阻止默认上传行为
  };

  return (
    <div>
      <Upload
        accept=".psd"
        beforeUpload={handleUpload}
        showUploadList={false}
      >
        <Button icon={<UploadOutlined />}>打开 PSD</Button>
      </Upload>
    </div>
  );
};

export default Toolbar;
