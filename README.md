# 数据爬虫项目集合

本项目包含三个数据爬虫/处理项目，分别用于爬取不同来源的经销商/门店数据。

## 项目结构

```
爬虫2/
├── req1/          # 汽车4S店经销商数据爬取
├── req2/          # 华为门店数据处理
├── req3/          # 华为门店数据处理(另一批)
└── README.md
```

## req1 - 汽车4S店经销商数据爬取

从 [太平洋汽车网](https://price.pcauto.com.cn) 爬取汽车4S店经销商信息。

### 主要功能
- 爬取经销商名称、电话、地址、主营品牌等信息
- 自动分页爬取所有页面数据
- 输出为 Excel 格式

### 文件说明
| 文件 | 说明 |
|------|------|
| `1.py` | 主程序，负责爬取数据 |
| `text.xlsx` | 输出数据 |
| `text_old.xlsx` | 旧版数据备份 |
| `text828.xlsx` | 特定版本数据 |

### 运行方式
```bash
cd req1
python 1.py
```

---

## req2 - 华为门店数据处理

处理华为用户中心/体验中心门店数据。

### 主要功能
- 解析 JSON 格式的门店数据
- 筛选用户中心类型的门店
- 输出为 Excel 格式

### 文件说明
| 文件 | 说明 |
|------|------|
| `3.py` | 数据转换程序 |
| `3.json` | 原始门店数据 |
| `345.json`, `3456.json`, `34567.json` | 不同版本的数据 |
| `trans.py` | 城市列表转换工具 |
| `index39.js` | 前端 ajax 请求代码 |
| `text3.xlsx` | 输出数据 |

### 运行方式
```bash
cd req2
python 3.py
```

---

## req3 - 华为门店数据处理(另一批)

与 req2 类似，处理另一批华为门店数据。

### 主要功能
- 解析华为门店 JSON 数据
- 筛选体验中心类型的门店
- 输出为 Excel 格式

### 文件说明
| 文件 | 说明 |
|------|------|
| `3.py`, `4.py`, `5.py` | 数据处理程序 |
| `all.json` | 完整城市数据 |
| `ref.json`, `ref_old.json` | 参考数据 |
| `aito_2024.xlsx`, `aito_2025.xlsx` | 年度数据 |
| `text2.xlsx` | 输出数据 |
| `trans.py` | 转换工具 |

### 运行方式
```bash
cd req3
python 3.py
```

---

## 环境依赖

```bash
pip install requests beautifulsoup4 openpyxl
```

- `requests` - HTTP 请求库
- `beautifulsoup4` - HTML 解析库
- `openpyxl` - Excel 文件处理库

---

## 注意事项

1. 部分爬虫需要有效的登录凭证或 Cookie
2. 请遵守目标网站的 robots.txt 规则
3. 爬取频率不宜过高，避免对服务器造成压力