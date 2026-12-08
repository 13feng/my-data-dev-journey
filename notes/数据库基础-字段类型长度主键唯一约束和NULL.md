---
title: "数据库基础：字段类型、长度、主键、唯一约束和 NULL"
category: "数据库对象与设计"
updated: 2026-12-08
summary: "学会阅读数据库表结构，理解字符、数值、日期类型，字段长度、主键、唯一约束和 NULL，并用安全的查询示例检查表结构与数据。"
tags: "数据库基础, 字段类型, VARCHAR, DECIMAL, DATE, 主键, 唯一约束, NULL, DM8"
---

# 一、为什么要看懂表结构？

写 SQL 之前，先看表结构非常重要。

例如，下面两个字段虽然都叫日期，但实际类型可能不同：

- `DATA_DT VARCHAR(8)`：保存类似 `20260921` 的字符。
- `DATA_DT DATE`：保存数据库真正的日期值。

它们的查询、比较和转换方式不完全一样。不了解字段类型，就容易出现日期转换错误、比较结果不符合预期等问题。

# 二、常见字段类型

字段类型决定这个字段可以保存哪一类数据。不同数据库的类型名称和细节可能略有差异，下面先学习常见概念。

## 1. 字符类型

| 类型 | 含义 | 示例 |
|---|---|---|
| CHAR(n) | 定长字符 | CHAR(2) 保存 '01' |
| VARCHAR(n) | 变长字符 | VARCHAR(30) 保存客户编号 |
| CLOB | 大文本 | 较长的文本内容 |

例如：

```sql
CUST_NO VARCHAR(30)
CUST_NM VARCHAR(100)
```

客户编号有时看起来像数字，但它通常是标识符，不一定要做加减运算，因此经常使用字符类型。这样也能保留前导零，例如 `00123`。

## 2. 数值类型

| 类型 | 含义 | 示例用途 |
|---|---|---|
| INT / INTEGER | 整数 | 数量、序号 |
| BIGINT | 较大范围整数 | 较大的计数值 |
| DECIMAL(p,s) | 精确小数 | 金额、利率等 |
| DOUBLE | 近似浮点数 | 科学计算等 |

`DECIMAL(18,2)` 表示总精度最多 18 位，其中小数部分 2 位。

金额类数据通常需要精确小数，不能随意用近似浮点类型代替。

## 3. 日期时间类型

常见类型包括：

- DATE：日期值。
- TIME：时间值（具体支持情况依数据库而定）。
- TIMESTAMP：日期和时间值。

特别注意：

```text
'20260921'          字符串
DATE '2026-09-21'   日期值（示意写法）
```

外观相似，不代表数据类型相同。实际项目中先查看字段类型，再决定是否需要 TO_DATE、TO_CHAR 等转换。

# 三、字段长度和精度怎么看？

例如：

```sql
CUST_NO VARCHAR(30)
AMOUNT  DECIMAL(18,2)
```

- `VARCHAR(30)`：字符字段长度上限为 30，具体长度单位和字符集行为以数据库定义为准。
- `DECIMAL(18,2)`：总精度 18 位，小数位 2 位，整数部分最多 16 位。

不要把长度、精度和实际数据长度混为一谈。字段定义允许保存多长，不代表每条记录都填满。

# 四、主键（PRIMARY KEY）

主键用于唯一标识表中的每一行。

例如客户表可以使用客户编号作为主键（这里只是假设，真实业务要以数据模型为准）：

```sql
CREATE TABLE DEMO_CUSTOMER (
    CUST_NO VARCHAR(30) PRIMARY KEY,
    CUST_NM VARCHAR(100)
);
```

主键有两个重要特点：

1. 不能重复。
2. 不能为 NULL。

一张表只能定义一个主键约束，但主键可以由多个字段组成，这叫复合主键。

例如某张每日快照表，可能用 `DATA_DT + CUST_NO` 共同标识一行，是否合理取决于表的业务粒度。

# 五、唯一约束（UNIQUE）

唯一约束要求指定字段或字段组合的值满足唯一性规则。

```sql
CREATE TABLE DEMO_ACCOUNT (
    ACCOUNT_ID VARCHAR(30),
    ACCOUNT_NO VARCHAR(40) UNIQUE
);
```

主键和唯一约束的主要区别：

| 对比 | 主键 PRIMARY KEY | 唯一约束 UNIQUE |
|---|---|---|
| 是否允许重复 | 不允许 | 不允许 |
| 是否允许 NULL | 不允许 | 具体 NULL 规则需看数据库实现；通常与主键不同 |
| 数量 | 每张表一个主键约束 | 可有多个唯一约束 |
| 主要目的 | 标识每行记录 | 保证某些值或组合不重复 |

