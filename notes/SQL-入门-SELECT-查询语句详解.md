---
title: SQL 入门：SELECT 查询语句详解
category: SQL 基础
updated: 2026-12-08
summary: >-
  从零学习 SQL 中最常用的 SELECT 查询语句，掌握查询数据、选择字段、WHERE 条件筛选和 ORDER BY
  排序等基础操作，并结合银行数据平台中的客户信息表示例，理解如何从数据库表中提取所需数据。
tags: SQL, 数据库基础, SELECT, 数据查询, WHERE, ORDER BY, 银行数据平台
---
# 一、SQL 是什么？

SQL（Structured Query Language），中文叫结构化查询语言，是我们操作关系型数据库的一种语言。

例如，在银行数据平台项目中，我们经常需要查询客户信息、贷款信息、账户信息等，这些都可以通过 SQL 完成。

# 二、SELECT 查询语句

SELECT 是 SQL 中最常用的查询命令，用于从数据库表中读取数据。

基本格式：

```
SELECT 字段名
FROM 表名;
```

例如：

```
SELECT CUST_NO, CUST_NM
FROM FDS_CI_LON_COR_CUST_INFO;
```

含义：

- SELECT：指定要查看哪些字段。
- CUST\_NO：客户编号。
- CUST\_NM：客户名称。
- FROM：指定从哪张表查询。
- FDS\_CI\_LON\_COR\_CUST\_INFO：查询的数据表。

# 三、查询所有字段

```
SELECT *
FROM FDS_CI_LON_COR_CUST_INFO;
```

星号 `*` 表示查询表中的所有字段。

实际工作中，如果只需要几个字段，建议明确写出字段名，避免读取不必要的数据。

# 四、WHERE 条件筛选

WHERE 用于筛选符合条件的数据。

```
SELECT *
FROM FDS_CI_LON_COR_CUST_INFO
WHERE CUST_NO = '100001';
```

含义：只查询客户编号为 100001 的记录。

常见条件：

```
WHERE CUST_NO = '100001'
WHERE DATA_DT = '20260921'
WHERE CUST_NO <> '100001'
```

分别表示等于、指定客户编号以外的数据。

# 五、ORDER BY 排序

```
SELECT CUST_NO, CUST_NM
FROM FDS_CI_LON_COR_CUST_INFO
ORDER BY CUST_NO ASC;
```

- ASC：升序。
- DESC：降序。

# 六、银行数据平台中的查询示例

```
SELECT
    DATA_DT,
    CUST_NO,
    CUST_NM
FROM FDS_CI_LON_COR_CUST_INFO
WHERE DATA_DT = '20260921'
ORDER BY CUST_NO;
```

这段 SQL 的执行思路：

1. 从客户信息表读取数据。
2. 只保留指定数据日期的记录。
3. 展示数据日期、客户编号和客户名称。
4. 按客户编号排序。

注意：以上表名和字段是学习示例，实际执行前需要核对数据库中的表结构。

# 七、本节需要掌握的知识

- SELECT：查询哪些字段。
- FROM：从哪张表查询。
- WHERE：筛选哪些记录。
- ORDER BY：按照什么顺序排列。
- `*`：表示所有字段。

# 八、练习题

假设有一张客户信息表：

`FDS_CI_LON_COR_CUST_INFO`

请尝试回答：

1. 如何查询所有客户的客户编号和客户名称？
2. 如何只查询客户编号为 100001 的客户？
3. 如何按照客户编号降序排列？

**学习目标：** 能够独立阅读简单的 SELECT 查询语句，并理解字段、表和条件之间的关系。