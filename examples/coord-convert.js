/**
 * 坐标系转换：WGS84 ↔ GCJ-02 ↔ BD-09
 *
 * 适用场景
 *   - WGS84：GPS 原始坐标、OSM、天地图、本仓库的 GeoJSON 数据
 *   - GCJ-02：高德、腾讯、Google 中国、大多数国内底图
 *   - BD-09：百度地图
 *
 * 三种坐标系的关系
 *   BD-09 = GCJ-02 + 百度二次偏移
 *   GCJ-02 = WGS84 + 国测局偏移（非线性，随经纬度变化）
 *
 * 重要提醒
 *   1. 偏移量在 100—700 米之间浮动，不是一个常数，**不能用固定平移补偿**。
 *   2. GCJ-02 → WGS84 是数学上的不可逆过程，本文件用迭代法反算，
 *      收敛精度优于 1e-9 度（约 0.1 毫米），工程上可视为精确。
 *   3. 中国大陆境外不做偏移（算法里会直接返回原坐标）。
 *
 * 用法
 *   浏览器：<script src="coord-convert.js"></script> 后用 window.CoordConvert
 *   Node  ：const { wgs84ToGcj02 } = require('./coord-convert.js');
 *   自测  ：node coord-convert.js
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CoordConvert = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var PI = Math.PI;
  var A = 6378245.0;                  // 克拉索夫斯基椭球长半轴
  var EE = 0.00669342162296594323;    // 第一偏心率平方
  var X_PI = PI * 3000.0 / 180.0;     // BD-09 专用常量

  /** 是否在中国大陆范围外（境外不做偏移） */
  function outOfChina(lng, lat) {
    return !(lng > 73.66 && lng < 135.05 && lat > 3.86 && lat < 53.55);
  }

  function transformLat(x, y) {
    var ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
    ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
    return ret;
  }

  function transformLng(x, y) {
    var ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
    ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
    return ret;
  }

  /**
   * WGS84 → GCJ-02
   * @param {number} lng 经度
   * @param {number} lat 纬度
   * @returns {number[]} [lng, lat]
   */
  function wgs84ToGcj02(lng, lat) {
    if (outOfChina(lng, lat)) return [lng, lat];

    var dLat = transformLat(lng - 105.0, lat - 35.0);
    var dLng = transformLng(lng - 105.0, lat - 35.0);

    var radLat = lat / 180.0 * PI;
    var magic = Math.sin(radLat);
    magic = 1 - EE * magic * magic;
    var sqrtMagic = Math.sqrt(magic);

    dLat = (dLat * 180.0) / ((A * (1 - EE)) / (magic * sqrtMagic) * PI);
    dLng = (dLng * 180.0) / (A / sqrtMagic * Math.cos(radLat) * PI);

    return [lng + dLng, lat + dLat];
  }

  /**
   * GCJ-02 → WGS84（迭代反算，精度优于 1e-9 度）
   * @param {number} lng
   * @param {number} lat
   * @returns {number[]} [lng, lat]
   */
  function gcj02ToWgs84(lng, lat) {
    if (outOfChina(lng, lat)) return [lng, lat];

    var wgsLng = lng;
    var wgsLat = lat;

    for (var i = 0; i < 8; i++) {
      var gcj = wgs84ToGcj02(wgsLng, wgsLat);
      var dLng = gcj[0] - lng;
      var dLat = gcj[1] - lat;

      wgsLng -= dLng;
      wgsLat -= dLat;

      if (Math.abs(dLng) < 1e-9 && Math.abs(dLat) < 1e-9) break;
    }

    return [wgsLng, wgsLat];
  }

  /**
   * GCJ-02 → BD-09
   * @param {number} lng
   * @param {number} lat
   * @returns {number[]} [lng, lat]
   */
  function gcj02ToBd09(lng, lat) {
    var z = Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
    var theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * X_PI);

    return [z * Math.cos(theta) + 0.0065, z * Math.sin(theta) + 0.006];
  }

  /**
   * BD-09 → GCJ-02
   * @param {number} lng
   * @param {number} lat
   * @returns {number[]} [lng, lat]
   */
  function bd09ToGcj02(lng, lat) {
    var x = lng - 0.0065;
    var y = lat - 0.006;
    var z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * X_PI);
    var theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * X_PI);

    return [z * Math.cos(theta), z * Math.sin(theta)];
  }

  /** WGS84 → BD-09 */
  function wgs84ToBd09(lng, lat) {
    var gcj = wgs84ToGcj02(lng, lat);
    return gcj02ToBd09(gcj[0], gcj[1]);
  }

  /** BD-09 → WGS84 */
  function bd09ToWgs84(lng, lat) {
    var gcj = bd09ToGcj02(lng, lat);
    return gcj02ToWgs84(gcj[0], gcj[1]);
  }

  /* ------------------------------------------------------------------
   * GeoJSON 批量转换
   * ------------------------------------------------------------------ */

  /**
   * 原地转换一个 GeoJSON 几何的坐标。
   * 原地修改比返回新对象快一个数量级——全国数据约 2000 万个点，
   * 这个差别是「几十秒」和「几分钟」的差别。
   *
   * @param {object} geometry GeoJSON geometry 对象
   * @param {function} fn (lng, lat) => [lng, lat]
   * @returns {object} 同一个 geometry 对象（已修改）
   */
  function transformGeometryInPlace(geometry, fn) {
    if (!geometry || !geometry.coordinates) return geometry;

    var walk = function (coords) {
      if (typeof coords[0] === 'number') {
        var p = fn(coords[0], coords[1]);
        coords[0] = p[0];
        coords[1] = p[1];
        return coords;
      }
      for (var i = 0; i < coords.length; i++) walk(coords[i]);
      return coords;
    };

    walk(geometry.coordinates);
    return geometry;
  }

  /**
   * 原地转换整个 FeatureCollection / Feature / Geometry。
   * 自动兼容 Polygon 与 MultiPolygon（本数据集两种混用）。
   *
   * @param {object} geojson GeoJSON 对象
   * @param {function} fn (lng, lat) => [lng, lat]
   * @returns {object} 同一个 geojson 对象（已修改）
   */
  function transformGeoJSONInPlace(geojson, fn) {
    if (!geojson) return geojson;

    if (geojson.type === 'FeatureCollection') {
      for (var i = 0; i < geojson.features.length; i++) {
        transformGeometryInPlace(geojson.features[i].geometry, fn);
      }
    } else if (geojson.type === 'Feature') {
      transformGeometryInPlace(geojson.geometry, fn);
    } else {
      transformGeometryInPlace(geojson, fn);
    }

    return geojson;
  }

  return {
    wgs84ToGcj02: wgs84ToGcj02,
    gcj02ToWgs84: gcj02ToWgs84,
    gcj02ToBd09: gcj02ToBd09,
    bd09ToGcj02: bd09ToGcj02,
    wgs84ToBd09: wgs84ToBd09,
    bd09ToWgs84: bd09ToWgs84,
    transformGeometryInPlace: transformGeometryInPlace,
    transformGeoJSONInPlace: transformGeoJSONInPlace,
    outOfChina: outOfChina
  };
}));

