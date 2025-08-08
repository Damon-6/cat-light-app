import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { ChevronUp, ChevronDown, Sun, Droplet, Maximize, Minimize, Info, Share2 } from "lucide-react";
import './App.css';

function App() {
  // 状态管理
  const [color, setColor] = useState('#FFF4E0'); // 默认暖白色
  const [brightness, setBrightness] = useState(70);
  const [saturation, setSaturation] = useState(50);
  const [isControlsExpanded, setIsControlsExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 预设颜色
  const presetColors = [
    { name: '暖白', value: '#FFF4E0' },
    { name: '冷白', value: '#F0F8FF' },
    { name: '柔粉', value: '#FFE4E1' },
    { name: '淡黄', value: '#FFFACD' },
    { name: '淡蓝', value: '#E6F3FF' },
    { name: '薄荷', value: '#E0FFF0' },
    { name: '淡紫', value: '#E6E6FA' },
    { name: '珊瑚', value: '#FFE5CC' },
  ];

  // 处理全屏切换
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  // 监听全屏状态变化
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // 计算当前背景样式
  const backgroundStyle = {
    backgroundColor: color,
    filter: `brightness(${brightness}%) saturate(${saturation}%)`,
  };

  // 分享当前设置
  const shareSettings = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('color', encodeURIComponent(color));
    url.searchParams.set('brightness', brightness);
    url.searchParams.set('saturation', saturation);
    
    // 如果浏览器支持分享API
    if (navigator.share) {
      navigator.share({
        title: '小猫补光灯',
        text: '我的补光灯设置',
        url: url.toString()
      }).catch(console.error);
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(url.toString()).then(() => {
        alert('链接已复制到剪贴板');
      }).catch(console.error);
    }
  };

  return (
    <div className="light-app" style={backgroundStyle}>
      {/* 中央Logo */}
      <div className="center-logo">
        <h1>小猫补光灯</h1>
        <p>点击下方色块切换颜色</p>
      </div>

      {/* 控制面板 */}
      <div className={cn(
        "controls-panel",
        isControlsExpanded ? "expanded" : "collapsed"
      )}>
        <div className="panel-header" onClick={() => setIsControlsExpanded(!isControlsExpanded)}>
          {isControlsExpanded ? <ChevronDown /> : <ChevronUp />}
        </div>

        {/* 颜色选择器 - 始终可见 */}
        <div className="color-selector">
          {presetColors.map((preset) => (
            <button
              key={preset.value}
              className={cn("color-button", color === preset.value && "active")}
              style={{ backgroundColor: preset.value }}
              onClick={() => setColor(preset.value)}
              title={preset.name}
            />
          ))}
        </div>

        {/* 扩展控制面板 */}
        {isControlsExpanded && (
          <div className="expanded-controls">
            <div className="control-group">
              <div className="control-label">
                <Sun size={18} />
                <span>亮度</span>
              </div>
              <Slider
                defaultValue={[brightness]}
                min={10}
                max={100}
                step={1}
                onValueChange={(values) => setBrightness(values[0])}
                className="brightness-slider"
              />
              <span className="value-display">{brightness}%</span>
            </div>

            <div className="control-group">
              <div className="control-label">
                <Droplet size={18} />
                <span>饱和度</span>
              </div>
              <Slider
                defaultValue={[saturation]}
                min={0}
                max={200}
                step={1}
                onValueChange={(values) => setSaturation(values[0])}
                className="saturation-slider"
              />
              <span className="value-display">{saturation}%</span>
            </div>

            <div className="action-buttons">
              <Button variant="ghost" size="icon" onClick={toggleFullscreen} title="全屏模式">
                {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
              </Button>
              <Button variant="ghost" size="icon" onClick={shareSettings} title="分享设置">
                <Share2 size={20} />
              </Button>
              <Button variant="ghost" size="icon" title="关于">
                <Info size={20} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;