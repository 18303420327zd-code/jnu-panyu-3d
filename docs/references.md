# 建模说明与参考资料

## 第五版修改

- 暨南大学伯明翰大学联合学院沿用原白模组的第二个底面。墙体直接使用全部 15 个顶点。保留原白模组两个轮廓、中心坐标和高度数据，点击事件分别识别对应部位。正面取自实地照片，入口朝向与侧背面近似。
- [B 组团校方照片](https://jjc.jnu.edu.cn/2017/0714/c5035a150086/page.htm) 及 [D 组团校方照片](https://jjc.jnu.edu.cn/2017/0714/c5035a150083/page.htm) 用于修正门廊、屋面、窗格和天窗。B 组团有[环境与气候学院](https://panyu.jnu.edu.cn/2021/0628/c28011a633961/page.htm)的办公场地，可查阅[环境学院 B3 活动](https://cec.jnu.edu.cn/2022/0225/c11413a681069/page.htm)和[光子技术研究院 B4 办公室](https://ipt.jnu.edu.cn/ofsc/2019/0716/c36399a714163/page.htm)。B1 的[祈福楼命名记录](https://xy.jnu.edu.cn/_upload/article/files/db/fa/cef677c841289e7f0a3a48b5dbee/ecae9625-cc44-47af-bd82-2b2c4fb06f39.pdf#page=47)见校友刊物。
- D 组团有多个学院共用。可核对 [D1 经管](https://panyu.jnu.edu.cn/_s131/2021/0628/c28011a633909/page.psp)、[D2 生物材料](https://chemmatexpcent.jnu.edu.cn/2024/0709/c35939a817650/page.htm)、[D3 分析化学](https://chemmatexpcent.jnu.edu.cn/2024/0709/c35939a817654/page.htm)、[D4 仪器分析](https://chemmatexpcent.jnu.edu.cn/2024/0709/c35939a817658/page.htm)和[药学院办公室](https://panyu.jnu.edu.cn/2021/0628/c28011a633921/page.htm)。楼栋用途列举了公开资料中的部分地点。
- [F1 化学与材料学院](https://chemmatexpcent.jnu.edu.cn/35921/list.htm) 和 [F2 药学院](https://lab.jnu.edu.cn/2021/0907/c16274a647517/page.htm) 按实地照片分别补充正面，分界、侧背立面和尺寸按总图与楼高近似。
- [湖景餐厅](https://panyu.jnu.edu.cn/40640/list.htm) 在图书馆临湖负一层，[东侧位置参考](https://www.sohu.com/a/898994311_121061786)。[肯德基门店地址](https://drivethruindex.com/restaurants/cn/gd/%E5%B9%BF%E5%B7%9E/kfc-VAC022?lang=zh-hans) 为图书馆负一层自编 1 号，西侧位置待核。两处白色字牌只标示位置，未采用其他分餐点的照片。
- 原始照片和外部视频未打包。网页和建筑模型自带几何与字牌。若重做底图数据，先执行 geometry.py，再依次执行 node place.cjs 和 node places5.cjs，然后构建网页。

## 第四版修改

- 春晖园为第二食堂，位于第一食堂前方。根据 5 张实拍制作了门厅、外廊、外楼梯及钟楼，钟面为固定示意。
- 西亚兴安生活服务中心移至 T3 和 T4 之间靠近山顶公园的一侧。按 3 张照片制作招牌、格栅和商铺。原先误标的两处轮廓暂作待核建筑。
- 人才公寓 1–4 栋依据两张未注明楼号的高层照片共用外观，未逐栋核实。原始照片未打包。
- 移除恒大楼往东门方向路口误画的两段水面。保留西区游泳池。

## 还原范围

- 依据实拍特征制作南门、镜湖双桥、五洲广场、图书馆、恒大楼、B／D／F 组团、法学院及体育馆。双桥共用参考视角。雕塑为姿态概括，体育馆入口朝向有待复核。
- 第三版新增裕华堂、门诊楼、东看台及西区泳池近景，校正 T1–T4 深色裙楼和端塔。T5、T10–T12 沿用上版的同类参考标识。部分细节如裕华堂主入口方向仍待核对。门诊楼朝向依据 B 站从泳池方向拍摄的画面推定。
- 「图层」中的「西区方案预览」为独立选项。T6–T9 和 T14–T20 默认使用 T2–T4 的立面样式。N4 及连廊默认保留白模。校方交付公告的配图在施工期已经出现，无法证明竣工外立面。预览仅据图表达浅色端墙、纵向色带、深色基座和食堂玻璃外框，窗格比例与数量为示意。关闭预览即可恢复默认外观，导出的 GLB 不含方案层。
- 人才公寓 5–6 栋、幼儿园和动力保障楼等缺少能确认楼号及外观的资料，仍保留白模。规划建筑仍在单独的图层中。白色只表示缺少外观依据，不代表建筑未交付。
- 以现场照片和公开影像中可辨认的构件为外观参考。手工推估了开间、深度、高度、局部遮挡及侧背立面，部分同类构件重复使用。字牌使用本地字体近似。光照、树木及铺地用于展示。不能用作竣工记录。

## 参考资料

[校区地图](https://panyu.jnu.edu.cn/40513/main.htm) · [总图](https://ghzyj.gz.gov.cn/attachment/7/7638/7638834/9772735.pdf) · [西区宿舍与 N4](https://ghzyj.gz.gov.cn/attachment/7/7664/7664101/9868789.pdf) · [T6 和 T7](https://ghzyj.gz.gov.cn/attachment/7/7666/7666333/9876252.pdf) · [学校俯瞰图](https://news.jnu.edu.cn/wap/content/202411/29/c3844.html)

采用 Three.js，许可见 [THREE-LICENSE](../THREE-LICENSE)。个人制作，非校方发布。

### 建筑实拍索引

- [番禺校区校园风光](https://panyu.jnu.edu.cn/40521/list.htm) · [四海书院校园图集](https://shsy.jnu.edu.cn/40943/list.htm)
- [镜湖东桥步行](https://www.bilibili.com/video/BV1sG411j7vW/?t=54) · [图书馆临湖面](https://www.bilibili.com/video/BV1sG411j7vW/?t=103)
- [教学楼双院落](https://www.bilibili.com/video/BV1KP4y147tJ/?t=54) · [体育馆](https://www.bilibili.com/video/BV1KP4y147tJ/?t=66) · [南门](https://www.bilibili.com/video/BV1KP4y147tJ/?t=138)
- [法学院与宿舍区](https://www.bilibili.com/video/BV1bh4y1S7QT/?t=16) · [B、D 组团](https://www.bilibili.com/video/BV1bh4y1S7QT/?t=50)
- [实验楼航拍](https://www.bilibili.com/video/BV11h411A7Eg/?t=42) · [东侧组团屋面](https://www.bilibili.com/video/BV11h411A7Eg/?t=108)

参考了 [swjtu-3d](https://github.com/mukiiiina/swjtu-3d) 的校园地图交互与程序化建模思路。此版使用本项目的建筑数据和网格代码。外部照片与视频仅用于观察，无影像文件随包分发。

### 第三版核对资料

- [裕华堂屋顶及街角](https://jjc.jnu.edu.cn/2017/0714/c5035a150077/page.htm) · [正门楼梯和题字](https://panyu.jnu.edu.cn/40640/list.htm)
- [门诊楼正门](https://jjc.jnu.edu.cn/2017/0714/c5035a150080/page.htm) · [门诊楼与泳池航拍](https://www.bilibili.com/video/BV1bh4y1S7QT/?t=16)
- [宿舍 T1 至 T4 合照](https://jjc.jnu.edu.cn/2017/0714/c5035a150085/page.htm)
- [看台正面](https://panyu.jnu.edu.cn/2024/0920/c27109a821206/page.htm) · [跑道和体育馆近照](https://panyu.jnu.edu.cn/2026/1112/c27109a866597/page.htm)
- [西区交付公告](https://jjc.jnu.edu.cn/2026/1027/c4802a865579/page.htm) · [项目施工期配图](https://www.gcpo.com.cn/gcpo/c100055/202606/b810f49f57344ff785b58f2a1710969d.shtml) · [公寓一期验收记录](https://www.gcpo.com.cn/gcpo/xwdt/202508/9748fb7c70a648648df5cdbede4e0fa3.shtml)
