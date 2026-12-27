# Aides 企业研究

[English](README.md)

## 概述 {#overview}

从美国证券交易委员会（SEC）公开的 EDGAR 申报目录查找企业，比较不同财年的数据，逐项追溯原始披露。仅用于事实研究，不读取个人持仓、不执行交易、不提供个性化投资建议。

SEC 查询要求工作区运营方先在主机配置获准且有人维护的联系邮箱。配置完成前，无法查询申报或比较财务数据。

## 功能 {#features}

- 通过公司名称、交易代码或中央索引键（CIK）检索发行人。重名时务必核对代码和 CIK。未列入交易代码目录的公司，可直接用已知 CIK 查看申报。
- 支持 10-K、10-Q、8-K、20-F 及其修订版，按表单、含首尾的申报日期范围和财年筛选。财年筛选只保留有资产或净利润事实核对申报编号和报告期末的记录。留空可查没有这些事实的申报。最多追加两份历史目录文件。
- 在原生表格和趋势图中比较最多五个财年。默认显示最近可比披露，也可核对首次申报。点击数值查看对应申报索引，经授权导出含期间、概念和出处的 UTF-8 CSV。
- 按申报财年检查明细，分别核实不同币种、季度、累计和修订数据。仪表板小组件显示一家公司的最近受支持申报。默认英文，提供简体中文。

## 开始使用 {#getting-started}

1. 请管理员先确认服务器已配置 SEC 联系方式。在兼容的工作区安装组件，添加到所需领域，只开启要使用的只读操作。
2. 打开“申报与财务数据”，搜索并核对公司名称、交易代码和 CIK。填写“已核实的 CIK”，点击“查看申报目录”。日期使用 YYYY-MM-DD。翻页时填写上一次返回的下一页偏移量，更改筛选后清空。
3. 选择指标、截至财年和披露口径，点击“比较财年”。缺失值留空。使用“核对各次披露”查看全部受支持期间。添加“最近 SEC 申报”小组件时，单独为它的读取操作指定一家公司的 CIK，填写 1 至 10 位数字。
4. 在对话中选择连接器和“核对财务披露”，使用已批准的本地模型。先确认企业、年份、指标和币种。

在“编辑小组件”中，可预览“最近 SEC 申报”的小、中（默认）、大三种尺寸。预览使用虚构企业的申报样例，不向 SEC 发出请求。仪表板上的小组件按本领域指定的 CIK 读取真实申报。

## 示例 {#examples}

“核对苹果公司截至 2026 财年的五份年报，列出收入、净利润和研发费用，附每项出处。”先确认 AAPL 和 CIK 0000320193，再核对年报目录。2023 财年有 53 周。可与[年报原文](https://www.sec.gov/Archives/edgar/data/320193/000032019323000106/aapl-20230930.htm)对照。原文以百万美元列示，组件保留美元原值。

美国会计准则下，默认选取不含代征税的客户合同收入 RevenueFromContractWithCustomerExcludingAssessedTax、净利润或亏损 NetIncomeLoss、研发费用 ResearchAndDevelopmentExpense。资产 Assets 单独取财年末时点值。

以首次申报的报告期末和对应 XBRL 事实确定所属财年。后续披露的申报财年可能不同。年度区间限定为 350 至 378 天。最近可比披露必须同一概念、币种和起止日。重复披露仅取一次。金额变化需核实原因，不能直接认定为正式重述。不换汇、不用近似标签补数，不把单季与累计值相加。缺项、币种不同、外部会计标准、申报存在歧义或无法核定财年时，请查看原文。

## 使用条件 {#requirements}

客户端和服务器均需 Aides 0.8.6 或更新版本，并支持 service v1、ecosystemServices v2 和 widgetPresentation v1。[SEC 公开接口](https://www.sec.gov/search-filings/edgar-application-programming-interfaces)需要联网，无需个人账户、订阅、密钥或 OAuth 回调。服务器管理员需在 AIDES_SEC_CONTACT 环境变量中配置真实、获准且有人维护的联系邮箱。重启服务器后先抽查一家公司。不要在组件或对话中填写邮箱。

服务器用 Aides/CompanyResearch 和联系方式标明身份。两个 SEC 来源共用同一请求通道，每次响应后至少等待 500 毫秒再发下一次请求。管理员应统一协调使用同一身份的所有机器，遵守 [SEC 公平访问规定](https://www.sec.gov/about/developer-resources)的每秒合计最多十次请求限制。

## 权限 {#permissions}

Aides 从 www.sec.gov 获取交易代码目录，在本地筛选。只把规范化 CIK、批准的路径和指定概念发送到 data.sec.gov。公开交易代码目录在内存中最多缓存一小时。无需传送持仓、私人备注或整篇报告。各次请求受领域授权限制。小组件仅按指定 CIK 展示时读取，不设定时轮询。使用本地模型需单独选择并批准。禁用云端推理、索引、向量和自动化。导出需存储许可及原设备复核。授权过期时重新核对比较结果。

contactRequired 表示需管理员配置获准的联系渠道。restricted 或 rateLimited 表示停止并等待，拒绝或限流后可能至少需要十分钟。unavailable 时检查网络。invalid 时检查 CIK、日期和输入。tooLarge 时缩小范围或自行查阅 SEC 官网。目录上限为 4 MiB，其他页面每份上限为 2 MiB。partial 表示还有分页、数据缺口或范围有限。empty 表示当前范围内未找到可核实的记录。

停用操作或移除领域绑定即可停止访问。移除小组件可停止其读取。没有需迁移的服务凭据或组件数据集。升级失败时保留上一兼容安装，复核授权后重试。卸载组件不会删除自行保存的 CSV。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。将 AIDES_COMPONENT_CLI 设为 cli/index.mts 的绝对路径。CI 目前使用[固定版本工具](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)。验证当前开发源码时，CLI 和 SDK 需取自同一份支持 Aides 0.8.6 复数 connectors 目录和 widgetPresentation v1 的联调版本。按[英文开发步骤](README.md#development)执行 inspect、validate、locales、契约测试、仓内测试、publication check、打包和摘要验证。在 AidesServer 运行 EcoN17 测试。使用隔离调试工作区核对归档安装、中英文、断网、拒绝、历史分页、重述、恶意名称、图表缺口和 CSV 安全。公开审核与发布前仅作本地验证。

## 贡献 {#contributing}

请阅读[贡献指引](CONTRIBUTING.md)和[开发清单](AGENTS.md)。提交合成服务测试，在[更新日志](CHANGELOG.md)中说明概念、范围、用途和权限变化。

## 许可 {#license}

采用 [MIT 许可](LICENSE)，复制时保留许可声明。复用申报材料前查阅 [SEC 数据访问规则](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data)。
