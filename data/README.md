# 数据

本目录只放**一个区县的免费样例**，用于验证格式与精度。

## `jingning.json`

甘肃省平凉市**静宁县**的乡镇街道边界，包含 25 个乡镇街道。

| 项目 | 值 |
|---|---|
| 文件大小 | 784 KB（802,581 字节） |
| 要素数量 | 25 |
| 几何类型 | 23 个 Polygon + 2 个 MultiPolygon |
| 坐标精度 | 14 位小数 |
| 坐标系 | WGS84 / EPSG:4326 |
| 编码 | UTF-8 |

结构与付费版完全一致，可直接用于验证：

- 坐标系是否对得上你的底图
- 精度是否满足项目要求
- ECharts / Leaflet / QGIS 能否正常加载

## 数据结构

```json
{
  "type": "FeatureCollection",
  "features": [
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
  ]
}
```

`properties` 只有 `country`（所属区县名）和 `name`（乡镇街道名）两个字段。

**没有** `adcode`、`center`、`centroid`、`acres`、`childrenNum`。需要这些派生数据请用 Turf.js 从几何计算。

## 许可

CC BY 4.0。可自由使用、修改、商用，保留署名「漏刻有时 geojson.lockdata.cn」即可。

完整数据集（34 省 / 369 地级 / 2,810 区县 / 38,000+ 乡镇街道）需购买：<https://geojson.lockdata.cn>