注意：不同数据库对 UNIQUE 中 NULL 的处理存在差异。不要仅凭其他数据库经验判断达梦实际行为，应结合 DM8 版本做验证。

# 六、NULL 是什么？

NULL 表示值缺失、未知或尚未提供。

它不等于：

- 数字 0
- 空字符串
- 字符串 `'NULL'`

判断 NULL 要使用：

```sql
SELECT *
FROM DEMO_CUSTOMER
WHERE CUST_NM IS NULL;
```

判断非空：

```sql
SELECT *
FROM DEMO_CUSTOMER
WHERE CUST_NM IS NOT NULL;
```

不要这样写：

```sql
WHERE CUST_NM = NULL
```

因为 NULL 不能通过普通等号比较来判断。

## NULL 对计算的影响

例如某行的金额字段为 NULL：

```sql
SELECT AMOUNT + 10
FROM DEMO_AMOUNT;
```

结果可能仍然是 NULL。可以使用 `COALESCE` 为缺失值提供备用值：

```sql
SELECT COALESCE(AMOUNT, 0) + 10
FROM DEMO_AMOUNT;
```

但要注意：只有业务规则明确允许把缺失金额按 0 处理时，才能这样做。不能为了让结果不为空而擅自替换。

# 七、NOT NULL 约束

NOT NULL 表示该字段必须提供非 NULL 的值。

```sql
CREATE TABLE DEMO_PRODUCT (
    PRODUCT_ID VARCHAR(30) NOT NULL,
    PRODUCT_NM VARCHAR(100)
);
```

这里 `PRODUCT_ID` 不允许为 NULL，但是否唯一还要看是否另有主键或唯一约束。

**NOT NULL 不等于 UNIQUE：** 前者限制是否为空，后者限制是否重复。

# 八、在 DBeaver 中如何查看表结构？

连接数据库后，可以按以下思路操作：

1. 在数据库导航器中找到目标模式。
2. 展开“表”，找到目标表。
3. 双击表名，打开表编辑器。
4. 查看“列”或“Columns”，确认字段名称、类型、长度、精度和是否允许为空。
5. 查看“约束”或“Constraints”，确认主键、唯一约束和外键。
6. 查看索引信息时，区分索引与约束：它们有关联，但不是同一个概念。

不同 DBeaver 版本或数据库驱动的标签名称可能略有不同。

# 九、用查询练习理解字段类型和 NULL

以下是通用练习示例，执行前请在自己的练习库创建示例表，不要直接在生产库创建对象。

```sql
CREATE TABLE DEMO_CUSTOMER (
    CUST_NO VARCHAR(30) PRIMARY KEY,
    CUST_NM VARCHAR(100) NOT NULL,
    AGE INTEGER,
    AMOUNT DECIMAL(18,2)
);
```

插入两条虚构数据：

```sql
INSERT INTO DEMO_CUSTOMER (CUST_NO, CUST_NM, AGE, AMOUNT)
VALUES ('001', '张三', 30, 1250.50);

INSERT INTO DEMO_CUSTOMER (CUST_NO, CUST_NM, AGE, AMOUNT)
VALUES ('002', '李四', NULL, NULL);
```

查看所有数据：

```sql
SELECT * FROM DEMO_CUSTOMER;
```

找出年龄为空的记录：

```sql
SELECT CUST_NO, CUST_NM
FROM DEMO_CUSTOMER
WHERE AGE IS NULL;
```

尝试再次插入相同的 `CUST_NO='001'`，观察主键如何阻止重复值。请只在自己的练习库中测试。

# 十、本节练习

**1. `CUST_NO VARCHAR(30)` 中的 VARCHAR 表示什么？**

答案：变长字符类型，括号中的数字表示定义的长度上限。

**2. 主键允许重复吗？**

答案：不允许。主键用于唯一标识记录。

**3. NOT NULL 和 UNIQUE 是一回事吗？**

答案：不是。NOT NULL 限制字段不能为空；UNIQUE 限制值不能重复。

**4. 查询空值应该使用什么？**

答案：`IS NULL`。

**5. `DECIMAL(18,2)` 中的 2 表示什么？**

答案：小数位数为 2。

# 十一、学完本节后应该达到什么程度？

- 看见字段定义，能初步判断字符、数值和日期类型。
- 能解释 VARCHAR(30) 与 DECIMAL(18,2)。
- 能区分主键、唯一约束和 NOT NULL。
- 能正确使用 IS NULL、IS NOT NULL 和 COALESCE。
- 能在 DBeaver 中找到字段类型和约束信息。

下一篇建议学习：**数据库对象：表、视图、索引和存储过程有什么区别？**
