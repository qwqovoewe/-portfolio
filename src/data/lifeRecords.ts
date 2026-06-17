// ============================================
// Life in Weeks / 生活与就业记录
// ============================================
//
// 推荐通过 CLI 更新：
//   npm run life:add -- --type life --date 2026-06-17 --title "一次散步" --tags 散步,校园 --description "今天绕着学校走了一圈"
//   npm run life:add -- --type career --date 2026-06-17 --title "一次面试复盘" --tags 面试,后端 --description "记录一下面试问题" --images ~/Pictures/a.png

export type LifeRecordType = 'career' | 'life';
export type LifeMediaKind = 'image' | 'heic' | 'live-photo';

export interface LifeImage {
  kind: LifeMediaKind;
  src: string;
  alt: string;
  caption?: string;
  mimeType?: string;
  originalSrc?: string;
  videoSrc?: string;
  stillImageTime?: number;
}

export interface LifeRecord {
  id: string;
  type: LifeRecordType;
  date: string;
  title: string;
  description: string;
  tags: string[];
  images: LifeImage[];
}

export const lifeRecords: LifeRecord[] = [
  {
    id: '2026-04-15-告别小红书-4-15-留影',
    type: 'life',
    date: '2026-04-15',
    title: '告别小红书 · 4.15 留影',
    description: '4 月 15 日的告别留影，给这段在小红书的实习经历留一个生活切片。',
    tags: ['告别', '小红书', '生活', '留影'],
    images: [
      {
        kind: 'image',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-01.jpg',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/jpeg',
      },
      {
        kind: 'image',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-02.jpg',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/jpeg',
      },
      {
        kind: 'image',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-03.jpg',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/jpeg',
      },
      {
        kind: 'heic',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-04.heic',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/heic',
        originalSrc: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-04.heic',
      },
      {
        kind: 'heic',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-05.heic',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/heic',
        originalSrc: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-05.heic',
      },
      {
        kind: 'heic',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-06.heic',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/heic',
        originalSrc: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-06.heic',
      },
      {
        kind: 'image',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-07.jpg',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/jpeg',
      },
      {
        kind: 'image',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-08.jpg',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/jpeg',
      },
      {
        kind: 'heic',
        src: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-09.heic',
        alt: '告别小红书 · 4.15 留影',
        caption: '',
        mimeType: 'image/heic',
        originalSrc: '/life-images/2026-04-15-告别小红书-4-15-留影/告别小红书-4-15-留影-09.heic',
      }
    ],
  },
  {
    id: '2023-09-university-start',
    type: 'career',
    date: '2023-09-01',
    title: '进入华中农业大学',
    description: '计算机科学与技术专业，开始系统学习计算机基础课程。',
    tags: ['校园', '计算机', '起点'],
    images: [],
  },
  {
    id: '2024-03-feidian',
    type: 'career',
    date: '2024-03-01',
    title: '加入沸点工作室',
    description: '加入校级技术组织沸点工作室，开始系统学习后端技术栈。',
    tags: ['沸点工作室', '后端', '成长'],
    images: [],
  },
  {
    id: '2024-09-feidian-lead',
    type: 'career',
    date: '2024-09-01',
    title: '担任沸点工作室总负责人',
    description: '负责团队管理、学习路线制定、项目需求对接与交付统筹、招新面试等日常事务。',
    tags: ['团队管理', '沸点工作室', '校园'],
    images: [],
  },
  {
    id: '2024-10-health-miniapp',
    type: 'career',
    date: '2024-10-01',
    title: '狮山健康小程序立项',
    description: '获得华中农业大学认证，集成 AI 健康管理功能，设计大赛中南赛区省赛一等奖。',
    tags: ['项目', 'AI', '比赛'],
    images: [],
  },
  {
    id: '2025-05-code-knowledge',
    type: 'career',
    date: '2025-05-01',
    title: '代码知识库平台开发',
    description: 'TB 级代码存储库平台开发检索与导入导出功能，性能优化成果显著。',
    tags: ['项目', '搜索', '性能优化'],
    images: [],
  },
  {
    id: '2025-09-xiaohongshu',
    type: 'career',
    date: '2025-09-01',
    title: '入职小红书',
    description: '加入关系型数据库平台研发组，参与数据自治系统采集、DTS 告警、openClaw skills 开发等工作。',
    tags: ['实习', '数据库', '小红书'],
    images: [],
  },
  {
    id: '2026-01-redis-agent',
    type: 'career',
    date: '2026-01-01',
    title: 'Redis Agent 根因定位系统',
    description: '基于 LangChain/ReAct 构建告警根因定位 Agent，覆盖 5 类告警场景，累计 300+ 定位。',
    tags: ['AI Agent', 'Redis', '实习'],
    images: [],
  },
  {
    id: '2026-04-leave-xiaohongshu',
    type: 'life',
    date: '2026-04-01',
    title: '告别小红书',
    description: '圆满完成实习，带着高并发系统设计与大规模数据处理的实战经验继续前行。',
    tags: ['告别', '实习', '阶段结束'],
    images: [],
  },
];
