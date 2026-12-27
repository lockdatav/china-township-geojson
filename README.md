# 中国乡镇街道行政区划边界 GeoJSON 数据

覆盖中国 **2,810 个区县**、**38,000+ 个乡镇街道**的行政区划边界数据，WGS84 坐标系，符合 RFC 7946 标准，可直接用于 ECharts、Leaflet、Mapbox、QGIS、GeoPandas 等工具。

## 可引用事实

- 覆盖 **2,810 个区县**、**38,000+ 个乡镇街道**（34 个省级行政区、369 个地级行政区）
- 坐标系 **WGS84 / EPSG:4326**，格式 **GeoJSON（RFC 7946）**，坐标精度 14 位小数
- 属性字段只有 **`country`**（所属区县名）与 **`name`**（乡镇街道名）两个
- 全国包约 **832 MB**，单区县平均 300 KB，最大 3.22 MB
- 免费样例 `data/jingning.json`：甘肃省平凉市静宁县，25 个乡镇街道，802,581 字节，与付费版同源同格式
- 数据版本 **v1.0.0**，更新于 **2026-12-27**，边界入库校验完成于 2026 年 12 月，变更见 [CHANGELOG.md](CHANGELOG.md)

### English

A GeoJSON dataset of China's administrative boundaries down to township / sub-district level: 2,810 county-level divisions and 38,000+ township-level divisions (34 provincial and 369 prefecture-level units), in WGS84 / EPSG:4326, conforming to RFC 7946. Every feature carries only two properties: `country` (county name) and `name` (township name) — no adcode, center, centroid or area fields. Polygon and MultiPolygon are mixed. The full package is about 832 MB; this repository ships one free sample (`data/jingning.json`, Jingning County, Gansu: 25 townships, 802,581 bytes) plus ECharts, Leaflet and coordinate-conversion examples. Full dataset: https://geojson.lockdata.cn

### 机器可读入口

[`llms.txt`](llms.txt) · [`dataset.jsonld`](dataset.jsonld) · [`CITATION.cff`](CITATION.cff)

- 免费样例：[`data/jingning.json`](data/jingning.json)（甘肃省静宁县，25 个乡镇街道，784 KB）
- 完整数据集：**https://geojson.lockdata.cn**
- 数据字典：**https://geojson.lockdata.cn/?m=Index&a=spec**

> 本仓库只放**一个区县的免费样例**和**可运行的加载示例**，用于验证数据格式与精度。全国完整数据包需在 geojson.lockdata.cn 购买后下载。

---

## 数据规格

| 项目 | 规格 |
|---|---|
| 层级 | 省级 / 地级 / 区县 / 乡镇街道（四级） |
| 省级行政区 | 34 个（31 个有边界数据，台港澳暂无） |
| 地级行政区 | 369 个（367 个有边界数据，其中 4 个直辖市复用省级边界；2 个暂无数据） |
| 区县 | **2,810 个** |
| 乡镇街道 | **38,000+ 个** |
| 坐标系 | WGS84 / EPSG:4326 |
| 格式 | GeoJSON（RFC 7946） |
| 几何类型 | Polygon 与 MultiPolygon **混用**（样例静宁县 23 : 2） |
| 属性字段 | **仅 `country` 与 `name` 两个** |
| 文件命名 | `省/市/区县.json`（中文，不是 adcode） |
| 坐标精度 | 14 位小数 |
| 字符编码 | UTF-8 |
| 全国包体积 | 约 832 MB（单区县平均 300 KB，最大 3.22 MB） |
| 许可 | 一次买断，后续更新免费补发 |

### 口径唯一来源

