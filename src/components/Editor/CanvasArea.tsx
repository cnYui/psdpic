import React, { useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Group } from 'react-konva';
import type { Psd, Layer as PsdLayer } from 'ag-psd';

interface CanvasAreaProps {
  psdData: Psd | null;
  scale: number;
}

const RenderLayer: React.FC<{ layer: PsdLayer }> = ({ layer }) => {
  const [imageObj, setImageObj] = useState<HTMLCanvasElement | HTMLImageElement | undefined>(undefined);
  const width = (layer as any).width ?? ((layer.right ?? 0) - (layer.left ?? 0));
  const height = (layer as any).height ?? ((layer.bottom ?? 0) - (layer.top ?? 0));

  useEffect(() => {
    if (layer.canvas) {
      setImageObj(layer.canvas as HTMLCanvasElement);
    } else if (layer.imageData) {
      // 如果只有 ImageData，创建一个临时的 canvas
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const imageData = new ImageData(
          layer.imageData.data as any,
          width,
          height
        );
        ctx.putImageData(imageData, 0, 0);
        setImageObj(canvas);
      }
    }
  }, [layer, width, height]);

  if (layer.hidden) return null;

  // 如果是组
  if (layer.children && layer.children.length > 0) {
    // ...
    return (
      <Group draggable>
        {[...layer.children].reverse().map((child, i) => (
          <RenderLayer key={i} layer={child} />
        ))}
      </Group>
    );
  }

  // 如果是普通图层
  if (!imageObj) return null;

  return (
    <KonvaImage
      image={imageObj}
      x={layer.left}
      y={layer.top}
      width={width}
      height={height}
      opacity={layer.opacity != null ? layer.opacity : 1}
      draggable
    />
  );
};

const CanvasArea: React.FC<CanvasAreaProps> = ({ psdData, scale }) => {
  if (!psdData) {
    return <div style={{ color: '#999' }}>请上传 PSD 文件</div>;
  }

  // 计算居中位置
  // 简单起见，暂时不居中，或者固定 Stage 大小
  // 最好是 Stage 大小 = PSD 大小，然后外层容器支持滚动或缩放
  // 这里先做简单的

  return (
    <div style={{ 
      width: psdData.width * scale, 
      height: psdData.height * scale,
      boxShadow: '0 0 10px rgba(0,0,0,0.1)',
      background: '#fff'
    }}>
      <Stage width={psdData.width} height={psdData.height} scaleX={scale} scaleY={scale}>
        <Layer>
          {/* PSD 根节点的 children 也是需要反转顺序渲染 */}
          {psdData.children && [...psdData.children].reverse().map((child, i) => (
            <RenderLayer key={i} layer={child} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default CanvasArea;
