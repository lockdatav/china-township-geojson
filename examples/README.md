# 示例代码

三个示例都读取仓库根目录的 `data/jingning.json`（甘肃省静宁县，25 个乡镇街道）。

## 运行

浏览器不允许 `file://` 页面读取本地 JSON，必须起一个本地服务器：

```bash
# 在仓库根目录执行
python -m http.server 8000

# 或
npx serve .
```

然后打开：

- ECharts 示例：<http://localhost:8000/examples/echarts.html>
- Leaflet 示例：<http://localhost:8000/examples/leaflet.html>

`coord-convert.js` 是纯函数模块，不需要服务器：

```bash
node examples/coord-convert.js
```

## 三个示例分别演示什么

### `echarts.html`

用 ECharts 5 渲染乡镇级地图。覆盖四个最容易出错的点：

1. `echarts.registerMap()` 必须在 `setOption()` **之前**调用
2. `series.map` 的名字必须和 `registerMap` 的第一个参数完全一致
3. `series.data[].name` 必须和 `properties.name` **完全一致**（「灵芝乡」不能简写成「灵芝」）
4. `nameProperty` 默认就是 `name`，本数据集正好符合，不用改

图上的数值是演示用的随机数，不是真实统计指标。

### `leaflet.html`

用 Leaflet 1.9 + OSM 底图叠加边界。

本数据是 WGS84，OSM 也是 WGS84（Web 墨卡托投影），**不需要任何坐标转换**就能严丝合缝对上。

如果换成高德 / 腾讯（GCJ-02）或百度（BD-09）底图，就必须先转换，否则偏移 100—700 米。

### `coord-convert.js`

WGS84 ↔ GCJ-02 ↔ BD-09 六向转换，纯函数、零依赖，浏览器和 Node 都能用。

包含一个 `transformGeoJSONInPlace()`，可以原地批量转换整个 FeatureCollection，自动兼容 Polygon 与 MultiPolygon 混用的情况。

```javascript
const { transformGeoJSONInPlace, wgs84ToGcj02 } = require('./coord-convert.js');

const geojson = JSON.parse(fs.readFileSync('data/jingning.json', 'utf8'));
transformGeoJSONInPlace(geojson, wgs84ToGcj02);
// geojson 已被原地修改为 GCJ-02 坐标
```

## 常见坑

**地图一片空白，控制台没有报错**

检查 `series.data` 里的 name 是不是和 `properties.name` 一字不差。差一个「乡」字，那个区域就不着色——但底图边框还在，看起来像「加载成功了但没数据」。

**只有部分区域显示**

大概率是 MultiPolygon 被当成 Polygon 读了。本数据集约 8% 的乡镇是 MultiPolygon，坐标比 Polygon 多嵌套一层。用 `transformGeoJSONInPlace` 或自己写归一化都能解决。

**边界和底图对不上，偏移几百米**

坐标系错了。先确认底图用的是哪套坐标系，再决定转不转。不要试图用「整体平移」修正——偏移量随经纬度变化，不是常数。

**ECharts 卡顿**

单区县 25 个乡镇、800 KB 数据量下不应该卡。如果卡，通常是全国数据一次性加载了，或者 `roam: true` 配合高频重绘。全国数据必须按区县拆开按需加载。
