# zyulux

[Pages](web/) · [Objects](controls/)

公开仓库不包含照片和音频。安装 Python 3 与 FFmpeg 后，在仓库根目录执行 `python3 prepare.py`，从各项目公开版本下载本地预览资源。再运行 `python3 -m http.server 8000`。访问 localhost:8000。写作内容与服装收藏留在当前浏览器中。

## 网站来源

- Atelier North · Kaisei Sadatoki / Codrops，atelier-north，MIT。调整了导航、配色、字体加载和图像尺寸。
- Jonas Tanaka · Codrops，ContentLayoutTransition，MIT。Unsplash 摄影，调整标题、照片对比度和小屏布局。
- Form · Codrops，astro-shop-view-transitions，MIT。使用原版 Unsplash 商品图和页面过渡，重新排版并增加本地收藏。
- 手记 · 重写了上一版 ZenPen 的编辑界面和存储方式。首次使用时读取同一浏览器内的旧稿。题图选自大都会艺术博物馆开放馆藏 45680、40987、45774。

## 控件来源

光圈与计时盘使用 SVG。曲线使用 bezier-easing。其余控件使用 WaveSurfer.js 与 Regions、Cropper.js、iro.js、flatpickr。各作品在本地运行。音频取自 Codrops RecordPlayer 收录的 Ivan Chew《Old Man and the Sea II》，截取前 35 秒并淡出，CC BY 3.0，https://creativecommons.org/licenses/by/3.0/ 。

首页与裁图使用 Cassini 影像 PIA08832 和 PIA08329，NASA/JPL/Space Science Institute。字体为 Anton、Kode Mono 和 Lora。完整授权文本见 licenses 和 web/zen/license.md。