/* --------------------------------------------------------------------
 * 自测：node coord-convert.js
 * -------------------------------------------------------------------- */
if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  var C = module.exports;

  var samples = [
    { name: '北京天安门', lng: 116.39123, lat: 39.90673 },
    { name: '上海人民广场', lng: 121.47370, lat: 31.23040 },
    { name: '广州塔', lng: 113.32452, lat: 23.10647 },
    { name: '静宁县', lng: 105.73230, lat: 35.52080 },
    { name: '乌鲁木齐', lng: 87.61680, lat: 43.82560 }
  ];

  console.log('=== WGS84 → GCJ-02 → BD-09 ===\n');

  samples.forEach(function (s) {
    var gcj = C.wgs84ToGcj02(s.lng, s.lat);
    var bd = C.gcj02ToBd09(gcj[0], gcj[1]);
    var back = C.gcj02ToWgs84(gcj[0], gcj[1]);

    var offsetM = Math.round(
      Math.sqrt(
        Math.pow((gcj[0] - s.lng) * 111320 * Math.cos(s.lat * Math.PI / 180), 2) +
        Math.pow((gcj[1] - s.lat) * 110540, 2)
      )
    );

    console.log(s.name);
    console.log('  WGS84 : ' + s.lng.toFixed(6) + ', ' + s.lat.toFixed(6));
    console.log('  GCJ02 : ' + gcj[0].toFixed(6) + ', ' + gcj[1].toFixed(6) + '   (偏移约 ' + offsetM + ' 米)');
    console.log('  BD09  : ' + bd[0].toFixed(6) + ', ' + bd[1].toFixed(6));
    console.log('  反算回 WGS84 误差: ' +
      Math.abs(back[0] - s.lng).toExponential(2) + ', ' +
      Math.abs(back[1] - s.lat).toExponential(2));
    console.log('');
  });

  console.log('提示：偏移量随经纬度变化，从 100 米到 700 米不等，');
  console.log('     不能用「整体平移一个固定值」的方式补偿。\n');
}
