# 最近在看 · Interest Timeline

## 2026.05 起　字节跳动 · Agent 选对工具了吗？

在风控组，我把 API 安全后台的操作封装成 CLI 命令。回看 Agent 的执行记录时，我发现只看最终结果，很难判断它有没有在合适的时机调用 Skill，或者中间多走了哪一步。现在我把触发、过程和结果分开评测。

- 工具调用｜从 Function Calling、MCP 到 Skill 和 CLI，我在比较模型如何找到工具、理解参数并执行命令。
- 评测｜回放真实任务和失败案例，分别检查该触发的 Skill 有没有触发、执行步骤是否合理、结果是否符合预期，再用 LLM-as-Judge 辅助评分。
- 风控与基础设施｜结合 API 安全业务学习网关验签、鉴权和写操作保护，也在了解 FaaS 的执行机制和消息队列的底层实现。

[Agent 的工具调用演进](https://qwqovoewe.feishu.cn/wiki/X0G7wbBABi50NikdXfScFHEKnbc)

## 2025.09 — 2026.04　小红书 · 消费慢在哪，消息会不会重复？

做 Binlog 采集时，我用 Go 的 pprof 定位消费端瓶颈，调整并发参数后再看吞吐量。做慢 SQL 聚合时，我又碰到另一个问题：消费者重新分配分区时，怎样让同一批数据持续落到同一个聚合器上？

- 性能与存储｜用 pprof 分析热点，对比并发参数调整前后的吞吐量，同时对照 MergeTree 和 LSM-Tree，学习 ClickHouse 的列式存储、批量写入和后台合并。
- Kafka｜沿着一条消息的消费过程，梳理 Consumer Group、Sticky 分配、静态成员和 Offset 提交，研究消息丢失、重复、顺序性，以及 At-most-once、At-least-once 和 Exactly-once 的适用条件。
- AI Agent｜从模型、上下文和提示词入手，学习 Agent 架构与工具调用。在 Redis 告警诊断里，尝试让 ReAct Agent 根据上一轮查到的指标决定下一步查什么。

[Binlog 采集链路调优](#blog/binlog-pipeline)
[从 Pipeline 到 ReAct](#blog/redis-agent)

## 2025.06 — 2025.08　第一份实习前 · 用 Elasticsearch 搜项目和源码

6 月做代码存储库时，我系统学了 Elasticsearch。同一个关键词，搜项目和搜源码该怎么匹配？我把两类数据拆成两个索引，又用 Scroll 分批读取结果，解决大批量导出的深分页问题。8 月开始找实习，我一边刷力扣，一边把 Java 后端的面试题整理进知识库，后来拿到了小红书的实习。

- Java 与并发｜从面向对象、数据结构复习到 JVM 内存、类加载、GC 和 OOM 排查，再看 JMM 可见性、AQS、线程池参数与虚拟线程。
- Spring 与设计模式｜围绕 Bean 的创建和依赖关系学习 IoC、AOP、循环依赖、事务注解与拦截器，整理创建型、结构型和行为型设计模式。
- MySQL 与 Redis｜复习索引、事务、锁、日志、刷盘和 SQL 调优。Redis 重点看数据结构、渐进式 Rehash、持久化、缓存异常、分布式锁、内存淘汰与大 Key、热 Key。
- 网络与操作系统｜按一次请求经过的网络层次整理笔记，复习进程与线程、调度、内存管理、零拷贝以及 select、poll、epoll。
- Elasticsearch｜用 project 和 code 两个索引分别支持项目和代码检索，学习多字段查询、Scroll 分批读取和 Bulk 批量写入。这段时间也初步接触了 Kafka。
- 大文件导入导出｜用 Redis Bitmap 和 Hash 记录分片进度，支持断点续传。导出时用 LRU 缓存控制去重的内存开销，把文件读写和压缩、校验分到不同的线程池。

[代码存储库项目详情](#projects/code-knowledge)

## 2024.10　沸点工作室 · 用 Java 做校园项目

在沸点工作室通过转正答辩、成为负责人后，我开始系统学习 Java 后端。做「狮山健康」和「学术晚茶」时，我一边读若依的代码，一边学 Spring Boot 和 Spring Security，也开始整理 Redis 的常见面试题。

- 后端框架｜从 RuoYi 的项目结构入手，学习 Spring Boot 如何组织接口、Spring Security 如何处理登录和权限。
- Redis｜结合「狮山健康」的运动排行榜，学习如何用有序集合记录成绩、查询排名。
