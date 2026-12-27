# 变更记录

数据口径以 README 的「数据规格」表为唯一来源，本文件只记录版本与改动。

## v1.0.0 — 2026-12-27

- 首次发布仓库内容：免费样例 `data/jingning.json`（甘肃省静宁县，25 个乡镇街道，802,581 字节）
- 三个可运行示例：`examples/echarts.html`、`examples/leaflet.html`、`examples/coord-convert.js`
- 数据规格：34 省级 / 369 地级 / 2,810 区县 / 38,000+ 乡镇街道；WGS84；RFC 7946；字段仅 `country`、`name`
- 新增机器可读入口：`llms.txt`、`dataset.jsonld`、`CITATION.cff`
- 边界入库校验完成于 2026 年 12 月；后续区划调整版本免费补发
