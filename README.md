# 漫游暨南 · 番禺校区

> **源码公开 · 仅限非商业使用**
>
> 本项目原创内容仅限非商业使用。允许在许可范围内学习、修改和分享。未经另行书面授权，禁止转售、广告变现、集成到商业产品或用于收费项目交付。分发时请随附[许可全文](LICENSE)并保留原有声明。第三方内容适用各自的许可。

用 Three.js 构建的暨南大学番禺校区三维地图。可以搜索楼栋和地点、切换俯视与斜视、查看规划图层，也可以从 25 个建筑近景中选择视角。

![校园全景](docs/overview.jpg)

## 直接打开

下载并解压整个项目，双击根目录的 [index.html](index.html)，用支持 WebGL 2 的浏览器打开。地图、建筑和近景可以离线浏览。访问外部实拍链接时需要联网。

| 操作 | 方法 |
| --- | --- |
| 移动地图 | 左键或单指拖动。向下拖可看到上方区域 |
| 旋转与俯仰 | 点击右侧「旋转」后左键拖动。再点一次或按 Esc 返回平移。也可以按住 Shift 拖动 |
| 缩放 | 滚轮、双指捏合或右侧加减按钮 |
| 查找地点 | 按 / 搜索楼号或名称，点建筑查看详情 |
| 浏览近景 | 选择「看建筑」，按左右方向键切换，按 Esc 返回地图 |

## 从源码构建

项目已包含地图数据。使用 Node.js 24 和 npm，在项目根目录运行以下命令。

    npm ci
    npm run build

构建会更新根目录的 index.html。网页内嵌渲染库、模型与界面，单独复制这一个文件也能运行。提交源码修改前请重新构建，以保持网页和源码一致。

## 测试与模型导出

以下命令使用已安装的 Google Chrome。也可以将环境变量 CHROME_PATH 设为本机 Chrome 或 Chromium 可执行文件的绝对路径。

    npm test
    npm run glb

测试会离线打开 index.html，检查搜索、近景、拖动、旋转和触屏操作，截图保存在 ref 目录。导出命令生成 jnu-panyu-3d.glb，并重新读取检查建筑尺寸。模型单位为米，Y 轴向上，包含建筑及字牌。地面、水面、树木和交互界面仅在网页版展示。

## 目录与数据

| 文件 | 用途 |
| --- | --- |
| app.js、tour.js | 地图操作、搜索、图层、近景与资料链接 |
| scene.js、architecture.js | 建筑网格、立面细节和场景组织 |
| ground.js、garden.js | 道路、湖面、铺地与植被 |
| model.json | 网页直接使用的建筑、地形与树木数据 |
| page.html、style.css、build.cjs | 网页模板、样式和打包脚本 |
| model-export.js、model-export.cjs | GLB 导出与校验 |

仅在需要从 shapes.json 重建底图时才需要 Python 和 Shapely。已用 Python 3.11 和 Shapely 2.2.0 验证。以下命令会**覆盖 model.json**，请先保存手工修改。

    python -m pip install -r requirements.txt
    python geometry.py
    node place.cjs
    node places5.cjs
    npm run build

平面坐标以图纸局部左上角为原点，X 轴向东，Z 轴向南。每单位约 0.604 米。

## 资料与许可

这是个人制作的校园导览。部分楼栋、绿化、商铺位置及立面为近似表达，白模表示缺少已核实的外观资料。请勿用于测量或现场导航。

[建模说明与参考资料](docs/references.md) 记录了校方资料、规划图及影像来源。项目未打包参考照片和视频。Three.js 的许可声明见 [THREE-LICENSE](THREE-LICENSE)，仅适用于该依赖。