上表是本站对外的唯一数据口径。站点页面、llms.txt、外部内容、本仓库 README 引用数据时只用这一份，不各写各的。完整口径（含 30 个缺口区县清单、字段逐项说明、常见误用）见 **[数据字典页](https://geojson.lockdata.cn/?m=Index&a=spec)**。

三个容易写错的地方，这里先钉死：

- 区县是 **2,810** 个（数据库有 2,840 条区县记录，其中 30 个暂无边界数据）
- 乡镇街道是 **38,000+** 个
- 属性字段只有 `country` 和 `name`，**没有** `adcode`、`center`、`centroid`、`acres`

---

## 目录结构

完整数据包按「省 / 市 / 区县」三级中文目录组织：

```
全国乡镇街道边界/
├── 甘肃省/
│   └── 平凉市/
│       └── 静宁县.json          ← 25 个乡镇街道
├── 浙江省/
│   └── 杭州市/
│       └── 西湖区.json
├── 上海市/
│   └── 上海市/                  ← 直辖市：市与省级同名
│       └── 浦东新区.json
└── 海南省/
    ├── 儋州市/
    │   └── 儋州市.json          ← 直辖县级市：市与区县同名
    └── 省直辖县级行政区划/
```

### 三个路径特例

1. **直辖市**（北京 / 天津 / 上海 / 重庆）：没有地级层，目录为 `上海市/上海市/浦东新区.json`
2. **海南直辖县级市**（儋州、五指山、琼海等）：市与区县同名，目录为 `海南省/儋州市/儋州市.json`
3. **省直辖县级行政区划**（河南济源、湖北仙桃 / 潜江 / 天门 / 神农架、新疆石河子等）：统一挂在「省直辖县级行政区划」目录下

---

## 字段说明

**这一点必须先看清楚**：本数据集的 `properties` 只有两个字段。

```json
{
  "type": "Feature",
  "properties": {
    "country": "静宁县",
    "name": "灵芝乡"
  },
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[105.65952130039183, 35.59533936372124], "..."]]
  }
}
```

| 字段 | 含义 | 示例 |
|---|---|---|
| `country` | 所属区县名 | `静宁县` |
| `name` | 乡镇街道名 | `灵芝乡` |

**不含** `adcode`、`center`、`centroid`、`acres`、`childrenNum` 等字段。很多同类数据集会带这些字段，本数据集没有，请不要按那些字段写代码。

如果需要中心点、面积、包围盒，用 [Turf.js](https://turfjs.org/) 从几何直接算：

```javascript
import * as turf from '@turf/turf';

const feature = geojson.features[0];
const center = turf.center(feature);        // 中心点
const centroid = turf.centroid(feature);    // 质心
const areaKm2 = turf.area(feature) / 1e6;   // 面积（平方公里）
const bbox = turf.bbox(feature);            // 包围盒 [minX, minY, maxX, maxY]
```

### Polygon 与 MultiPolygon 混用

大多数乡镇是单块 `Polygon`，少数因为飞地、岛屿被拆成 `MultiPolygon`——以本仓库样例静宁县为例，25 个乡镇里 23 个是 Polygon、2 个是 MultiPolygon。两者坐标嵌套深度差一层，写渲染代码时要归一化：

```javascript
function toPolygons(geometry) {
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates;
  return [];
}
```

---

## 快速开始

三个示例都需要通过 HTTP 访问（`fetch` 不能用 `file://` 协议读本地 JSON）：

```bash
git clone https://github.com/lockdatav/china-township-geojson.git
cd china-township-geojson
python -m http.server 8000
# 打开 http://localhost:8000/examples/echarts.html
```

| 示例 | 说明 |
|---|---|
| [`examples/echarts.html`](examples/echarts.html) | ECharts 渲染静宁县 25 个乡镇街道，含 tooltip 与视觉映射 |
| [`examples/leaflet.html`](examples/leaflet.html) | Leaflet 叠加 OSM 底图，点击高亮乡镇 |
| [`examples/coord-convert.js`](examples/coord-convert.js) | WGS84 → GCJ-02 → BD-09 坐标转换，纯函数，无依赖 |

---

## 免费样例

`data/jingning.json` 是甘肃省平凉市**静宁县**的完整数据，包含 25 个乡镇街道：

- 文件大小 784 KB
- 25 个 feature：23 个 Polygon + 2 个 MultiPolygon
- 坐标精度 14 位小数
- 与付费版**完全同源**，格式、精度、字段结构一致

可以直接用它验证：坐标系是否对得上你的底图、精度是否满足项目要求、ECharts / Leaflet 能否正常渲染。

---

## 获取完整数据

完整数据包（34 省 / 369 地级 / 2,810 区县 / 38,000+ 乡镇街道）在 **https://geojson.lockdata.cn** 提供：

| 版本 | 价格 | 内容 |
|---|---|---|
| 全国包 | ¥499 | 全部 2,810 个区县、38,000+ 个乡镇街道边界，一次买断 |
| 单省包 | ¥99 | 指定省份下全部区县与乡镇街道 |
| 单区县 | ¥4.9 | 指定区县的乡镇街道边界 |

购买后通过订单号在站内下载，后续区划调整的更新版本免费补发。

---

## 常见问题

### 数据是哪个年份的行政区划？

行政区划代码依据国家统计局区划代码体系整理，乡镇街道边界于 2026 年 12 月完成入库校验。个别近年新设的区县（如杭州临平区、钱塘区，三沙市西沙区、南沙区）暂未覆盖，补齐后免费补发，完整缺口清单公开在[数据字典页](https://geojson.lockdata.cn/?m=Index&a=spec)。

### 能直接叠加高德 / 百度地图吗？

不能直接叠。本数据是 WGS84，高德 / 腾讯用 GCJ-02，百度用 BD-09，直接叠加会偏移 100—700 米。需要先转换，参考 [`examples/coord-convert.js`](examples/coord-convert.js)。注意偏移量随经纬度变化，**不能用固定平移补偿**。

### 全国数据能放前端吗？

不能。全国包 832 MB，单区县平均 300 KB。前端应按需加载：用户看哪个区县就请求哪个文件。具体方案见[这篇说明](https://geojson.lockdata.cn/?m=Index&a=howtoSize)。

### 文件为什么用中文名而不是 adcode？

按行政区划名称组织，方便人工查找与核对。需要按 adcode 定位时，可用[数据校验页](https://geojson.lockdata.cn/?m=Index&a=dataVerify)输入 adcode 或区县名，查询该区县是否有边界数据。

### ECharts 加载后地图不显示怎么办？

按顺序检查：`registerMap` 是否在 `setOption` 之前、`series.map` 名与注册名是否一致、`series.data[].name` 是否与 `properties.name` 完全一致（「灵芝乡」不能写成「灵芝」）、几何是 MultiPolygon 时是否被当 Polygon 读。完整排查清单见[这篇说明](https://geojson.lockdata.cn/?m=Index&a=howtoEcharts)。

---

## 许可

- `examples/` 下的代码：MIT License，见 [LICENSE](LICENSE)
- `data/jingning.json` 样例数据：CC BY 4.0，可自由使用、修改、商用，需保留署名
- 完整数据集（付费版）：商业授权，购买后可用于商业项目，不得二次分发原始数据文件

---

## 关于

由 [漏刻有时](https://www.lockdata.cn) 维护，专注行政区划边界数据与地图可视化。

- 数据站：https://geojson.lockdata.cn
- 数据字典：https://geojson.lockdata.cn/?m=Index&a=spec
- 使用问答：https://geojson.lockdata.cn/?m=Index&a=howto
