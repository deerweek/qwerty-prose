import type { Article } from '../types'

export const BUILTIN_ARTICLES: Article[] = [
  // ===================== 经典名著 (World Classics — 精选 + 完整全文双模式!) =====================
  {
    id: 'lit-gatsby',
    title: 'The Great Gatsby',
    subtitle: '了不起的盖茨比',
    author: 'F. Scott Fitzgerald',
    category: 'literature',
    language: 'en',
    difficulty: '高级',
    description: '爵士时代最动人的美国文学经典。支持「精选名段」与「9 章完整英文原著全文（4.8 万词）」自由切换。',
    fullTextSource: {
      url: '/books/lit-gatsby.json',
      totalWords: 48207,
      totalParagraphs: 1366,
      chapterCount: 9,
      editionNote: '1925 原版公版全文 · 共 9 章',
    },
    paragraphs: [
      {
        id: 'gg-1',
        text: 'In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since. “Whenever you feel like criticizing any one,” he told me, “just remember that all the people in this world haven’t had the advantages that you’ve had.”',
        translation: '在我年纪还轻、阅历尚浅的那些岁月里，父亲曾给过我一句忠告，至今仍在我心头萦绕。他说：“每当你想批评别人的时候，要记住，这世上并不是所有人都拥有你所拥有的优越条件。”',
      },
      {
        id: 'gg-2',
        text: 'There was music from my neighbor’s house through the summer nights. In his blue gardens men and girls came and went like moths among the whisperings and the champagne and the stars.',
        translation: '夏夜里，邻居家的宅邸总是飘出乐声。在他那片蓝色的花园里，男男女女宛如飞蛾，在低语、香槟与星光之间穿梭往来。',
      },
      {
        id: 'gg-3',
        text: 'He smiled understandingly—much more than understandingly. It was one of those rare smiles with a quality of eternal reassurance in it, that you may come across four or five times in life.',
        translation: '他露出了一个善解人意的微笑——远不止善解人意。那是人一生中或许只会遇上四五次的罕见微笑，蕴含着一种永恒的宽慰与信任。',
      },
      {
        id: 'gg-4',
        text: 'Gatsby believed in the green light, the orgastic future that year by year recedes before us. It eluded us then, but that’s no matter—to-morrow we will run faster, stretch out our arms farther. And one fine morning—',
        translation: '盖茨比信奉那盏绿灯，信奉那个年复一年在我们眼前退去的令人陶醉的未来。那时它从我们指间溜走了，但不要紧——明天我们会跑得更快，把双臂伸得更远。总有一个晴朗的清晨——',
      },
      {
        id: 'gg-5',
        text: 'So we beat on, boats against the current, borne back ceaselessly into the past.',
        translation: '于是我们继续奋力向前，逆水行舟，却被浪潮不停地推回过去。',
      },
    ],
  },
  {
    id: 'lit-divine-comedy',
    title: 'The Divine Comedy',
    subtitle: '但丁神曲',
    author: 'Dante Alighieri (trans. H. F. Cary)',
    category: 'literature',
    language: 'en',
    difficulty: '高级',
    description: '欧洲文艺复兴序曲，地狱、炼狱、天堂三部史诗。支持「精选名章」与「100 歌完整英文全文（10.8 万词）」切换。',
    fullTextSource: {
      url: '/books/lit-divine-comedy.json',
      totalWords: 108285,
      totalParagraphs: 2358,
      chapterCount: 100,
      editionNote: 'Cary 经典英译全本 · 地狱/炼狱/天堂 100 歌',
    },
    paragraphs: [
      {
        id: 'dc-1',
        text: 'In the midway of this our mortal life, I found me in a gloomy wood, astray gone from the path direct: and e’en to tell it were no easy task, how savage wild that forest, how robust and rough its growth.',
        translation: '在人生旅程的中途，我发现自己迷失在一片幽暗的密林里，偏离了正直的大道；要诉说那片森林何等荒蛮险恶、茂密崎岖，实在不是一件容易的事。',
      },
      {
        id: 'dc-2',
        text: 'Through me you pass into the city of woe: through me you pass into eternal pain: through me among the people lost for aye. All hope abandon, ye who enter here.',
        translation: '由我进入悲惨之城，由我进入永劫之苦，由我进入万劫不复的人群之中。踏入此门者，当放弃一切希望。',
      },
      {
        id: 'dc-3',
        text: 'Consider your origin: you were not made to live as brutes, but to follow virtue and knowledge. From that dark shore we issued forth to see again the stars.',
        translation: '想想你们的渊源吧：你们生来并非为了像走兽般苟活，而是为了追求美德与知识。于是我们走出幽暗之地，重见满天繁星。',
      },
      {
        id: 'dc-4',
        text: 'Already my desire and will were rolled—even as a wheel that moveth equally—by the Love that moves the sun and the other stars.',
        translation: '此刻我的渴望与意志已然平稳运转，犹如均匀旋转的巨轮，被那推动太阳与群星的爱所引领。',
      },
    ],
  },
  {
    id: 'lit-bible-kjv',
    title: 'The Holy Bible (KJV)',
    subtitle: '圣经 · 钦定本经典全卷',
    author: 'King James Version (1611)',
    category: 'literature',
    language: 'en',
    difficulty: '高级',
    description: '现代英语韵律与文学表达的源头活水。内置精选金句，更可切换「创世记、诗篇、箴言、传道书、雅歌、马太/约翰福音、启示录」等 331 章完整全文（16.8 万词）。',
    fullTextSource: {
      url: '/books/lit-bible-kjv.json',
      totalWords: 168459,
      totalParagraphs: 3963,
      chapterCount: 331,
      editionNote: 'KJV 1611 经典全卷 · 共 331 章',
    },
    paragraphs: [
      {
        id: 'bk-1',
        text: 'In the beginning God created the heaven and the earth. And the earth was without form, and void; and darkness was upon the face of the deep. And God said, Let there be light: and there was light.',
        translation: '起初，神创造天地。地是空虚混沌，渊面黑暗。神说：“要有光”，就有了光。（创世记 1:1–3）',
      },
      {
        id: 'bk-2',
        text: 'The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake.',
        translation: '耶和华是我的牧者，我必不至缺乏。他使我躺卧在青草地上，领我在可安歇的水边。他使我的灵魂苏醒，为自己的名引导我走义路。（诗篇 23:1–3）',
      },
      {
        id: 'bk-3',
        text: 'To every thing there is a season, and a time to every purpose under the heaven: a time to be born, and a time to die; a time to plant, and a time to pluck up that which is planted; a time to weep, and a time to laugh.',
        translation: '凡事都有定期，天下万务都有定时：生有时，死有时；栽种有时，拔出所种的也有时；哭有时，笑有时。（传道书 3:1–4）',
      },
      {
        id: 'bk-4',
        text: 'Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up. And now abideth faith, hope, charity, these three; but the greatest of these is charity.',
        translation: '爱是恒久忍耐，又有恩慈；爱是不嫉妒，不自夸，不张狂。如今常存的有信，有望，有爱这三样，其中最大的是爱。（哥林多前书 13:4, 13）',
      },
      {
        id: 'bk-5',
        text: 'Ask, and it shall be given you; seek, and ye shall find; knock, and it shall be opened unto you: for every one that asketh receiveth; and he that seeketh findeth.',
        translation: '你们祈求，就给你们；寻找，就寻见；叩门，就给你们开门。因为凡祈求的，就得着；寻找的，就寻见。（马太福音 7:7–8）',
      },
    ],
  },
  {
    id: 'lit-dorian-gray',
    title: 'The Picture of Dorian Gray',
    subtitle: '道林·格雷的画像',
    author: 'Oscar Wilde',
    category: 'literature',
    language: 'en',
    difficulty: '高级',
    description: '王尔德唯一长篇小说，华丽犀利的唯美主义英文典范，句句机锋。支持「精选警句」与「序言 + 20 章完整全文（7.8 万词）」切换。',
    fullTextSource: {
      url: '/books/lit-dorian-gray.json',
      totalWords: 78555,
      totalParagraphs: 2053,
      chapterCount: 21,
      editionNote: '1890 公版全本 · 序言 + 20 章',
    },
    paragraphs: [
      {
        id: 'dg-1',
        text: 'The artist is the creator of beautiful things. To reveal art and conceal the artist is art’s aim. Those who find ugly meanings in beautiful things are corrupt without being charming.',
        translation: '艺术家是美之创造者。揭示艺术而隐藏艺术家，乃是艺术的宗旨。从美好事物中窥见丑恶含义的人，既堕落又毫无魅力。',
      },
      {
        id: 'dg-2',
        text: 'There is only one thing in the world worse than being talked about, and that is not being talked about. Every portrait that is painted with feeling is a portrait of the artist, not of the sitter.',
        translation: '世上只有一件事比被人议论更糟，那就是无人议论。每一幅饱含深情画成的肖像，画的其实都是画家本人，而非模特。',
      },
      {
        id: 'dg-3',
        text: 'To define is to limit. Experience is merely the name men gave to their mistakes. Live! Live the wonderful life that is in you! Let nothing be lost upon you. Be always searching for new sensations.',
        translation: '定义即是局限。所谓经验，不过是人们给自己的错误起的名字。去活吧！去活出你内心那段奇妙的人生！不要辜负任何光阴，永远去追寻崭新的感受。',
      },
    ],
  },
  {
    id: 'lit-room-view',
    title: 'A Room with a View',
    subtitle: '看得见风景的房间',
    author: 'E. M. Forster',
    category: 'literature',
    language: 'en',
    difficulty: '中级',
    description: '阳光明媚的佛罗伦萨意大利夏日成长与爱情经典，温暖抒情（深受《Call Me by Your Name》读者喜爱的同脉文学名著）。支持 20 章完整全文。',
    fullTextSource: {
      url: '/books/lit-room-view.json',
      totalWords: 66549,
      totalParagraphs: 1931,
      chapterCount: 20,
      editionNote: '1908 公版全本 · 共 20 章',
    },
    paragraphs: [
      {
        id: 'rv-1',
        text: 'It was pleasant to wake up in Florence, to open the eyes upon a bright bare room, with a floor of red tiles which look clean though they are not; with a painted ceiling whereon pink griffins and blue amorini sport in a forest of yellow violins.',
        translation: '在佛罗伦萨醒来真是惬意：睁开眼望见一间明亮素净的房间，铺着看似洁净的红砖地面，彩绘天花板上，粉红的狮鹫与蓝色的小爱神在金黄小提琴的丛林间嬉戏。',
      },
      {
        id: 'rv-2',
        text: 'Over the river men were at work with spades and sieves on the sandy foreshore, and on the river was a boat, also diligently employed for some mysterious end. The magic of Italy had begun to work upon her heart.',
        translation: '河对岸的沙滩上，人们正挥着铁锹与筛子劳作；河面上漂着一叶小舟，同样忙碌着某种神秘的营生。意大利的魔力已悄然在她心底泛起涟漪。',
      },
      {
        id: 'rv-3',
        text: 'Youth enwrapped them; the song of Phaethon announced passion requited, love attained. But they were conscious of a love more mysterious than this—the quiet joy of two souls truly seeing each other under the warm Italian sky.',
        translation: '青春将他们紧紧环抱；古老的歌谣宣告着两情相悦。然而他们还感知到一种更为深邃的爱——在温暖的意大利天空下，两颗灵魂真正看见彼此的静谧喜悦。',
      },
    ],
  },
  {
    id: 'lit-pride-prejudice',
    title: 'Pride and Prejudice',
    subtitle: '傲慢与偏见',
    author: 'Jane Austen',
    category: 'literature',
    language: 'en',
    difficulty: '中级',
    description: '简·奥斯汀机智优雅的英伦文学巅峰，对话妙趣横生。支持「精选名段」与「61 章完整英文全文（12.1 万词）」切换。',
    fullTextSource: {
      url: '/books/lit-pride-prejudice.json',
      totalWords: 121501,
      totalParagraphs: 3296,
      chapterCount: 61,
      editionNote: '1813 公版全本 · 共 61 章',
    },
    paragraphs: [
      {
        id: 'pp-1',
        text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.',
        translation: '凡是有财产的单身汉，必定需要娶位太太，这已经成了一条举世公认的真理。',
      },
      {
        id: 'pp-2',
        text: 'I declare after all there is no enjoyment like reading! How much sooner one tires of any thing than of a book! When I have a house of my own, I shall be miserable if I have not an excellent library.',
        translation: '我敢说，归根结底没有什么乐事比得上读书！比起一本书，人对别的一切东西多容易生厌啊！等我有了自己的房子，要是没有一间藏书丰富的书房，我一定会难过极了。',
      },
      {
        id: 'pp-3',
        text: 'In vain I have struggled. It will not do. My feelings will not be repressed. You must allow me to tell you how ardently I admire and love you.',
        translation: '我白白挣扎了这么久，终究无济于事。我的感情无法再被压抑。请你允许我告诉你，我是多么热烈地倾慕你、爱着你。',
      },
    ],
  },
  {
    id: 'lit-walden',
    title: 'Walden',
    subtitle: '瓦尔登湖',
    author: 'Henry David Thoreau',
    category: 'literature',
    language: 'en',
    difficulty: '高级',
    description: '梭罗隐居林间的哲思散文杰作，从容清澈。支持「精选名篇」与「完整英文原著全文（11.4 万词）」自由切换。',
    fullTextSource: {
      url: '/books/lit-walden.json',
      totalWords: 114951,
      totalParagraphs: 2591,
      chapterCount: 13,
      editionNote: '1854 公版全本 · 11.4 万词',
    },
    paragraphs: [
      {
        id: 'wd-1',
        text: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.',
        translation: '我步入丛林，因为我希望生活得有意义，我希望活得深刻，只面对人生最本质的事实，看看我能否学到生活所要教给我的东西，以免在临终之际，才发现自己从未真正活过。',
      },
      {
        id: 'wd-2',
        text: 'Our life is frittered away by detail. Simplify, simplify. Instead of three meals a day, if it be necessary eat but one; instead of a hundred dishes, five; and reduce other things in proportion.',
        translation: '我们的生命都在琐碎的细节中虚度了。简化吧，简化吧。与其一日三餐，必要时吃一餐便够；与其摆满百道菜肴，不如精简为五道；其他事物也依此削减。',
      },
      {
        id: 'wd-3',
        text: 'If one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.',
        translation: '如果一个人充满信心地朝着梦想的方向前进，并努力过上自己想象中的生活，他便会在平凡的时光里邂逅意想不到的成功。',
      },
    ],
  },
  {
    id: 'lit-meditations',
    title: 'Meditations',
    subtitle: '沉思录',
    author: 'Marcus Aurelius',
    category: 'literature',
    language: 'en',
    difficulty: '中级',
    description: '罗马皇帝马可·奥勒留写给自己的斯多葛哲学日记，凝练有力、极具定力。支持「精选名言」与「12 卷完整全文（6.5 万词）」切换。',
    fullTextSource: {
      url: '/books/lit-meditations.json',
      totalWords: 65925,
      totalParagraphs: 1654,
      chapterCount: 12,
      editionNote: 'George Long 经典英译 · 共 12 卷',
    },
    paragraphs: [
      {
        id: 'md-1',
        text: 'You have power over your mind—not outside events. Realize this, and you will find strength. The happiness of your life depends upon the quality of your thoughts.',
        translation: '你能掌控的是自己的心灵，而非外界的变故。领悟这一点，你便会获得力量。你人生的幸福取决于你思想的品质。',
      },
      {
        id: 'md-2',
        text: 'Waste no more time arguing about what a good man should be. Be one. Very little is needed to make a happy life; it is all within yourself, in your way of thinking.',
        translation: '不要再浪费时间争论好人应该是什么样子，直接去做那样的人。幸福的生活所需甚少，一切皆在你自身之中，在你的思维方式里。',
      },
      {
        id: 'md-3',
        text: 'When you arise in the morning, think of what a precious privilege it is to be alive—to breathe, to think, to enjoy, to love.',
        translation: '当你清晨醒来时，想一想活着本身是多么珍贵的恩赐——能够呼吸、思考、感受喜悦与爱。',
      },
    ],
  },
  {
    id: 'lit-sherlock',
    title: 'The Adventures of Sherlock Holmes',
    subtitle: '福尔摩斯探案集',
    author: 'Arthur Conan Doyle',
    category: 'literature',
    language: 'en',
    difficulty: '中级',
    description: '柯南·道尔 12 篇经典侦探故事全集（从《波希米亚丑闻》开始），情节紧凑、节奏爽快。支持 12 篇完整全文（10.4 万词）。',
    fullTextSource: {
      url: '/books/lit-sherlock.json',
      totalWords: 104428,
      totalParagraphs: 2849,
      chapterCount: 12,
      editionNote: '1892 公版全集 · 12 篇经典探案',
    },
    paragraphs: [
      {
        id: 'shl-1',
        text: 'To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex.',
        translation: '对夏洛克·福尔摩斯来说，她永远是“那位女士”。我很少听他用别的称呼提起她。在他眼中，她的光彩掩盖并胜过了所有同性。',
      },
      {
        id: 'shl-2',
        text: 'You see, but you do not observe. The distinction is clear. Data! Data! Data! I cannot make bricks without clay. It is a capital mistake to theorize before one has data.',
        translation: '你只是在看，却没有观察，这两者的区别再清楚不过。证据！证据！没有黏土我是烧不出砖来的。在掌握充分证据之前就妄下推论，乃是致命大错。',
      },
      {
        id: 'shl-3',
        text: 'When you have eliminated the impossible, whatever remains, however improbable, must be the truth.',
        translation: '当你排除了所有不可能的情况后，剩下的无论多么难以置信，都必然是真相。',
      },
    ],
  },
  {
    id: 'lit-alice',
    title: 'Alice’s Adventures in Wonderland',
    subtitle: '爱丽丝梦游仙境',
    author: 'Lewis Carroll',
    category: 'literature',
    language: 'en',
    difficulty: '初级',
    description: '奇思妙想、轻快俏皮的英式童话经典，词汇亲切地道，非常适合轻松练习英语语感。支持 12 章完整全文（2.6 万词）。',
    fullTextSource: {
      url: '/books/lit-alice.json',
      totalWords: 26392,
      totalParagraphs: 692,
      chapterCount: 12,
      editionNote: '1865 公版全本 · 共 12 章',
    },
    paragraphs: [
      {
        id: 'al-1',
        text: 'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it.',
        translation: '爱丽丝坐在河岸边陪着姐姐，无所事事，渐渐觉得厌倦极了。她一两次偷瞄姐姐正在读的书，可那书里既没有插画，也没有对话。',
      },
      {
        id: 'al-2',
        text: '“Would you tell me, please, which way I ought to go from here?” “That depends a good deal on where you want to get to,” said the Cat. “I don’t much care where—” said Alice. “Then it doesn’t matter which way you go,” said the Cat.',
        translation: '“请问你能告诉我，从这里我该走哪条路吗？”“那很大程度上取决于你想去哪儿，”柴郡猫说。“我不太在乎去哪儿——”爱丽丝说。“那你走哪条路都无所谓了。”',
      },
    ],
  },
  {
    id: 'lit-art-of-war',
    title: 'The Art of War',
    subtitle: '孙子兵法（英译全本）',
    author: 'Sun Tzu (trans. Lionel Giles)',
    category: 'literature',
    language: 'en',
    difficulty: '中级',
    description: '最经典英文版《孙子兵法》，短句铿锵有力、用词精准，是绝佳的格言式英文跟打素材。支持 13 篇完整全文。',
    fullTextSource: {
      url: '/books/lit-art-of-war.json',
      totalWords: 13954,
      totalParagraphs: 450,
      chapterCount: 13,
      editionNote: 'Lionel Giles 1910 经典英译 · 13 篇全本',
    },
    paragraphs: [
      {
        id: 'aw-1',
        text: 'Sun Tzu said: The art of war is of vital importance to the State. It is a matter of life and death, a road either to safety or to ruin. Hence it is a subject of inquiry which can on no account be neglected.',
        translation: '孙子曰：兵者，国之大事，死生之地，存亡之道，不可不察也。',
      },
      {
        id: 'aw-2',
        text: 'Supreme excellence consists of breaking the enemy’s resistance without fighting. Know the enemy and know yourself; in a hundred battles you will never be in peril.',
        translation: '不战而屈人之兵，善之善者也。知彼知己，百战不殆。',
      },
      {
        id: 'aw-3',
        text: 'Appear weak when you are strong, and strong when you are weak. In the midst of chaos, there is also opportunity.',
        translation: '能而示之不能，强而示之弱；乱生于治，危中亦有机。',
      },
    ],
  },
  {
    id: 'lit-little-prince',
    title: 'The Little Prince · The Fox',
    subtitle: '小王子（经典节选）',
    author: 'Antoine de Saint-Exupéry',
    category: 'literature',
    language: 'en',
    difficulty: '初级',
    description: '《小王子》与狐狸关于“驯服”与玫瑰的经典对话节选，词汇温柔优美，百敲不厌。',
    paragraphs: [
      {
        id: 'lp-1',
        text: 'It is only with the heart that one can see rightly; what is essential is invisible to the eye. It is the time you have wasted for your rose that makes your rose so important.',
        translation: '一个人只有用心去看，才能看到真实。事情的真相只用眼睛是看不见的。正是你为你的玫瑰花费的时间，才使你的玫瑰变得如此重要。',
      },
      {
        id: 'lp-2',
        text: 'If you tame me, then we shall need each other. To me, you will be unique in all the world. To you, I shall be unique in all the world. My life is very monotonous, but if you tame me, it will be as if the sun came to shine on my life.',
        translation: '如果你驯服了我，我们就彼此需要了。对我而言，你就是世界上独一无二的；对你而言，我也是世界上独一无二的。我的生活很单调，但如果被你驯服，我的生活就仿佛被阳光照亮了。',
      },
      {
        id: 'lp-3',
        text: 'You become responsible, forever, for what you have tamed. You are responsible for your rose. Men have forgotten this truth, but you must not forget it.',
        translation: '你要永远为你所驯服的一切负责。你要对你的玫瑰负责。人们已经遗忘了这个真理，可是你千万不要忘记它。',
      },
    ],
  },

  // ===================== 名家演讲 (Historic & Iconic Speeches) =====================
  {
    id: 'sp-steve-jobs',
    title: 'Stay Hungry, Stay Foolish',
    subtitle: '乔布斯斯坦福毕业演讲',
    author: 'Steve Jobs',
    category: 'speech',
    language: 'en',
    difficulty: '初级',
    description: '斯坦福大学 2005 届毕业演讲经典精选，用词简洁有力、节奏明快，极适合日常热身跟打。',
    paragraphs: [
      {
        id: 'sj-1',
        text: 'You cannot connect the dots looking forward; you can only connect them looking backwards. So you have to trust that the dots will somehow connect in your future.',
        translation: '你在向前展望的时候不可能将这些片断串连起来；你只能在回顾的时候将点点滴滴串连起来。所以你必须相信，这些片断会在未来的某一天以某种方式连接在一起。',
      },
      {
        id: 'sj-2',
        text: 'Your work is going to fill a large part of your life, and the only way to be truly satisfied is to do what you believe is great work. And the only way to do great work is to love what you do.',
        translation: '你的工作将会占据生活中很大的一部分，真正让自己感到满足的唯一方式，就是去做你相信伟大的工作。而成就伟大工作的唯一途径，就是热爱你所做的事情。',
      },
      {
        id: 'sj-3',
        text: 'If you have not found it yet, keep looking. Do not settle. As with all matters of the heart, you will know when you find it. And, like any great relationship, it just gets better and better as the years roll on.',
        translation: '如果你还没有找到它，继续寻找，不要妥协。就像所有关乎内心的事一样，当你找到它时你会自然知晓。而且，如同任何美好的关系一样，随着岁月流逝它会越来越好。',
      },
      {
        id: 'sj-4',
        text: 'Your time is limited, so do not waste it living someone else’s life. Do not let the noise of others’ opinions drown out your own inner voice. Have the courage to follow your heart and intuition.',
        translation: '你的时间有限，所以不要把它浪费在活成别人的模样上。不要让他人的喧嚣意见淹没你内心的声音。最重要的是，拥有追随内心与直觉的勇气。',
      },
      {
        id: 'sj-5',
        text: 'Beneath the farewell message was a photograph of an early morning country road, the kind you might find yourself hitchhiking on if you were so adventurous. Beneath it were the words: Stay Hungry. Stay Foolish.',
        translation: '在告别辞的下方是一张清晨乡间小路的照片，就是那种如果你足够热爱冒险，可能会在路边搭便车走上的小路。照片下方写着一句话：求知若饥，虚心若愚。',
      },
    ],
  },
  {
    id: 'sp-gettysburg',
    title: 'The Gettysburg Address',
    subtitle: '林肯葛底斯堡演说（全文）',
    author: 'Abraham Lincoln (1863)',
    category: 'speech',
    language: 'en',
    difficulty: '中级',
    description: '人类历史上最凝练震撼的 272 词演说全文，每字如金，三段一气呵成。',
    paragraphs: [
      {
        id: 'gb-1',
        text: 'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.',
        translation: '八十七年前，我们的先辈在这片大陆上创立了一个新国家，它孕育于自由之中，并致力于“人人生而平等”的信念。',
      },
      {
        id: 'gb-2',
        text: 'Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. We are met on a great battle-field of that war. We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live.',
        translation: '如今我们正投身于一场伟大的内战，考验这个国家，或任何如此孕育与立志的国家，能否长久存续。我们相聚在这场战争的一处伟大战场，奉献其中一片土地，作为那些为国家存续而献出生命者的安息之所。',
      },
      {
        id: 'gb-3',
        text: 'But, in a larger sense, we can not dedicate—we can not consecrate—we can not hallow—this ground. The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract. The world will little note, nor long remember what we say here, but it can never forget what they did here.',
        translation: '但从更深远的意义上讲，我们无法奉献、无法使这片土地神圣。曾在此浴血奋战的勇士们，无论生者还是逝者，早已将它神圣化，远非我们微薄之力所能增减。世人不会太在意也不会长久记住我们今天在此所说的话，但绝不会忘记他们在这里所做的事。',
      },
      {
        id: 'gb-4',
        text: 'It is rather for us to be here dedicated to the great task remaining before us—that we here highly resolve that these dead shall not have died in vain—that this nation, under God, shall have a new birth of freedom—and that government of the people, by the people, for the people, shall not perish from the earth.',
        translation: '我们应当在这里立志投身于摆在面前的伟大事业——让这些逝者不致白白牺牲，让这个国家迎来自由的新生，并使民有、民治、民享的政府永不从地球上消亡。',
      },
    ],
  },
  {
    id: 'sp-jfk-inaugural',
    title: 'Inaugural Address · Ask Not',
    subtitle: '肯尼迪就职演说',
    author: 'John F. Kennedy (1961)',
    category: 'speech',
    language: 'en',
    difficulty: '中级',
    description: '20 世纪修辞艺术巅峰演说，对仗工整、气势磅礴。支持「精选名段」与「1,340 词完整全文」一键切换。',
    fullTextSource: {
      url: '/books/sp-jfk-inaugural.json',
      totalWords: 1340,
      totalParagraphs: 15,
      chapterCount: 1,
      editionNote: '1961 年 1 月 20 日完整演说全文',
    },
    paragraphs: [
      {
        id: 'jfk-1',
        text: 'Let the word go forth from this time and place, to friend and foe alike, that the torch has been passed to a new generation of Americans—born in this century, tempered by war, disciplined by a hard and bitter peace.',
        translation: '让我们从此时此地向朋友也向对手宣告：火炬已经传给了新一代美国人——他们生于本世纪，经受过战争的淬炼，也在艰难苦涩的和平中受到磨砺。',
      },
      {
        id: 'jfk-2',
        text: 'Let us never negotiate out of fear. But let us never fear to negotiate. Let both sides explore what problems unite us instead of belaboring those problems which divide us.',
        translation: '我们绝不因恐惧而谈判，但也绝不畏惧谈判。让双方共同探索能使我们团结的议题，而不是纠缠于造成分裂的分歧。',
      },
      {
        id: 'jfk-3',
        text: 'And so, my fellow Americans: ask not what your country can do for you—ask what you can do for your country. My fellow citizens of the world: ask not what America will do for you, but what together we can do for the freedom of man.',
        translation: '因此，我的美国同胞们：不要问国家能为你做什么，而要问你能为国家做什么。全世界的公民们：不要问美国会为你们做什么，而要问我们携手能为人类的自由做些什么。',
      },
    ],
  },
  {
    id: 'sp-jfk-moon',
    title: 'We Choose to Go to the Moon',
    subtitle: '肯尼迪莱斯大学登月演说',
    author: 'John F. Kennedy (1962)',
    category: 'speech',
    language: 'en',
    difficulty: '中级',
    description: '人类探索星辰大海最鼓舞人心的演讲名段，“不是因为它们容易，而是因为它们艰难”。',
    paragraphs: [
      {
        id: 'moon-1',
        text: 'We set sail on this new sea because there is new knowledge to be gained, and new rights to be won, and they must be won and used for the progress of all people.',
        translation: '我们在这片崭新的海洋上扬帆起航，因为那里有新知待寻、新权待赢，而它们必须被赢得并造福全人类的进步。',
      },
      {
        id: 'moon-2',
        text: 'We choose to go to the moon. We choose to go to the moon in this decade and do the other things, not because they are easy, but because they are hard, because that goal will serve to organize and measure the best of our energies and skills.',
        translation: '我们决定登月。我们决定在这个十年登上月球并完成其他壮举，不是因为它们容易，而是因为它们艰难；因为这一目标能够凝聚并检验我们最卓越的精力与才能。',
      },
      {
        id: 'moon-3',
        text: 'Because that challenge is one that we are willing to accept, one we are unwilling to postpone, and one which we intend to win. Many years ago the great British explorer George Mallory, who was to die on Mount Everest, was asked why did he want to climb it. He said, “Because it is there.”',
        translation: '因为这一挑战是我们乐于接受、不愿推迟且志在必得的。多年前，伟大探险家乔治·马洛里被问及为何要攀登珠穆朗玛峰，他回答说：“因为山就在那里。”',
      },
    ],
  },
  {
    id: 'sp-man-in-arena',
    title: 'The Man in the Arena',
    subtitle: '罗斯福 · 竞技场中的勇者',
    author: 'Theodore Roosevelt (1910)',
    category: 'speech',
    language: 'en',
    difficulty: '高级',
    description: '1910 年巴黎索邦大学演讲传世名篇，献给所有躬身入局、不惧跌倒的实干者。',
    paragraphs: [
      {
        id: 'mia-1',
        text: 'It is not the critic who counts; not the man who points out how the strong man stumbles, or where the doer of deeds could have done them better. The credit belongs to the man who is actually in the arena, whose face is marred by dust and sweat and blood.',
        translation: '真正重要的不是旁观指点的批评家，不是指出强者如何跌倒、或实干者本可做得更好的人。荣誉属于真正身处竞技场中的人，他的脸庞沾满尘土、汗水与鲜血。',
      },
      {
        id: 'mia-2',
        text: 'Who strives valiantly; who errs, who comes short again and again, because there is no effort without error and shortcoming; but who does actually strive to do the deeds; who knows great enthusiasms, the great devotions; who spends himself in a worthy cause.',
        translation: '他英勇拼搏，屡屡失误、一次次功亏一篑，因为没有不伴随失误与缺憾的努力；但他确实躬身力行，深知澎湃的热忱与赤诚的奉献，将自己倾注于崇高的事业。',
      },
      {
        id: 'mia-3',
        text: 'Who at the best knows in the end the triumph of high achievement, and who at the worst, if he fails, at least fails while daring greatly, so that his place shall never be with those cold and timid souls who neither know victory nor defeat.',
        translation: '倘若成功，他终将领略伟大成就的凯旋；倘若失败，他至少是在敢于伟大冒险的途中倒下，因而他的位置永远不会与那些既不知胜利也不知失败的冷漠怯懦之辈为伍。',
      },
    ],
  },
  {
    id: 'sp-julius-caesar',
    title: 'Friends, Romans, Countrymen',
    subtitle: '莎士比亚 · 安东尼凯撒悼词',
    author: 'William Shakespeare',
    category: 'speech',
    language: 'en',
    difficulty: '高级',
    description: '《裘力斯·凯撒》第三幕经典反讽演说，文学史上最精彩的修辞转折，韵律铿锵。',
    paragraphs: [
      {
        id: 'jc-1',
        text: 'Friends, Romans, countrymen, lend me your ears; I come to bury Caesar, not to praise him. The evil that men do lives after them; the good is oft interred with their bones; so let it be with Caesar.',
        translation: '朋友们，罗马人，同胞们，请听我一言：我来是为了安葬凯撒，不是为了赞美他。人们所做的恶行死后常存，善举却往往随骨灰一同深埋；就让凯撒也如此吧。',
      },
      {
        id: 'jc-2',
        text: 'The noble Brutus hath told you Caesar was ambitious: if it were so, it was a grievous fault, and grievously hath Caesar answered it. Here, under leave of Brutus and the rest—for Brutus is an honorable man—come I to speak in Caesar’s funeral.',
        translation: '高贵的布鲁图斯告诉过你们凯撒充满野心；倘若果真如此，那确是一桩重罪，而凯撒也为此付出了惨痛代价。如今经布鲁图斯诸君准许——因为布鲁图斯是位可敬之人——我来在凯撒的葬礼上致词。',
      },
      {
        id: 'jc-3',
        text: 'He was my friend, faithful and just to me: but Brutus says he was ambitious; and Brutus is an honorable man. When that the poor have cried, Caesar hath wept: ambition should be made of sterner stuff.',
        translation: '他是我的朋友，对我忠实而公正；但布鲁图斯说他野心勃勃，而布鲁图斯是位可敬之人。穷苦人哭泣时，凯撒也曾落泪：真正的野心家心肠应该更铁石才对。',
      },
    ],
  },
  {
    id: 'sp-socrates-apology',
    title: 'The Apology of Socrates',
    subtitle: '苏格拉底的申辩',
    author: 'Plato (trans. Benjamin Jowett)',
    category: 'speech',
    language: 'en',
    difficulty: '高级',
    description: '西方哲学史上最伟大的法庭自辩，“未经审视的人生不值得过”。支持「精选片段」与「1.1 万词完整全文」切换。',
    fullTextSource: {
      url: '/books/sp-socrates-apology.json',
      totalWords: 11205,
      totalParagraphs: 247,
      chapterCount: 4,
      editionNote: 'Benjamin Jowett 经典英译全本 · 共 4 部分',
    },
    paragraphs: [
      {
        id: 'soc-1',
        text: 'How you, O Athenians, have been affected by my accusers, I cannot tell; but I know that they almost made me forget who I was—so persuasively did they speak; and yet they have hardly uttered a word of truth.',
        translation: '雅典公民们，我的原告们的话对你们产生了何种影响，我无从知晓；但我知道他们说得如此动听，几乎连我自己都要忘记我是谁了——尽管他们几乎没说出一句真话。',
      },
      {
        id: 'soc-2',
        text: 'The unexamined life is not worth living. I know that I am intelligent, because I know that I know nothing. No evil can happen to a good man, either in life or after death.',
        translation: '未经审视的人生不值得过。我知道自己有智慧，正是因为我知道自己一无所知。对一个善良的人而言，无论生前还是死后，都不会遭受真正的恶。',
      },
      {
        id: 'soc-3',
        text: 'The hour of departure has arrived, and we go our ways—I to die, and you to live. Which is better God only knows.',
        translation: '告别的时刻已到，我们各奔前程——我去赴死，你们继续活着。哪一条路更好，唯有神明知晓。',
      },
    ],
  },
  {
    id: 'sp-mlk-dream',
    title: 'I Have a Dream',
    subtitle: '马丁·路德·金 · 我有一个梦想',
    author: 'Martin Luther King Jr.',
    category: 'speech',
    language: 'en',
    difficulty: '中级',
    description: '充满排比与韵律感的经典演说精选，极佳的英文节奏与长句呼吸感训练材料。',
    paragraphs: [
      {
        id: 'mlk-1',
        text: 'I say to you today, my friends, so even though we face the difficulties of today and tomorrow, I still have a dream. It is a dream deeply rooted in the American dream.',
        translation: '朋友们，今天我对你们说，尽管眼下和明天我们仍面临重重困难，但我依然有一个梦想。这是一个深深扎根于美国梦中的梦想。',
      },
      {
        id: 'mlk-2',
        text: 'I have a dream that my four little children will one day live in a nation where they will not be judged by the color of their skin but by the content of their character.',
        translation: '我梦想有一天，我的四个年幼的孩子将生活在一个不以肤色、而以品格优劣来评判他们的国度。',
      },
      {
        id: 'mlk-3',
        text: 'With this faith, we will be able to hew out of the mountain of despair a stone of hope. With this faith, we will be able to transform the jangling discords of our nation into a beautiful symphony of brotherhood.',
        translation: '怀着这种信念，我们将能从绝望之岭劈出一块希望之石；怀着这种信念，我们将能把国家刺耳的争吵声化作一首手足情深的优美交响曲。',
      },
      {
        id: 'mlk-4',
        text: 'This will be the day when all of God’s children will be able to sing with new meaning: Let freedom ring from every hill and molehill of Mississippi. From every mountainside, let freedom ring.',
        translation: '这一天终将到来，所有人都能以崭新的含义放声高歌：让自由之声在密西西比的每一座山丘响起，在每一处山坡回荡。',
      },
    ],
  },
  {
    id: 'sp-rowling-failure',
    title: 'The Fringe Benefits of Failure',
    subtitle: 'J.K. 罗琳哈佛毕业演讲',
    author: 'J.K. Rowling',
    category: 'speech',
    language: 'en',
    difficulty: '中级',
    description: '哈佛大学毕业演讲名段节选，深刻幽默的现代英语散文表达。',
    paragraphs: [
      {
        id: 'jkr-1',
        text: 'Failure meant a stripping away of the inessential. I stopped pretending to myself that I was anything other than what I was, and began to direct all my energy into finishing the only work that mattered to me.',
        translation: '失败意味着剥离一切无关紧要的东西。我不再向自己假装成别的模样，而是开始把全部精力投入到完成那件唯一对我有意义的作品上。',
      },
      {
        id: 'jkr-2',
        text: 'Rock bottom became the solid foundation on which I rebuilt my life. You might never fail on the scale I did, but some failure in life is inevitable. It is impossible to live without failing at something, unless you live so cautiously that you might as well not have lived at all.',
        translation: '跌入谷底成了我重建人生的坚实基石。你或许永远不会经历像我那样惨烈的失败，但人生中的某些挫败在所难免。活着就不可能不遭遇失败，除非你谨慎到仿佛从未真正活过。',
      },
      {
        id: 'jkr-3',
        text: 'We do not need magic to change the world; we carry all the power we need inside ourselves already: we have the power to imagine better.',
        translation: '我们不需要魔法来改变世界；我们内心早已拥有所需的全部力量：我们拥有想象更美好事物的能力。',
      },
    ],
  },

  // ===================== 外刊精读 (Magazine / Essays) =====================
  {
    id: 'mg-deep-focus',
    title: 'The Quiet Power of Deep Focus',
    subtitle: '深度专注的静谧力量',
    author: 'Modern Quarterly',
    category: 'magazine',
    language: 'en',
    difficulty: '中级',
    description: '外刊风格深度工作评论，地道现代书面语与高频职场词汇，练速与积累表达两不误。',
    paragraphs: [
      {
        id: 'df-1',
        text: 'In an economy saturated with notifications, uninterrupted attention has become an unusually scarce asset. Most knowledge workers spend their days reacting to small, urgent pings while postponing the slow, demanding work that actually moves the needle.',
        translation: '在充斥着消息推送的经济体里，不被打断的专注力已成为一种极其稀缺的资产。大多数知识工作者整天都在回应琐碎紧急的提示音，却一再推迟真正能带来突破的深度工作。',
      },
      {
        id: 'df-2',
        text: 'Deep focus is rarely a matter of heroic willpower. Instead, it grows out of deliberate friction: silencing nonessential alerts, closing superfluous browser tabs, and carving out a predictable block of quiet hours every morning.',
        translation: '深度专注很少依靠惊人的意志力，它往往源于刻意的环境约束：关闭非必要提醒、关掉多余的浏览器标签页，并在每天清晨划出一段雷打不动的安静时段。',
      },
      {
        id: 'df-3',
        text: 'Cognitive researchers call the lingering drag after each context switch “attention residue.” Even a thirty-second glance at a chat thread leaves a faint mental shadow that dulls analytical clarity for the next fifteen minutes.',
        translation: '认知研究者将每次切换任务后残留的拖累称为“注意力残留”。哪怕只是花三十秒瞥一眼聊天消息，也会在接下来十五分钟内悄悄削弱你的分析敏锐度。',
      },
      {
        id: 'df-4',
        text: 'When you protect two quiet hours each day, subtle patterns begin to surface on their own. What looked impossible in a fragmented afternoon often yields effortlessly to a calm, unbroken mind.',
        translation: '当你每天守住两个安静的小时，细微的规律便会自然浮现。在支离破碎的午后看似无解的难题，往往会在平静而连贯的思考面前迎刃而解。',
      },
    ],
  },
  {
    id: 'mg-small-habits',
    title: 'Why Small Habits Outlast Ambition',
    subtitle: '微习惯为何胜过宏大雄心',
    author: 'Behavioral Review',
    category: 'magazine',
    language: 'en',
    difficulty: '初级',
    description: '习惯养成与复利效应英文精读，句式清晰流畅，适合日常 60–90 WPM 稳定输出训练。',
    paragraphs: [
      {
        id: 'sh-1',
        text: 'We tend to overestimate the drama of a single breakthrough and underestimate the quiet arithmetic of daily consistency. Improving by just one percent each day sounds almost invisible in the first week, yet compounds dramatically over a year.',
        translation: '我们往往高估一次戏剧性突破的力量，却低估了每日坚持背后安静的复利效应。每天只进步百分之一在第一周几乎察觉不到，但累积一年便会产生惊人的质变。',
      },
      {
        id: 'sh-2',
        text: 'Motivation is a notoriously unreliable fuel. It surges on Sunday evenings and evaporates by Wednesday afternoon. Systems, by contrast, operate quietly in the background regardless of your mood.',
        translation: '众所周知，动力是一种极不可靠的燃料。它在周日晚上高涨，却常常在周三下午消散殆尽。相比之下，良好的系统不论你情绪如何，都会在后台默默运转。',
      },
      {
        id: 'sh-3',
        text: 'The secret to building a durable habit is shrinking the entry threshold until resistance disappears. Practicing ten calm minutes of touch typing every morning beats an exhausting two-hour marathon once a month.',
        translation: '养成持久习惯的秘诀，是把启动门槛缩小到阻力消失。每天早晨平静地练习十分钟盲打，远胜过每个月咬牙坚持一次精疲力竭的两小时马拉松。',
      },
    ],
  },
  {
    id: 'mg-thinking-machines',
    title: 'Human Taste in the Age of AI',
    subtitle: 'AI 时代的人类品味',
    author: 'Tech & Culture',
    category: 'magazine',
    language: 'en',
    difficulty: '高级',
    description: '探讨 AI 时代人类品味与判断力的科技外刊长文，含高级抽象词汇与精准从句。',
    paragraphs: [
      {
        id: 'tm-1',
        text: 'Whenever the cost of generating drafts collapses toward zero, the bottleneck quietly shifts from production to curation. Abundance does not eliminate the need for craftsmanship; it makes discernment dramatically more valuable.',
        translation: '每当生成草稿的成本趋近于零，真正的瓶颈就会悄然从“生产”转向“甄别”。内容充裕并未削弱对匠心的需求，反而让敏锐的判断力变得空前珍贵。',
      },
      {
        id: 'tm-2',
        text: 'Algorithms excel at interpolating across patterns they have already absorbed, producing fluent averages in milliseconds. Yet genuine originality frequently begins at the edges, where a restless observer notices what everyone else politely ignored.',
        translation: '算法擅长在既有模式之间做平滑插值，能在毫秒间生成流畅的平均答案。然而真正的原创性往往诞生于边缘地带——在那里，一位不安分的观察者注意到了被众人礼貌忽略的细节。',
      },
      {
        id: 'tm-3',
        text: 'The most compelling tools of the next decade will not replace human agency with opaque automation. Rather, they will amplify clarity, preserve tactile feedback, and leave the creative steering wheel firmly in the user’s hands.',
        translation: '未来十年最动人的工具不会用黑箱式的自动化取代人的主观能动性；相反，它们会放大思维的清晰度，保留细腻的交互手感，并把创作的方向盘牢牢交还到用户手中。',
      },
    ],
  },

  // ===================== 考试阅读 (IELTS / TOEFL / 考研) =====================
  {
    id: 'ex-ielts-urban',
    title: 'IELTS · Urban Green Corridors',
    subtitle: '雅思阅读 · 城市绿色廊道',
    author: 'Academic Reading',
    category: 'exam',
    language: 'en',
    difficulty: '中级',
    description: '雅思学术阅读真题风格短文，涵盖城市生态、微气候与高频学术词汇拼写。',
    paragraphs: [
      {
        id: 'iu-1',
        text: 'As metropolitan populations expand, dense expanses of asphalt and concrete absorb solar radiation throughout the afternoon and release it slowly after sunset, creating what climatologists describe as the urban heat island effect.',
        translation: '随着大都市人口不断扩张，大片密集的沥青与混凝土在午后吸收太阳辐射，并在日落后缓慢释放，形成了气候学家所称的“城市热岛效应”。',
      },
      {
        id: 'iu-2',
        text: 'To counteract rising summer temperatures without relying solely on energy-intensive air conditioning, urban planners increasingly weave interconnected green corridors—shaded boulevards, pocket parks, and vegetated rooftops—directly into commercial districts.',
        translation: '为了在不单纯依赖高耗能空调的情况下缓解夏季高温，城市规划师越来越多地将彼此连通的绿色廊道——林荫大道、口袋公园与屋顶绿化——直接编织进商业街区之中。',
      },
      {
        id: 'iu-3',
        text: 'Field measurements across twelve European cities indicate that continuous tree canopies can lower street-level temperatures by up to four degrees Celsius while simultaneously filtering airborne particulates and absorbing stormwater runoff.',
        translation: '针对十二座欧洲城市的实地测量表明，连贯的树冠层可将街道层温度降低多达四摄氏度，同时过滤空气中的颗粒物并吸收暴雨径流。',
      },
    ],
  },
  {
    id: 'ex-toefl-sleep',
    title: 'TOEFL · Memory and Sleep',
    subtitle: '托福阅读 · 睡眠与记忆整合',
    author: 'Neuroscience Passage',
    category: 'exam',
    language: 'en',
    difficulty: '高级',
    description: '托福神经科学经典阅读风格，高频学术长词拼写利器。',
    paragraphs: [
      {
        id: 'ts-1',
        text: 'For decades, sleep was widely regarded as a passive period of neural dormancy during which the brain simply powered down to conserve metabolic energy. Modern neuroimaging has overturned that assumption entirely.',
        translation: '几十年来，睡眠普遍被视为神经系统被动休眠的阶段，人们以为大脑只是关闭运作以节省代谢能量。现代神经影像技术彻底推翻了这一假设。',
      },
      {
        id: 'ts-2',
        text: 'During deep slow-wave sleep, newly acquired facts and motor skills temporarily stored in the hippocampus are systematically replayed and transferred to the neocortex for durable long-term consolidation.',
        translation: '在深度慢波睡眠期间，暂存于海马体中的新习得知识与运动技能会被系统性地重放，并转移至新皮层以完成稳固的长期记忆整合。',
      },
      {
        id: 'ts-3',
        text: 'Remarkably, experiments with musicians and touch typists show that overnight sleep often improves finger accuracy and sequence speed by nearly twenty percent without a single additional minute of conscious rehearsal.',
        translation: '令人惊叹的是，针对音乐家与盲打练习者的实验显示，哪怕不再增加一分钟的有意识练习，一夜好眠也常常能将手指准确率与击键速度提升近百分之二十。',
      },
    ],
  },
  {
    id: 'ex-kaoyan-choice',
    title: '考研阅读 · The Paradox of Choice',
    subtitle: '选择的悖论',
    author: 'Economic Digest',
    category: 'exam',
    language: 'en',
    difficulty: '高级',
    description: '考研英语高频经济学与消费心理主题，长难句结构紧凑。',
    paragraphs: [
      {
        id: 'ky-1',
        text: 'Conventional economic theory rests on a straightforward premise: the wider the assortment of options available to rational consumers, the higher the likelihood that each individual will locate an ideal match.',
        translation: '传统经济学理论建立在一个直截了当的前提之上：理性消费者面对的选择范围越广，每个人找到理想匹配的可能性就越高。',
      },
      {
        id: 'ky-2',
        text: 'Yet empirical retail studies repeatedly reveal an unexpected threshold. Beyond a modest number of alternatives, decision fatigue sets in, prompting shoppers either to delay purchase altogether or to feel lingering regret afterward.',
        translation: '然而，实证零售研究反复揭示了一个意想不到的临界点：一旦备选方案超过适度数量，决策疲劳便会袭来，促使消费者要么干脆推迟购买，要么在事后感到挥之不去的懊悔。',
      },
    ],
  },

  // ===================== 日常精选 (Daily / Warm-up) =====================
  {
    id: 'dl-kyoto-morning',
    title: 'A Quiet Morning in Kyoto',
    subtitle: '京都静谧清晨',
    author: 'Travel Journal',
    category: 'daily',
    language: 'en',
    difficulty: '初级',
    description: '画面感极强的日常英语散文，词句轻快自然，适合每天开工前舒展指节。',
    paragraphs: [
      {
        id: 'km-1',
        text: 'At six in the morning, the narrow wooden lanes near the river feel almost untouched by the rush of the city. Soft mist drifts above the stone bridge while a bakery around the corner begins to fill the cool air with the scent of warm bread.',
        translation: '清晨六点，河畔狭窄的木屋小巷几乎未受都市喧嚣的侵扰。轻薄的晨雾掠过石桥，转角的面包房开始将温热的面包香气送入微凉的空气中。',
      },
      {
        id: 'km-2',
        text: 'An elderly shopkeeper sweeps damp maple leaves from the doorway with slow, practiced strokes. A single cyclist glides past along the canal, the faint hum of bicycle tires blending gently with the rush of clear water.',
        translation: '一位年长的店主正熟练而从容地清扫门前微湿的枫叶。一位骑行者沿运河轻轻滑过，车轮细微的摩擦声柔和地融入清澈流水的声响里。',
      },
    ],
  },
  {
    id: 'dl-rhythm-typing',
    title: 'Finding Rhythm on the Keyboard',
    subtitle: '键盘上的韵律',
    author: 'Qwerty Prose',
    category: 'daily',
    language: 'en',
    difficulty: '初级',
    description: '专为盲打节奏与高频字母组合设计的流畅英文练习短文。',
    paragraphs: [
      {
        id: 'rt-1',
        text: 'Great typing feels less like hitting individual keys and more like playing a simple melody. Once your fingers recognize common English patterns such as “the”, “and”, and “ing”, whole words start flowing out in single smooth motions.',
        translation: '出色的打字体验与其说是逐个敲击按键，不如说更像弹奏一段简洁的旋律。一旦你的手指记住常见英文词素组合，整个单词便会一气呵成地自然流出。',
      },
      {
        id: 'rt-2',
        text: 'Resist the urge to sprint at maximum speed from the very first sentence. Keep your wrists relaxed, look two words ahead of the cursor, and aim for ninety-eight percent accuracy before pushing the tempo higher.',
        translation: '克制住从第一句就全力冲刺的冲动。保持手腕放松，目光提前扫视后方两个单词，先把准确率稳在百分之九十八以上，再循序渐进地提高节奏。',
      },
    ],
  },

  // ===================== 科技与代码 (Tech & Code) =====================
  {
    id: 'tc-craft-software',
    title: 'Craft and Taste in Software',
    subtitle: '软件的匠心与品味',
    author: 'Engineering Notes',
    category: 'tech',
    language: 'en',
    difficulty: '中级',
    description: '面向开发者与产品人的高质量英文工程随笔，探讨软件细节、速度与审美品味。',
    paragraphs: [
      {
        id: 'cs-1',
        text: 'Users rarely articulate why one application feels delightful while another feels exhausting, yet they sense the difference within seconds. Smooth transitions, thoughtful keyboard shortcuts, and generous whitespace quietly signal respect for the user’s time.',
        translation: '用户很少能说清为什么一款应用用起来令人愉悦，而另一款却令人疲惫，但他们在几秒钟内就能感知到这种差别。丝滑的过渡、贴心的快捷键与克制的留白，都在无声地传递着对用户时间的尊重。',
      },
      {
        id: 'cs-2',
        text: 'Speed is not merely a technical benchmark measured in milliseconds; it is a foundational product feature. When an interface responds faster than conscious expectation, the tool disappears and the user stays immersed in direct creative flow.',
        translation: '速度绝不仅仅是以毫秒计量的技术指标，它本身就是核心产品体验。当界面的响应快过人的有意识预期时，工具本身便会隐去，用户得以始终沉浸在直接的创作心流之中。',
      },
    ],
  },
  {
    id: 'tc-code-ts',
    title: 'TypeScript · Clean Utilities',
    subtitle: 'TS 工程工具函数',
    author: 'Code Practice',
    category: 'tech',
    language: 'code',
    difficulty: '中级',
    description: '高频实战 TypeScript 代码片段，支持回车自动缩进，专项训练括号与符号键位。',
    paragraphs: [
      {
        id: 'ts-1',
        text: `export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}`,
        translation: '数值区间限幅函数：将任意数字约束在 [min, max] 闭区间内。',
      },
      {
        id: 'ts-2',
        text: `export function debounce<T extends (...args: unknown[]) => void>(
  fn: T,
  delay = 200
) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
        translation: '泛型防抖工具函数：在连续高频触发结束后延迟执行目标回调。',
      },
    ],
  },
]
