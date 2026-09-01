// ============================================
// Life in Weeks / 生活与就业记录
// ============================================
//
// 推荐通过 CLI 更新：
//   npm run life:add -- --type life --category life --date 2026-06-17 --title "一次散步" --tags 散步,校园 --description "今天绕着学校走了一圈"
//   npm run life:add -- --type career --category intern --date 2026-06-17 --title "一次面试复盘" --tags 面试,后端 --description "记录一下面试问题" --images ~/Pictures/a.png

export type LifeRecordType = 'career' | 'life';
export type LifeRecordCategory = 'intern' | 'student' | 'life';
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
  category: LifeRecordCategory;
  date: string;
  title: string;
  description: string;
  tags: string[];
  images: LifeImage[];
}

export const lifeRecords: LifeRecord[] = [
  {
    id: '2006-05-first-kindergarten',
    type: 'life',
    category: 'student',
    date: '2006-05-21',
    title: '18 个月第一次上幼儿园',
    description: '大约 18 个月时开始上幼儿园，这是最早进入集体生活的起点。',
    tags: ['童年'],
    images: [],
  },
  {
    id: '2007-01-yibei-kindergarten',
    type: 'life',
    category: 'student',
    date: '2007-01-21',
    title: '转到益备幼儿园',
    description: '大约 8 个月后换到益备幼儿园，记忆里墙上有图画，院子里有滑梯。',
    tags: ['童年'],
    images: [],
  },
  {
    id: '2009-05-move-to-kaiyuan',
    type: 'life',
    category: 'life',
    date: '2009-05-21',
    title: '4 岁半左右搬家去开原',
    description: '大约 4.5 岁时搬家到开原，这也是童年生活环境的一次明显切换。',
    tags: ['搬家'],
    images: [],
  },
  {
    id: '2011-09-primary-school-start',
    type: 'career',
    category: 'student',
    date: '2011-09-01',
    title: '进入开原市实验小学',
    description: '按 2023 年高中毕业、2027 年大学毕业倒推，小学入学时间大约在 2011 年 9 月，就读于开原市实验小学 6 班，也在这里遇到了很好的老师张文波。',
    tags: [],
    images: [],
  },
  {
    id: '2017-09-junior-high-start',
    type: 'career',
    category: 'student',
    date: '2017-09-01',
    title: '进入开原市第三中学',
    description: '按学制顺推，初中入学时间大约在 2017 年 9 月，就读于开原市第三中学。',
    tags: [],
    images: [],
  },
  {
    id: '2023-06-high-school-graduation',
    type: 'career',
    category: 'student',
    date: '2023-06-01',
    title: '高中毕业',
    description: '2023 年从开原市高级中学毕业，完成基础教育阶段，也为同年进入大学提供了时间锚点。',
    tags: ['毕业'],
    images: [],
  },
  {
    id: '2026-04-15-告别小红书-4-15-留影',
    type: 'life',
    category: 'life',
    date: '2026-04-15',
    title: '告别小红书 · 4.15 留影',
    description: '4 月 15 日的告别留影，给这段在小红书的实习经历留一个生活切片。',
    tags: ['留影', '小红书'],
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
    category: 'student',
    date: '2023-09-01',
    title: '进入华中农业大学',
    description: '进入华中农业大学，攻读计算机科学与技术专业，开始系统学习计算机基础课程。',
    tags: ['华中农业大学'],
    images: [],
  },
  {
    id: '2024-03-feidian',
    type: 'career',
    category: 'student',
    date: '2024-03-01',
    title: '加入沸点工作室',
    description: '加入校级技术组织沸点工作室，开始系统学习后端技术栈。',
    tags: ['沸点工作室'],
    images: [],
  },
  {
    id: '2024-09-feidian-lead',
    type: 'career',
    category: 'student',
    date: '2024-09-01',
    title: '担任沸点工作室总负责人',
    description: '负责团队管理、学习路线制定、项目需求对接与交付统筹、招新面试等日常事务。',
    tags: ['沸点工作室', '团队管理'],
    images: [],
  },
  {
    id: '2024-10-health-miniapp',
    type: 'career',
    category: 'student',
    date: '2024-10-01',
    title: '狮山健康小程序立项',
    description: '获得华中农业大学认证，集成 AI 健康管理功能，设计大赛中南赛区省赛一等奖。',
    tags: ['AI', '比赛'],
    images: [],
  },
  {
    id: '2025-05-code-knowledge',
    type: 'career',
    category: 'student',
    date: '2025-05-01',
    title: '代码知识库平台开发',
    description: 'TB 级代码存储库平台开发检索与导入导出功能，性能优化成果显著。',
    tags: ['搜索', '性能优化'],
    images: [],
  },
  {
    id: '2025-09-xiaohongshu',
    type: 'career',
    category: 'intern',
    date: '2025-09-01',
    title: '入职小红书',
    description: '加入关系型数据库平台研发组，参与数据自治系统采集、DTS 告警、openClaw skills 开发等工作。',
    tags: ['小红书', '数据库'],
    images: [],
  },
  {
    id: '2026-01-redis-agent',
    type: 'career',
    category: 'intern',
    date: '2026-01-01',
    title: 'Redis Agent 根因定位系统',
    description: '基于 LangChain/ReAct 构建告警根因定位 Agent，覆盖 5 类告警场景，累计 300+ 定位。',
    tags: ['AI', 'Redis'],
    images: [],
  },
  {
    id: '2026-04-leave-xiaohongshu',
    type: 'life',
    category: 'intern',
    date: '2026-04-01',
    title: '告别小红书',
    description: '圆满完成实习，带着高并发系统设计与大规模数据处理的实战经验继续前行。',
    tags: ['小红书', '告别'],
    images: [],
  },
  {
    id: '2026-05-bytedance-risk',
    type: 'career',
    category: 'intern',
    date: '2026-05-10',
    title: '入职字节风控团队',
    description: '加入字节跳动风控团队，开始新的实习阶段。',
    tags: ['字节', '风控'],
    images: [],
  },
  {
    id: '2026-08-bytedance-confirmation',
    type: 'career',
    category: 'intern',
    date: '2026-08-21',
    title: '转正答辩',
    description: '完成转正答辩。',
    tags: ['字节', '转正答辩'],
    images: [],
  },
  {
    id: '2027-06-university-graduation',
    type: 'career',
    category: 'student',
    date: '2027-06-01',
    title: '大学毕业',
    description: '按当前学制推算，预计于 2027 年 6 月完成本科阶段学习。',
    tags: ['毕业'],
    images: [],
  },
];
