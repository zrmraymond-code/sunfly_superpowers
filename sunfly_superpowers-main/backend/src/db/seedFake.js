const db = require('./connection');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
function seedFakeData() {
    console.log('=== Seeding fake demo data ===');

    // --- Helpers ---
    const IMAGE_POOL = (() => {
        const imgDir = path.join(__dirname, '..', '..', '..', 'material', 'images');
        if (!fs.existsSync(imgDir)) {
            return [];
        }
        return fs.readdirSync(imgDir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
    })();
    const pickImage = (i) => `/uploads/wikis/${IMAGE_POOL[i % IMAGE_POOL.length]}`;
    const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const now = () => new Date().toISOString().replace('T', ' ').substring(0, 19);
    const daysAgo = (n) => {
        const d = new Date(Date.now() - n * 86400000);
        return d.toISOString().replace('T', ' ').substring(0, 19);
    };
    const jsonArr = (arr) => JSON.stringify(arr);
    const jsonObj = (obj) => JSON.stringify(obj);

    // --- 1. Users (create if only admin exists) ---
    const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
    if (userCount <= 1) {
        const users = [
            {
                nickname: '溪流行者',
                avatar: '',
                role: 'creator',
                bio: '热爱飞钓，专注溪流',
                password: '123456',
                city: '成都',
                level: 'semi_pro',
                expertise: '["溪流","干蝇"]',
                certified_guide: 0,
                real_name: '张明',
                wechat_id: 'zhangming_fly'
            },
            {
                nickname: '飞蝇小王子',
                avatar: '',
                role: 'creator',
                bio: '绑制爱好者，分享毛钩技巧',
                password: '123456',
                city: '北京',
                level: 'pro',
                expertise: '["绑制","若虫"]',
                certified_guide: 0,
                real_name: '李飞',
                wechat_id: 'lifei_tie'
            },
            {
                nickname: '钓鱼老陈',
                avatar: '',
                role: 'creator',
                bio: '退休了，天天钓鱼',
                password: '123456',
                city: '杭州',
                level: 'master',
                expertise: '["实战","溪流","湖库"]',
                certified_guide: 1,
                real_name: '陈建国',
                wechat_id: 'cjg_fishing'
            },
            {
                nickname: '山涧渔夫',
                avatar: '',
                role: 'creator',
                bio: '川西山涧是我的主场',
                password: '123456',
                city: '雅安',
                level: 'pro',
                expertise: '["溪流","涉水"]',
                certified_guide: 1,
                real_name: '王大伟',
                wechat_id: 'wangdw_guide'
            },
            {
                nickname: '水边一坐',
                avatar: '',
                role: 'creator',
                bio: '飞钓入门中，请多指教',
                password: '123456',
                city: '广州',
                level: 'beginner',
                expertise: '["入门"]',
                certified_guide: 0,
                real_name: '',
                wechat_id: ''
            },
            {
                nickname: 'FlyTiger',
                avatar: '',
                role: 'creator',
                bio: '专注高原湖泊飞钓',
                password: '123456',
                city: '大理',
                level: 'amateur',
                expertise: '["湖库","虹鳟"]',
                certified_guide: 0,
                real_name: 'Alex',
                wechat_id: 'alex_flytiger'
            },
            {
                nickname: '毛毛虫绑制',
                avatar: '',
                role: 'creator',
                bio: '手工毛钩绑制匠人',
                password: '123456',
                city: '苏州',
                level: 'pro',
                expertise: '["绑制","干式毛钩","若虫"]',
                certified_guide: 0,
                real_name: '周小慧',
                wechat_id: 'zhou_flytie'
            },
            {
                nickname: '海浪飞钓',
                avatar: '',
                role: 'creator',
                bio: '海水飞钓探险者',
                password: '123456',
                city: '深圳',
                level: 'semi_pro',
                expertise: '["海钓","抛投"]',
                certified_guide: 0,
                real_name: '黄海',
                wechat_id: 'huanghai_salt'
            },
            {
                nickname: '装备控老刘',
                avatar: '',
                role: 'creator',
                bio: '研究各种飞钓装备',
                password: '123456',
                city: '上海',
                level: 'amateur',
                expertise: '["装备","抛投"]',
                certified_guide: 0,
                real_name: '刘强',
                wechat_id: 'liuq_gear'
            },
            {
                nickname: '虹鳟猎人',
                avatar: '',
                role: 'creator',
                bio: '专攻冷水鱼，最爱虹鳟',
                password: '123456',
                city: '哈尔滨',
                level: 'semi_pro',
                expertise: '["虹鳟","褐鳟","溪鳟"]',
                certified_guide: 0,
                real_name: '赵斌',
                wechat_id: ''
            },
            {
                nickname: '太极钓手',
                avatar: '',
                role: 'creator',
                bio: '以柔克刚，四两拨千斤',
                password: '123456',
                city: '武汉',
                level: 'amateur',
                expertise: '["Spey","抛投"]',
                certified_guide: 0,
                real_name: '',
                wechat_id: ''
            },
            {
                nickname: '小河流水',
                avatar: '',
                role: 'creator',
                bio: '从小在河边长大',
                password: '123456',
                city: '重庆',
                level: 'beginner',
                expertise: '["入门"]',
                certified_guide: 0,
                real_name: '',
                wechat_id: ''
            },
            {
                nickname: '北境飞钓',
                avatar: '',
                role: 'creator',
                bio: '在东北的大河里追寻巨物',
                password: '123456',
                city: '长春',
                level: 'pro',
                expertise: '["溪流","湖库","若虫"]',
                certified_guide: 0,
                real_name: '孙浩',
                wechat_id: 'sunhao_ne'
            },
            {
                nickname: '钓点猎人',
                avatar: '',
                role: 'creator',
                bio: '探索全国优质飞钓钓点',
                password: '123456',
                city: '昆明',
                level: 'semi_pro',
                expertise: '["钓点","溪流"]',
                certified_guide: 1,
                real_name: '段鹏',
                wechat_id: 'duanp_spot'
            },
            {
                nickname: '风清扬',
                avatar: '',
                role: 'creator',
                bio: '无招胜有招，毛钩在手天下我有',
                password: '123456',
                city: '西安',
                level: 'master',
                expertise: '["绑制","抛投","实战"]',
                certified_guide: 0,
                real_name: '马清风',
                wechat_id: 'maqf_fly'
            },
            {
                nickname: '渔具店小李',
                avatar: '',
                role: 'shop_admin',
                bio: '飞钓装备专卖，品质保证',
                password: '123456',
                city: '成都',
                level: 'amateur',
                expertise: '[]',
                certified_guide: 0,
                real_name: '李小军',
                wechat_id: 'lxj_shop'
            },
            {
                nickname: '装备仓掌柜',
                avatar: '',
                role: 'shop_admin',
                bio: '进口飞钓装备批发',
                password: '123456',
                city: '广州',
                level: 'amateur',
                expertise: '[]',
                certified_guide: 0,
                real_name: '林老板',
                wechat_id: 'lin_gear_shop'
            },
            {
                nickname: '飞钓摄影师',
                avatar: '',
                role: 'creator',
                bio: '用镜头记录飞钓之美',
                password: '123456',
                city: '厦门',
                level: 'amateur',
                expertise: '["涉水"]',
                certified_guide: 0,
                real_name: '陈摄影师',
                wechat_id: 'chen_photo'
            },
            {
                nickname: '新手小王',
                avatar: '',
                role: 'creator',
                bio: '刚入门，跟着大佬学习',
                password: '123456',
                city: '南京',
                level: 'beginner',
                expertise: '[]',
                certified_guide: 0,
                real_name: '',
                wechat_id: ''
            },
            {
                nickname: '水中影',
                avatar: '',
                role: 'creator',
                bio: '用飞钓感受大自然的馈赠',
                password: '123456',
                city: '贵阳',
                level: 'amateur',
                expertise: '["马口","翘嘴"]',
                certified_guide: 0,
                real_name: '杨柳',
                wechat_id: ''
            }
        ];

        // Hash all passwords
        const hashedPw = bcrypt.hashSync('123456', 10);
        for (const u of users) {
            u.password = hashedPw;
        }
        const insUser =
            db.prepare(`INSERT INTO users (nickname, avatar, role, bio, password, city, level, expertise, certified_guide, real_name, wechat_id, points, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        const insAll = db.transaction(() => {
            for (const u of users) {
                const points = rand(0, 5000);
                const ts = daysAgo(rand(1, 180));
                insUser.run(u.nickname, u.avatar, u.role, u.bio, u.password, u.city, u.level, u.expertise, u.certified_guide, u.real_name, u.wechat_id, points, ts, ts);
            }
        });
        insAll();
        console.log(`Seeded ${users.length} users`);
    } else {
        console.log(`Users already seeded (${userCount} rows), skipping`);
    }
    const allUsers = db.prepare('SELECT id, role FROM users').all();
    const creatorIds = allUsers.filter((u) => u.role === 'creator').map((u) => u.id);
    const shopAdminIds = allUsers.filter((u) => u.role === 'shop_admin').map((u) => u.id);
    const adminId = allUsers.find((u) => u.role === 'admin')?.id || 1;

    // --- 2. User-generated contents ---
    const contentCount = db.prepare('SELECT COUNT(*) as c FROM contents WHERE user_id != ?').get(adminId).c;
    if (contentCount === 0) {
        const catIds = db
            .prepare('SELECT id FROM categories WHERE parent_id IS NOT NULL')
            .all()
            .map((r) => r.id);
        const tagIds = db
            .prepare('SELECT id FROM tags')
            .all()
            .map((r) => r.id);
        const articleTemplates = [
            {
                title: '今天在青城山溪流钓到的虹鳟',
                bodyHtml:
                    '<p>天气不错，起了个大早去青城山。水位刚刚好，水流不急不缓。</p><p>第三竿就中了第一条虹鳟，用的14号干蝇。这条虹鳟大概35cm，虽然不算大但拉力十足。</p><p>下午又中了两条，都是好鱼。分享几张照片给大家看看。</p><p>总结：这个时候去溪流，水温刚好，虹鳟活跃度很高。建议用干蝇或者小型若虫。</p>',
                type: 'article',
                coverIdx: 0,
                categoryIdx: 2,
                difficulty: 'medium',
                target_fish: '虹鳟',
                style: '干蝇钓法'
            },
            {
                title: '新手必看：如何选择第一根飞钓竿',
                bodyHtml:
                    '<h2>写在前面</h2><p>很多新手朋友问我第一根飞钓竿该怎么选，今天系统性地讲一下。</p><h2>竿号选择</h2><p>新手入门推荐用5号竿（#5），这个号数通用性最强，既可以钓溪流里的中小型鱼，也能应对小型湖泊的钓鱼场景。</p><h2>长度</h2><p>溪流用建议8英尺左右，湖泊用9英尺。如果只买一根，选9英尺的最实用。</p><h2>预算</h2><p>入门不需要太贵，300-500元价位已经有不少好选择。关键是先上手，后面再升级。</p>',
                type: 'article',
                coverIdx: 5,
                categoryIdx: 9,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '手工绑制：亚当式干蝇详细教程',
                bodyHtml:
                    '<p>今天分享一款经典干蝇——Adams的绑制全过程。</p><h2>材料清单</h2><ul><li>钩：#12-16标准干蝇钩</li><li>尾：棕色和灰色鸡颈羽混合</li><li>身：灰色细线</li><li>翅：灰色鸡翅羽尖</li><li>颈：棕色和灰色鸡颈羽混合</li></ul><h2>步骤</h2><ol><li>固定钩子，绕线座</li><li>绑尾羽</li><li>绕制身体</li><li>安装翅膀</li><li>安装颈羽</li><li>收尾打结</li></ol><p>这款毛钩在溪流钓虹鳟时效果非常好，建议多绑几枚备用。</p>',
                type: 'article',
                coverIdx: 10,
                categoryIdx: 3,
                difficulty: 'hard',
                target_fish: '虹鳟',
                style: '干蝇',
                is_tying_tutorial: 1,
                material_list: '["12号干蝇钩","棕色鸡颈羽","灰色鸡翅羽","灰色细线","绑制线"]'
            },
            {
                title: '洱海飞钓攻略：高原湖泊的独特魅力',
                bodyHtml:
                    '<p>大理洱海，海拔1972米的高原湖泊，是飞钓爱好者的天堂。</p><h2>鱼种</h2><p>洱海主要飞钓鱼种是翘嘴和少量鲈鱼。翘嘴个体一般在20-40cm之间。</p><h2>最佳季节</h2><p>4月到10月是最佳作钓期，避开冬季大风天气。</p><h2>钓点推荐</h2><p>洱海北岸和东岸有不少不错的钓点，水草丰美，鱼类活动频繁。</p><h2>建议装备</h2><p>6号竿+WF浮水线，毛钩用小型饰带或者干蝇。</p>',
                type: 'article',
                coverIdx: 20,
                categoryIdx: 0,
                difficulty: 'medium',
                target_fish: '翘嘴',
                style: '饰带钓法'
            },
            {
                title: 'Spey抛投技术入门：大河钓法的精髓',
                bodyHtml:
                    '<p>Spey抛投是大河飞钓的核心技术，今天分享入门要点。</p><h2>什么是Spey抛投</h2><p>Spey是一种不需要背后空间的抛投方式，特别适合岸边有障碍物的河流。</p><h2>基本姿势</h2><p>双脚分开站立，面朝河流下游。竿头贴近水面，用水的张力来辅助抛投。</p><h2>常见手法</h2><p>Single Spey和Double Spey是最基础的两种手法。建议先在草地上练习，再到水边实战。</p><h2>装备要求</h2><p>Spey竿通常比普通飞钓竿长，一般在12-15英尺。如果只是想尝试，用9英尺的普通竿也可以练习基本动作。</p>',
                type: 'article',
                coverIdx: 30,
                categoryIdx: 12,
                difficulty: 'hard',
                target_fish: '',
                style: 'Spey'
            },
            {
                title: '春季溪流飞钓安全须知',
                bodyHtml:
                    '<h2>安全第一</h2><p>春季溪流水量变化大，安全意识不能丢。</p><ul><li>穿好涉水裤和防滑鞋，溪流石头很滑</li><li>随时观察水位变化，上游可能突然放水</li><li>带好救生衣，即使会游泳也不能大意</li><li>结伴而行，不要单独深入陌生钓点</li><li>手机放防水袋，关键时刻能求救</li><li>告知家人你的行程计划和预计返回时间</li></ul><p>安全回家才是最好的钓鱼。</p>',
                type: 'article',
                coverIdx: 40,
                categoryIdx: 14,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '夜钓飞蝇：夏夜溪流的别样体验',
                bodyHtml:
                    '<p>夏夜飞钓是一种独特的体验，分享几个要点。</p><h2>时机</h2><p>黄昏到晚上10点是最佳窗口期。这时候大型鳟鱼会出来觅食。</p><h2>毛钩选择</h2><p>夜钓用大型毛钩，如老鼠图案或者大型蛾类图案。鱼在夜间靠震动和轮廓来判断猎物。</p><h2>安全</h2><p>夜钓安全尤为重要：头灯必备、熟悉钓点地形、不要独自前往陌生水域。</p>',
                type: 'article',
                coverIdx: 50,
                categoryIdx: 16,
                difficulty: 'hard',
                target_fish: '褐鳟',
                style: '夜钓'
            },
            {
                title: '飞钓轮的保养与维护',
                bodyHtml:
                    '<p>飞钓轮是精密装备，做好保养能延长使用寿命。</p><h2>日常保养</h2><ol><li>每次使用后用清水冲洗</li><li>擦干表面水分</li><li>松开刹车</li></ol><h2>定期维护</h2><ol><li>每季度拆开清洁内部</li><li>检查轴承是否需要上润滑油</li><li>检查刹车片磨损情况</li></ol><p>一个保养好的飞钓轮可以用十年以上。</p>',
                type: 'article',
                coverIdx: 60,
                categoryIdx: 13,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '新手第一次飞钓实战记录',
                bodyHtml:
                    '<p>作为一个飞钓新手，今天终于第一次实战了！</p><p>地点选在了郊区的一条小溪，主要是马口和溪鳟。用的5号竿和WF浮水线。</p><p>第一小时完全在练习抛投，最好笑的是把毛钩甩到了身后的树上。不过坚持下来了，第三个小时终于钓到了第一条鱼——一条小马口！虽然不大，但那个感觉太棒了。</p><p>总结：飞钓入门确实需要耐心，但一旦上手，那种与自然融为一体的感觉是其他钓法给不了的。</p>',
                type: 'article',
                coverIdx: 70,
                categoryIdx: 16,
                difficulty: 'easy',
                target_fish: '马口',
                style: ''
            },
            {
                title: '川西秘境：四姑娘山溪流探钓',
                bodyHtml:
                    '<p>周末和几个钓友驱车6小时，来到四姑娘山脚下的一处溪流。</p><h2>环境</h2><p>海拔3000米左右的高山溪流，水温很低，但水质超级清澈。两岸是原始森林，风景绝美。</p><h2>鱼获</h2><p>主要是溪鳟，个体不大但非常漂亮，身上的斑点像星星一样。一共钓了5条，全部放流。</p><h2>建议</h2><p>这种高山溪流建议用3-4号竿，毛钩用小号干蝇。注意保暖，即使是夏天，早晚温度也很低。</p>',
                type: 'article',
                coverIdx: 80,
                categoryIdx: 4,
                difficulty: 'medium',
                target_fish: '溪鳟',
                style: '干蝇钓法'
            },
            {
                title: '若虫绑制：铜头若虫详细步骤',
                bodyHtml:
                    '<p>铜头若虫是最经典有效的若虫毛钩之一，今天分享详细的绑制过程。</p><h2>材料</h2><ul><li>钩：#10-14 2X长柄若虫钩</li><li>头：金色铜珠</li><li>尾：雉鸡尾部纤维</li><li>肋：金色细铜丝</li><li>身：棕色羽毛纤维</li><li>胸：灰色鸵鸟毛</li></ul><h2>绑制步骤</h2><ol><li>将铜珠穿入钩柄</li><li>绕线座到钩弯处</li><li>绑尾羽</li><li>绕肋材</li><li>绕制身体</li><li>制作胸部</li><li>收尾</li></ol><p>铜头若虫下沉快，适合在流速较大的溪流中使用。</p>',
                type: 'article',
                coverIdx: 90,
                categoryIdx: 5,
                difficulty: 'medium',
                target_fish: '虹鳟',
                style: '若虫',
                is_tying_tutorial: 1,
                material_list: '["10号若虫钩","金色铜珠","雉鸡尾羽","金色铜丝","棕色羽毛"]'
            },
            {
                title: '飞钓视频｜雨中溪流钓褐鳟',
                videoUrl: 'https://example.com/video1.mp4',
                bodyHtml: '<p>下雨天钓褐鳟，水有点浑但是鱼口不错。</p>',
                type: 'video',
                coverIdx: 100,
                categoryIdx: 3,
                difficulty: 'medium',
                target_fish: '褐鳟',
                style: ''
            },
            {
                title: '飞钓视频｜慢动作抛投演示',
                videoUrl: 'https://example.com/video2.mp4',
                bodyHtml: '<p>慢动作记录飞钓抛投全过程，供新手学习参考。</p>',
                type: 'video',
                coverIdx: 110,
                categoryIdx: 10,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '飞钓视频｜高原湖泊大翘嘴',
                videoUrl: 'https://example.com/video3.mp4',
                bodyHtml: '<p>大理洱海钓获45cm翘嘴全过程。</p>',
                type: 'video',
                coverIdx: 120,
                categoryIdx: 0,
                difficulty: 'medium',
                target_fish: '翘嘴',
                style: ''
            },
            {
                title: '鱼线结大全：飞钓必学的6种线结',
                bodyHtml:
                    "<p>线结是飞钓的基础技能，这些是最常用的：</p><h2>1. 手术结 (Surgeon's Knot)</h2><p>连接主线和前导线最常用的结。</p><h2>2. 血结 (Blood Knot)</h2><p>连接两段不同直径的线。</p><h2>3. 改进型克林奇结 (Improved Clinch Knot)</h2><p>连接毛钩和前导线。</p><h2>4. 环结 (Loop Knot)</h2><p>让毛钩在水中更自然地摆动。</p><h2>5. 奥尔布赖特结 (Albright Knot)</h2><p>连接不同材质的线。</p><h2>6. 完美环 (Perfection Loop)</h2><p>在前导线末端做一个环。</p>",
                type: 'article',
                coverIdx: 130,
                categoryIdx: 15,
                difficulty: 'medium',
                target_fish: '',
                style: ''
            },
            {
                title: '夏天飞钓翘嘴的技巧分享',
                bodyHtml:
                    '<h2>时机</h2><p>夏天的清晨和黄昏是翘嘴最活跃的时候。中午太热，鱼都躲到深水区了。</p><h2>毛钩选择</h2><p>翘嘴是掠食性鱼类，用大型饰带（streamer）效果最好。推荐白色、银色或带有亮片的款式。</p><h2>手法</h2><p>用strip retrieve（拉线回收）手法模拟小鱼逃跑的动作。快慢结合，中间停顿一下，经常在停顿的时候翘嘴就会攻击。</p><h2>钓点</h2><p>水库入水口附近、水草边缘、结构物附近都是好钓点。</p>',
                type: 'article',
                coverIdx: 140,
                categoryIdx: 0,
                difficulty: 'easy',
                target_fish: '翘嘴',
                style: '饰带钓法'
            },
            {
                title: '我的飞钓装备升级之路',
                bodyHtml:
                    '<p>入坑三年，装备换了好几轮。记录一下这段历程。</p><h2>入门阶段（300元搞定）</h2><p>某宝买的入门套装：国产5号竿+轮+线，质量竟然还不错。</p><h2>进阶阶段</h2><p>换了一根进口竿，发现竿的重量和弹性确实不一样。轮也升级了，刹车更细腻。</p><h2>现在</h2><p>已经有3根不同号数的竿、4个轮子、无数毛钩。说到底，飞钓就是个坑，越陷越深……但值！</p>',
                type: 'article',
                coverIdx: 150,
                categoryIdx: 9,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '转山转水：大理苍山溪流探路',
                bodyHtml:
                    '<p>大理不仅有洱海，苍山上的溪流也是飞钓的好去处。</p><p>沿着山路向上，遇到了好几条清澈的山涧溪流。虽然鱼不大（主要是溪鳟），但在雪山融水汇成的溪流中飞钓，体验感拉满。</p><p>用的3号竿和最轻的干蝇，轻轻落到水面上，马上就有小鱼来咬。这种感受，是用语言很难描述的。</p>',
                type: 'article',
                coverIdx: 0,
                categoryIdx: 4,
                difficulty: 'medium',
                target_fish: '溪鳟',
                style: '干蝇钓法'
            },
            {
                title: '飞钓入门的10个常见错误',
                bodyHtml:
                    '<p>自己踩过的坑，分享出来帮大家少走弯路。</p><ol><li>抛投用力过猛——飞钓靠的是竿的弹性，不是蛮力</li><li>忽略了前导线的重要性——前导线是连接你和鱼的关键</li><li>穿着不合适的涉水装备——安全第一</li><li>背风抛投——风会把毛钩吹到你脸上</li><li>不观察水情就下水——看看水里有没有鱼在吃水面昆虫</li><li>只用一种毛钩——多尝试不同的图案和大小</li><li>收线太快——慢一点，让鱼有机会</li><li>不学习基本的昆虫学——了解你要模仿的昆虫</li><li>忘了带备用前导线——溪流里断线是常事</li><li>眼睛不看线——飞钓线的漂移很重要</li></ol>',
                type: 'article',
                coverIdx: 1,
                categoryIdx: 16,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '冬季飞钓：冷水鱼的独特魅力',
                bodyHtml:
                    '<p>很多人以为冬天没法飞钓，其实冬季飞钓也别有一番风味。</p><h2>鱼种</h2><p>冬季主要对象是褐鳟和虹鳟，它们在冷水中依然活跃。</p><h2>策略</h2><p>冬季鱼的新陈代谢慢，它们不会浪费能量去追快速移动的毛钩。所以要用小型若虫，慢慢地漂到鱼面前。</p><h2>保暖</h2><p>手指保暖最重要。建议带防水手套，在水里操作久了手会冻僵的。</p>',
                type: 'article',
                coverIdx: 2,
                categoryIdx: 3,
                difficulty: 'hard',
                target_fish: '褐鳟',
                style: '若虫钓法'
            },
            {
                title: '飞钓摄影技巧：怎么拍出好看的水边照片',
                bodyHtml:
                    '<p>飞钓不仅是一项运动，也是很好的摄影主题。</p><h2>设备</h2><p>一部防水手机就够了。如果要专业一些，可以带防水相机。</p><h2>构图</h2><ul><li>抛投瞬间：抓拍竿子弯曲的弧度</li><li>鱼获照：把鱼放在水边，低角度拍摄</li><li>风景照：把飞钓者融入大景中</li><li>特写：毛钩、鱼鳞、溪流细节</li></ul><h2>光线</h2><p>清晨和傍晚的侧光最好看。中午顶光拍什么都丑。</p>',
                type: 'article',
                coverIdx: 3,
                categoryIdx: 16,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            },
            {
                title: '涉水技术：在溪流中安全行走的诀窍',
                bodyHtml:
                    '<p>涉水是飞钓的基本功，但很多新手容易忽视。</p><h2>基本要领</h2><ul><li>身体侧向水流方向，减少受力面积</li><li>小步慢走，每一步都要踩稳</li><li>用脚底先试探，不要直接踩上去</li><li>带一根涉水杖，多一个支撑点</li><li>不要直视脚下水流，容易晕</li></ul><h2>装备</h2><p>好的涉水裤和防滑鞋是必须的。不要穿普通雨鞋下水，太危险了。</p>',
                type: 'article',
                coverIdx: 4,
                categoryIdx: 17,
                difficulty: 'medium',
                target_fish: '',
                style: ''
            },
            {
                title: '太湖周边飞钓钓点大盘点',
                bodyHtml:
                    '<p>整理了太湖周边几个不错的飞钓钓点。</p><h2>1. 西山岛</h2><p>翘嘴和鲈鱼都有，适合用5-6号竿。最好是清晨去，风小。</p><h2>2. 东山半岛</h2><p>岸边水草丰茂，春季翘嘴活跃。</p><h2>3. 宜兴方向</h2><p>有几个水库可以玩，以鲈鱼为主。</p><h2>4. 湖州段</h2><p>水比较深，需要远投能力。</p><p>以上所有钓点都建议先去打探一下，确认是否允许钓鱼以及有无安全风险。</p>',
                type: 'article',
                coverIdx: 5,
                categoryIdx: 16,
                difficulty: 'easy',
                target_fish: '翘嘴',
                style: ''
            },
            // Pending/rejected/draft articles (status test data)
            {
                title: '待审核：测试草稿文章',
                bodyHtml: '<p>这是一篇待审核的草稿文章。</p>',
                type: 'article',
                coverIdx: 6,
                categoryIdx: 2,
                difficulty: 'easy',
                target_fish: '',
                style: '',
                _status: 'draft'
            },
            {
                title: '待审核：新绑制教程提交',
                bodyHtml: '<p>新编的饰带绑制教程，等待审核。</p>',
                type: 'article',
                coverIdx: 7,
                categoryIdx: 7,
                difficulty: 'medium',
                target_fish: '翘嘴',
                style: '',
                _status: 'pending',
                is_tying_tutorial: 1,
                material_list: '["6号钩","荧光材料","铅丝"]'
            },
            {
                title: '（已拒绝）不规范的教程提交',
                bodyHtml: '<p>内容不合规，已被拒绝。</p>',
                type: 'article',
                coverIdx: 8,
                categoryIdx: 6,
                difficulty: 'easy',
                target_fish: '',
                style: '',
                _status: 'rejected'
            },
            {
                title: '上海周边小众飞钓地点分享',
                bodyHtml: '<p>分享几个上海周边的小众飞钓地点。</p><p>崇明岛、淀山湖、滴水湖周边都有可以飞钓的地方。虽然不如川西的溪流那么美，但胜在近。</p>',
                type: 'article',
                coverIdx: 9,
                categoryIdx: 16,
                difficulty: 'easy',
                target_fish: '鲈鱼',
                style: ''
            },
            {
                title: '毛钩收纳盒DIY',
                bodyHtml: '<p>自己做了一个毛钩收纳盒，成本不到20块钱。</p><p>材料：旧铁盒、磁铁片、泡沫板。制作过程很简单，重点是磁铁片的排布要合理。</p>',
                type: 'article',
                coverIdx: 10,
                categoryIdx: 9,
                difficulty: 'easy',
                target_fish: '',
                style: ''
            }
        ];
        const insContent =
            db.prepare(`INSERT INTO contents (user_id, title, body, type, cover_image, video_url, status, view_count, like_count, bookmark_count, comment_count, category_id, difficulty, target_fish, style, is_tying_tutorial, material_list, hook_size, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        const insAllContent = db.transaction(() => {
            for (let i = 0; i < articleTemplates.length; i++) {
                const a = articleTemplates[i];
                const userId = pick(creatorIds);
                const status = a._status || 'published';
                const viewCount = rand(50, 5000);
                const likeCount = rand(1, Math.floor(viewCount * 0.3));
                const bookmarkCount = rand(0, Math.floor(viewCount * 0.1));
                const commentCount = rand(0, Math.floor(viewCount * 0.05));
                const coverImage = IMAGE_POOL.length > 0 ? pickImage(a.coverIdx ?? i) : null;
                const catId = catIds.length > 0 ? catIds[a.categoryIdx % catIds.length] : null;
                const ts = daysAgo(rand(1, 150));
                const bodyJson = JSON.stringify({
                    html: a.bodyHtml
                });
                insContent.run(
                    userId,
                    a.title,
                    bodyJson,
                    a.type,
                    coverImage,
                    a.videoUrl || null,
                    status,
                    viewCount,
                    likeCount,
                    bookmarkCount,
                    commentCount,
                    catId,
                    a.difficulty || '',
                    a.target_fish || '',
                    a.style || '',
                    a.is_tying_tutorial || 0,
                    a.material_list || '',
                    a.hook_size || '',
                    ts,
                    ts
                );
            }
        });
        insAllContent();
        console.log(`Seeded ${articleTemplates.length} user-generated contents`);
    } else {
        console.log('User-generated contents already exist, skipping');
    }

    // Refresh content list
    const allContents = db.prepare('SELECT id, user_id, status, like_count, bookmark_count, comment_count, type FROM contents').all();
    const publishedContents = allContents.filter((c) => c.status === 'published');
    const tyingTutorials = db
        .prepare("SELECT id FROM contents WHERE is_tying_tutorial = 1 AND status = 'published'")
        .all()
        .map((r) => r.id);

    // --- 3. Likes ---
    const likeCount = db.prepare('SELECT COUNT(*) as c FROM likes').get().c;
    if (likeCount === 0) {
        const insLike = db.prepare('INSERT OR IGNORE INTO likes (user_id, content_id, created_at) VALUES (?, ?, ?)');
        const insAllLike = db.transaction(() => {
            for (const uc of publishedContents) {
                const likers = new Set();
                const n = rand(3, Math.max(4, creatorIds.length - 1));
                for (let j = 0; j < n; j++) {
                    let uid;
                    do {
                        uid = pick(creatorIds);
                    } while (uid === uc.user_id || likers.has(uid));
                    likers.add(uid);
                    insLike.run(uid, uc.id, daysAgo(rand(1, 60)));
                }
            }
        });
        insAllLike();
        console.log('Seeded likes for all published contents');
    }

    // --- 4. Bookmarks ---
    const bmCount = db.prepare('SELECT COUNT(*) as c FROM bookmarks').get().c;
    if (bmCount === 0) {
        const insBm = db.prepare('INSERT OR IGNORE INTO bookmarks (user_id, content_id, created_at) VALUES (?, ?, ?)');
        const insAllBm = db.transaction(() => {
            for (const uid of creatorIds) {
                const toSave = publishedContents.filter((c) => c.user_id !== uid && Math.random() < 0.2).slice(0, 15);
                for (const c of toSave) {
                    insBm.run(uid, c.id, daysAgo(rand(1, 30)));
                }
            }
        });
        insAllBm();
        console.log('Seeded bookmarks');
    }

    // --- 5. Comments ---
    const comCount = db.prepare('SELECT COUNT(*) as c FROM comments').get().c;
    if (comCount === 0) {
        const commentTexts = [
            '写得真好，学习了！',
            '这个钓点我也去过，确实不错',
            '感谢分享，收藏了',
            '请问用的什么竿子？',
            '太厉害了，羡慕',
            '新手表示很受用',
            '大佬牛逼！',
            '能加个微信交流吗？',
            '这个绑制教程很详细，回头试一下',
            '视频拍得真好',
            '👍 感谢分享',
            '这个地方我也想去很久了',
            '补充一下，这个季节用16号更好',
            '有没有推荐的其他钓点？',
            '支持原创！',
            '请问适合新手吗',
            '去年在那里钓过，现在鱼情怎么样',
            '拍得真漂亮！',
            '请问价格大概多少？',
            '毛钩在哪里买？',
            '我也是刚入门，一起交流',
            '文章写得很详细，必须点赞',
            '和我的经验完全一致',
            '好的，受教了！',
            '能不能出一期视频教程？',
            '请问用什么线组比较好？',
            '谢谢分享，学到了',
            '新手路过，学习了',
            '这个季节用什么毛钩比较好？',
            '风景太美了'
        ];
        const insComment = db.prepare('INSERT INTO comments (user_id, content_id, parent_id, body, created_at) VALUES (?, ?, ?, ?, ?)');
        const insAllComment = db.transaction(() => {
            const topLevelIds = []; // track top-level comment IDs per content for replies
            for (const uc of publishedContents) {
                const n = rand(2, 8);
                for (let j = 0; j < n; j++) {
                    const uid = pick(creatorIds);
                    const body = pick(commentTexts);
                    const ts = daysAgo(rand(1, 60));
                    const info = insComment.run(uid, uc.id, null, body, ts);
                    if (j < 3) {
                        topLevelIds.push({
                            cid: uc.id,
                            id: Number(info.lastInsertRowid)
                        });
                    }
                }
            }
            // Add some replies
            for (const tl of topLevelIds.slice(0, 30)) {
                if (Math.random() < 0.5) {
                    const uid = pick(creatorIds);
                    insComment.run(uid, tl.cid, tl.id, pick(['谢谢！', '感谢回复', '说得对！', '明白了，谢谢']), daysAgo(rand(1, 30)));
                }
            }
        });
        insAllComment();
        console.log('Seeded comments');
    }

    // --- 6. Content Tags ---
    const ctCount = db.prepare('SELECT COUNT(*) as c FROM content_tags').get().c;
    if (ctCount === 0) {
        const tagIds = db
            .prepare('SELECT id FROM tags')
            .all()
            .map((r) => r.id);
        const insCT = db.prepare('INSERT OR IGNORE INTO content_tags (content_id, tag_id) VALUES (?, ?)');
        const insAllCT = db.transaction(() => {
            for (const uc of allContents) {
                const n = rand(1, 3);
                const used = new Set();
                for (let j = 0; j < n; j++) {
                    const tid = pick(tagIds);
                    if (!used.has(tid)) {
                        used.add(tid);
                        insCT.run(uc.id, tid);
                    }
                }
            }
        });
        insAllCT();
        console.log('Seeded content_tags');
    }

    // --- 7. Notifications ---
    const notifCount = db.prepare('SELECT COUNT(*) as c FROM notifications').get().c;
    if (notifCount === 0) {
        const insNotif = db.prepare('INSERT INTO notifications (user_id, type, content_id, from_user_id, is_read, created_at) VALUES (?, ?, ?, ?, ?, ?)');
        const insAllNotif = db.transaction(() => {
            for (const uid of creatorIds) {
                const n = rand(3, 15);
                for (let j = 0; j < n; j++) {
                    const c = pick(publishedContents);
                    const type = pick(['like', 'comment']);
                    const fromId = pick(creatorIds.filter((id) => id !== uid));
                    const isRead = Math.random() < 0.6 ? 1 : 0;
                    insNotif.run(uid, type, c.id, fromId, isRead, daysAgo(rand(1, 30)));
                }
            }
        });
        insAllNotif();
        console.log('Seeded notifications');
    }

    // --- 8. Follows ---
    const fwCount = db.prepare('SELECT COUNT(*) as c FROM follows').get().c;
    if (fwCount === 0) {
        const insFw = db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)');
        const insAllFw = db.transaction(() => {
            for (const uid of creatorIds) {
                const targets = creatorIds.filter((id) => id !== uid && Math.random() < 0.3);
                for (const tid of targets) {
                    insFw.run(uid, tid, daysAgo(rand(1, 90)));
                }
            }
        });
        insAllFw();
        console.log('Seeded follows');
    }

    // --- 9. Course enrollments ---
    const ceCount = db.prepare('SELECT COUNT(*) as c FROM course_enrollments').get().c;
    if (ceCount === 0) {
        const courseIds = db
            .prepare('SELECT id FROM courses')
            .all()
            .map((r) => r.id);
        const insCE = db.prepare('INSERT OR IGNORE INTO course_enrollments (user_id, course_id, created_at) VALUES (?, ?, ?)');
        const insAllCE = db.transaction(() => {
            for (const uid of creatorIds) {
                for (const cid of courseIds) {
                    if (Math.random() < 0.4) {
                        insCE.run(uid, cid, daysAgo(rand(1, 90)));
                    }
                }
            }
        });
        insAllCE();

        // Update enroll_count on courses
        for (const cid of courseIds) {
            const cnt = db.prepare('SELECT COUNT(*) as c FROM course_enrollments WHERE course_id = ?').get(cid).c;
            db.prepare('UPDATE courses SET enroll_count = ? WHERE id = ?').run(cnt, cid);
        }
        console.log('Seeded course enrollments');
    }

    // --- 10. Addresses ---
    const addrCount = db.prepare('SELECT COUNT(*) as c FROM addresses').get().c;
    if (addrCount === 0) {
        const addresses = [
            ['张明', '13800138001', '四川省', '成都市', '武侯区', '天府大道中段688号'],
            ['李飞', '13900139002', '北京市', '北京市', '朝阳区', '望京科技园A座'],
            ['陈建国', '13700137003', '浙江省', '杭州市', '西湖区', '文二西路128号'],
            ['王大伟', '13600136004', '四川省', '雅安市', '雨城区', '北环东路56号'],
            ['Alex', '13500135005', '云南省', '大理白族自治州', '大理市', '古城人民路38号'],
            ['周小慧', '13400134006', '江苏省', '苏州市', '工业园区', '金鸡湖大道299号'],
            ['黄海', '13300133007', '广东省', '深圳市', '南山区', '科技园路1号'],
            ['刘强', '13200132008', '上海市', '上海市', '浦东新区', '张江高科技园区'],
            ['李小军', '13100131009', '四川省', '成都市', '锦江区', '红星路三段99号'],
            ['林老板', '13000130010', '广东省', '广州市', '天河区', '体育西路128号']
        ];
        const insAddr = db.prepare('INSERT INTO addresses (user_id, name, phone, province, city, district, detail, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        const insAllAddr = db.transaction(() => {
            for (let i = 0; i < Math.min(addresses.length, creatorIds.length + shopAdminIds.length); i++) {
                const allNonAdmin = [...creatorIds, ...shopAdminIds];
                insAddr.run(allNonAdmin[i], addresses[i][0], addresses[i][1], addresses[i][2], addresses[i][3], addresses[i][4], addresses[i][5], i === 0 ? 1 : 0);
            }
        });
        insAllAddr();
        console.log(`Seeded ${addresses.length} addresses`);
    }

    // --- 11. Orders + Order Items ---
    const orderCount = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
    if (orderCount === 0) {
        const productList = db.prepare('SELECT id, price FROM products').all();
        const insOrder = db.prepare('INSERT INTO orders (user_id, title, amount, status, payment_method, address, remark, created_at, paid_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
        const insOI = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
        const statuses = ['pending', 'paid', 'shipped', 'completed'];
        const allNonAdmin = [...creatorIds, ...shopAdminIds];
        let orderInserted = 0;
        const insAllOrder = db.transaction(() => {
            for (const uid of allNonAdmin.slice(0, 10)) {
                const n = rand(1, 3);
                for (let j = 0; j < n; j++) {
                    const p = pick(productList);
                    const qty = rand(1, 3);
                    const amt = p.price * qty;
                    const status = pick(statuses);
                    const ts = daysAgo(rand(1, 90));
                    const paidAt = status === 'paid' || status === 'shipped' || status === 'completed' ? daysAgo(rand(1, 89)) : null;
                    const addr = jsonObj({
                        name: '收货人',
                        phone: '13800000000',
                        province: '四川省',
                        city: '成都市',
                        district: '武侯区',
                        detail: '测试地址'
                    });
                    const info = insOrder.run(uid, p.title || '订单商品', amt, status, 'wechat', addr, '', ts, paidAt);
                    insOI.run(Number(info.lastInsertRowid), p.id, qty, p.price);
                    orderInserted++;
                }
            }
        });
        insAllOrder();
        console.log(`Seeded ${orderInserted} orders`);
    }

    // --- 12. Cart Items ---
    const cartCount = db.prepare('SELECT COUNT(*) as c FROM cart_items').get().c;
    if (cartCount === 0) {
        const productIds = db
            .prepare('SELECT id FROM products')
            .all()
            .map((r) => r.id);
        const insCart = db.prepare('INSERT OR IGNORE INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)');
        const insAllCart = db.transaction(() => {
            for (const uid of creatorIds.slice(0, 6)) {
                for (const pid of productIds.slice(0, rand(1, 3))) {
                    insCart.run(uid, pid, rand(1, 2));
                }
            }
        });
        insAllCart();
        console.log('Seeded cart items');
    }

    // --- 13. Product Reviews ---
    const prCount = db.prepare('SELECT COUNT(*) as c FROM product_reviews').get().c;
    if (prCount === 0) {
        const productIds = db
            .prepare('SELECT id FROM products')
            .all()
            .map((r) => r.id);
        const reviewBodies = [
            '质量很好，做工精细，推荐购买',
            '还可以，对得起这个价格',
            '非常好用，已经是第二次买了',
            '入门用完全够了',
            '手感不错，比之前用的好',
            '物流很快，包装也好',
            '性价比高，适合新手',
            '品质一流，一分钱一分货',
            '用了一段时间了，很满意',
            '朋友推荐的，确实不错',
            '很不错，下次还会来',
            '物流慢了点，但东西好'
        ];
        const insPR = db.prepare('INSERT INTO product_reviews (user_id, product_id, rating, body, images, created_at) VALUES (?, ?, ?, ?, ?, ?)');
        const insAllPR = db.transaction(() => {
            for (const pid of productIds) {
                const reviewers = new Set();
                const n = rand(4, 8);
                for (let j = 0; j < n; j++) {
                    let uid;
                    do {
                        uid = pick(creatorIds);
                    } while (reviewers.has(uid));
                    reviewers.add(uid);
                    const rating = rand(3, 5);
                    insPR.run(uid, pid, rating, pick(reviewBodies), '[]', daysAgo(rand(1, 60)));
                }
            }
        });
        insAllPR();
        console.log('Seeded product reviews');
    }

    // --- 14. Group Members ---
    const gmCount = db.prepare('SELECT COUNT(*) as c FROM group_members').get().c;
    if (gmCount === 0) {
        const groupIds = db
            .prepare('SELECT id FROM groups_table')
            .all()
            .map((r) => r.id);
        const insGM = db.prepare('INSERT OR IGNORE INTO group_members (group_id, user_id, created_at) VALUES (?, ?, ?)');
        const insAllGM = db.transaction(() => {
            for (const gid of groupIds) {
                const members = new Set();
                const n = rand(10, Math.max(11, creatorIds.length));
                for (let j = 0; j < n; j++) {
                    let uid;
                    do {
                        uid = pick(creatorIds);
                    } while (members.has(uid));
                    members.add(uid);
                    insGM.run(gid, uid, daysAgo(rand(1, 120)));
                }
            }
        });
        insAllGM();
        // Update member_count
        for (const gid of groupIds) {
            const cnt = db.prepare('SELECT COUNT(*) as c FROM group_members WHERE group_id = ?').get(gid).c;
            db.prepare('UPDATE groups_table SET member_count = ? WHERE id = ?').run(cnt, gid);
        }
        console.log('Seeded group members');
    }

    // --- 15. Event Participants ---
    const epCount = db.prepare('SELECT COUNT(*) as c FROM event_participants').get().c;
    if (epCount === 0) {
        const eventIds = db
            .prepare('SELECT id FROM events')
            .all()
            .map((r) => r.id);
        const insEP = db.prepare('INSERT OR IGNORE INTO event_participants (user_id, event_id, created_at) VALUES (?, ?, ?)');
        const insAllEP = db.transaction(() => {
            for (const eid of eventIds) {
                const n = rand(8, Math.max(9, creatorIds.length));
                const participants = new Set();
                for (let j = 0; j < n; j++) {
                    let uid;
                    do {
                        uid = pick(creatorIds);
                    } while (participants.has(uid));
                    participants.add(uid);
                    insEP.run(uid, eid, daysAgo(rand(1, 30)));
                }
            }
        });
        insAllEP();
        // Update participant_count
        for (const eid of eventIds) {
            const cnt = db.prepare('SELECT COUNT(*) as c FROM event_participants WHERE event_id = ?').get(eid).c;
            db.prepare('UPDATE events SET participant_count = ? WHERE id = ?').run(cnt, eid);
        }
        console.log('Seeded event participants');
    }

    // --- 16. Catch Records ---
    const crCount = db.prepare('SELECT COUNT(*) as c FROM catch_records').get().c;
    if (crCount <= 2) {
        const fishCatIds = db.prepare("SELECT id, name FROM categories WHERE type = 'fish' AND parent_id IS NOT NULL").all();
        const insCR = db.prepare(`INSERT INTO catch_records (user_id, fish_id, fly_id, location, weight, length, weather, notes, images, catch_date, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
        const recordTemplates = [
            {
                location: '青城山溪流',
                weather: '晴',
                notes: '上午11点左右在溪流中段钓到'
            },
            {
                location: '都江堰外河',
                weather: '多云',
                notes: '用铜头若虫钓到的，鱼很健康'
            },
            {
                location: '大理洱海北岸',
                weather: '晴转多云',
                notes: '傍晚窗口期，用白色饰带'
            },
            {
                location: '四姑娘山溪流',
                weather: '阴',
                notes: '水温很低，鱼活性一般'
            },
            {
                location: '雅安青衣江',
                weather: '小雨',
                notes: '雨天反而鱼口不错'
            },
            {
                location: '杭州西湖周边溪流',
                weather: '晴',
                notes: '水质好，看到不少鱼在吃水面昆虫'
            },
            {
                location: '昆明滇池附近',
                weather: '晴',
                notes: '上午时段，鱼比较活跃'
            },
            {
                location: '哈尔滨松花江支流',
                weather: '多云',
                notes: '秋天，水有点凉'
            },
            {
                location: '重庆市郊山区溪流',
                weather: '阴',
                notes: '水位偏浅，钓到几条小溪鳟'
            },
            {
                location: '广州从化流溪河',
                weather: '晴',
                notes: '环境好，适合飞钓'
            },
            {
                location: '厦门同安山区',
                weather: '晴',
                notes: '第一次尝试海水飞钓'
            },
            {
                location: '武汉东湖',
                weather: '多云',
                notes: '春季，鱼刚开始活跃'
            }
        ];
        const insAllCR = db.transaction(() => {
            for (let i = 0; i < recordTemplates.length; i++) {
                const uid = creatorIds[i % creatorIds.length];
                const fish = pick(fishCatIds);
                const flyContent = pick(publishedContents);
                const r = recordTemplates[i];
                const weight = (Math.random() * 3 + 0.1).toFixed(2);
                const length = rand(15, 55);
                insCR.run(uid, fish.id, flyContent.id, r.location, weight, String(length), r.weather, r.notes, '[]', daysAgo(rand(1, 120)), daysAgo(rand(1, 120)));
            }
        });
        insAllCR();
        console.log(`Seeded ${recordTemplates.length} catch records`);
    }

    // --- 17. Points Log ---
    const plCount = db.prepare('SELECT COUNT(*) as c FROM points_log').get().c;
    if (plCount === 0) {
        const reasons = ['发布内容', '每日签到', '内容被点赞', '评论文章', '分享内容', '完成课程', '参与活动'];
        const insPL = db.prepare('INSERT INTO points_log (user_id, points, reason, ref_id, created_at) VALUES (?, ?, ?, ?, ?)');
        const insAllPL = db.transaction(() => {
            for (const uid of creatorIds) {
                const n = rand(5, 25);
                for (let j = 0; j < n; j++) {
                    const pts = rand(1, 50);
                    insPL.run(uid, pts, pick(reasons), null, daysAgo(rand(1, 90)));
                }
            }
        });
        insAllPL();
        console.log('Seeded points log');
    }

    // --- 18. User Fish ---
    const ufCount = db.prepare('SELECT COUNT(*) as c FROM user_fish').get().c;
    if (ufCount === 0) {
        const fishCatIds = db
            .prepare("SELECT id FROM categories WHERE type = 'fish' AND parent_id IS NOT NULL")
            .all()
            .map((r) => r.id);
        const insUF = db.prepare('INSERT OR IGNORE INTO user_fish (user_id, fish_id, type, created_at) VALUES (?, ?, ?, ?)');
        const insAllUF = db.transaction(() => {
            for (const uid of creatorIds) {
                const n = rand(1, 4);
                const used = new Set();
                for (let j = 0; j < n; j++) {
                    let fid;
                    do {
                        fid = pick(fishCatIds);
                    } while (used.has(fid));
                    used.add(fid);
                    insUF.run(uid, fid, pick(['target', 'caught', 'expert']), daysAgo(rand(1, 90)));
                }
            }
        });
        insAllUF();
        console.log('Seeded user_fish');
    }

    // --- 19. Fish Flies (link tying tutorials to fish categories) ---
    const ffCount = db.prepare('SELECT COUNT(*) as c FROM fish_flies').get().c;
    if (ffCount <= 22) {
        const fishCatIds = db
            .prepare("SELECT id FROM categories WHERE type = 'fish' AND parent_id IS NOT NULL")
            .all()
            .map((r) => r.id);
        const insFF = db.prepare('INSERT OR IGNORE INTO fish_flies (fish_id, content_id, sort_order) VALUES (?, ?, ?)');
        const insAllFF = db.transaction(() => {
            for (const tid of tyingTutorials) {
                if (fishCatIds.length > 0) {
                    insFF.run(pick(fishCatIds), tid, 0);
                }
            }
            // Also link some regular contents to fish
            for (let i = 0; i < 10; i++) {
                if (fishCatIds.length > 0 && publishedContents.length > 0) {
                    insFF.run(pick(fishCatIds), pick(publishedContents).id, rand(0, 5));
                }
            }
        });
        insAllFF();
        console.log('Seeded fish_flies links');
    }

    // --- 20. Fly Videos ---
    const fvCount = db.prepare('SELECT COUNT(*) as c FROM fly_videos').get().c;
    if (fvCount === 0) {
        const videoContents = allContents.filter((c) => c.type === 'video');
        const insFV = db.prepare('INSERT INTO fly_videos (fly_id, video_id, uploaded_by, type, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)');
        const insAllFV = db.transaction(() => {
            for (const vc of videoContents) {
                const flyId = pick(publishedContents).id;
                insFV.run(flyId, vc.id, vc.user_id, 'member', 0, daysAgo(rand(1, 30)));
            }
        });
        insAllFV();
        console.log('Seeded fly_videos');
    }

    // --- 21. User Views ---
    const uvCount = db.prepare('SELECT COUNT(*) as c FROM user_views').get().c;
    if (uvCount === 0) {
        const insUV = db.prepare('INSERT OR IGNORE INTO user_views (user_id, content_id, created_at) VALUES (?, ?, ?)');
        const insAllUV = db.transaction(() => {
            for (const uid of creatorIds) {
                const n = rand(10, 30);
                const viewed = new Set();
                for (let j = 0; j < n; j++) {
                    let c;
                    do {
                        c = pick(publishedContents);
                    } while (viewed.has(c.id));
                    viewed.add(c.id);
                    insUV.run(uid, c.id, daysAgo(rand(1, 30)));
                }
            }
        });
        insAllUV();
        console.log('Seeded user views');
    }

    // --- 22. Review Logs ---
    const rlCount = db.prepare('SELECT COUNT(*) as c FROM review_logs').get().c;
    if (rlCount === 0) {
        const pendingAndRejected = allContents.filter((c) => c.status === 'pending' || c.status === 'rejected');
        const insRL = db.prepare('INSERT INTO review_logs (content_id, reviewer_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?)');
        const insAllRL = db.transaction(() => {
            for (const c of pendingAndRejected) {
                const action = c.status === 'rejected' ? 'reject' : Math.random() < 0.5 ? 'approve' : 'reject';
                let reason = null;
                if (action === 'reject') {
                    reason = pick(['内容不够详细', '图片不符合要求', '分类不正确', '请补充材料清单']);
                }
                insRL.run(c.id, adminId, action, reason, daysAgo(rand(1, 30)));
            }
        });
        insAllRL();
        console.log('Seeded review logs');
    }
    console.log('=== Fake data seeding complete ===');
}
module.exports = {
    seedFakeData
};
