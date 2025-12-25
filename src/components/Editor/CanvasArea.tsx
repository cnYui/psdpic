import React, { useEffect, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Group, Rect } from 'react-konva';
import type { Psd, Layer as PsdLayer } from 'ag-psd';

interface CanvasAreaProps {
  psdData: Psd | null;
  scale: number;
  selectedLayerId: string;
  onSelectLayer: (id: string) => void;
}

const RenderLayer: React.FC<{ 
  layer: PsdLayer; 
  layerId: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}> = ({ layer, layerId, isSelected, onSelect }) => {
  const [imageObj, setImageObj] = useState<HTMLCanvasElement | HTMLImageElement | undefined>(undefined);
  const width = (layer as any).width ?? ((layer.right ?? 0) - (layer.left ?? 0));
  const height = (layer as any).height ?? ((layer.bottom ?? 0) - (layer.top ?? 0));

  useEffect(() => {
    // 移除之前的详细日志，只在必要时调试
    // console.log('Rendering Layer:', layer.name, ...);

    if (layer.canvas) {
      // 尝试将 Canvas 转换为 Image 对象，确保 Konva 能正确渲染
      try {
        const sourceCanvas = layer.canvas as HTMLCanvasElement;
        
        // 调试：检查 Canvas 是否有内容
        const dataUrl = sourceCanvas.toDataURL();
        console.log(`Layer ${layer.name} canvas dataURL length:`, dataUrl.length);
        if (dataUrl === 'data:,') {
          console.warn(`Layer ${layer.name} canvas is empty!`);
        }

        const img = new Image();
        img.onload = () => {
          setImageObj(img);
        };
        img.src = dataUrl;
      } catch (e) {
        console.error('Error converting canvas to image for layer:', layer.name, e);
        // Fallback
        setImageObj(layer.canvas as HTMLCanvasElement);
      }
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
        {/* 移除 reverse()，假设 ag-psd 顺序是从底到顶，或者我们需要从顶到底？ 
            通常 PhotoShop 图层面板是从上到下。数组 0 是最上面的。
            Konva 渲染顺序是：先渲染的在下面。
            所以如果数组 0 是最上面的，我们需要把它最后渲染 -> reverse()。
            但如果 BG 01 (背景) 在数组里是 0，且被 reverse() 到了最后，它就覆盖了其他。
            尝试不 reverse，看看效果。
        */}
        {layer.children.map((child, i) => {
          const childId = `${layerId}-${i}`;
          return (
            <RenderLayer 
              key={i} 
              layer={child} 
              layerId={childId}
              isSelected={false} // 暂时简化，Group 内部子图层的选择逻辑需要更复杂的 ID 传递
              onSelect={onSelect}
            />
          );
        })}
      </Group>
    );
  }

  // 如果是普通图层
  if (!imageObj) return null;

  return (
    <Group>
      <KonvaImage
        image={imageObj}
        x={layer.left}
        y={layer.top}
        width={width}
        height={height}
        opacity={layer.opacity != null ? layer.opacity : 1}
        draggable
        onClick={() => onSelect(layerId)}
        onTap={() => onSelect(layerId)} // 触摸屏支持
        stroke={isSelected ? '#1890ff' : undefined} // 选中时显示蓝色边框
        strokeWidth={isSelected ? 2 / (window.devicePixelRatio || 1) : 0}
      />
      {/* 调试：显示图层名称 */}
      {/* <Text text={layer.name} x={layer.left} y={layer.top} fill="red" fontSize={20} /> */}
    </Group>
  );
};

const CanvasArea: React.FC<CanvasAreaProps> = ({ psdData, scale, selectedLayerId, onSelectLayer }) => {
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
      background: '#fff',
      border: '1px solid #ccc' // 添加边框以便调试
    }}>
      <Stage 
        width={psdData.width * scale} 
        height={psdData.height * scale} 
        scaleX={scale} 
        scaleY={scale}
        style={{ background: 'transparent' }} // 确保 Stage 背景透明
      >
        <Layer>
          {/* 调试：添加一个红色矩形，验证 Konva 是否工作 */}
          {/* <Rect x={10} y={10} width={100} height={100} fill="red" draggable /> */}
          
          {/* PSD 根节点的 children 也不 reverse */}
          {psdData.children && psdData.children.map((child, i) => {
            const layerId = `0-${i}`; // 匹配 LayerPanel 的 ID 生成逻辑 (假设根是 '0')
            return (
              <RenderLayer 
                key={i} 
                layer={child} 
                layerId={layerId}
                isSelected={selectedLayerId === layerId}
                onSelect={onSelectLayer}
              />
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
};

export default CanvasArea;
