const db = require('./connection');
function initSchema() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wechat_unionid TEXT UNIQUE,
      phone TEXT UNIQUE,
      password TEXT,
      nickname TEXT,
      avatar TEXT,
      role TEXT NOT NULL DEFAULT 'creator' CHECK(role IN ('creator','shop_admin','admin')),
      bio TEXT DEFAULT '',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '{}',
      type TEXT NOT NULL DEFAULT 'article' CHECK(type IN ('article','video')),
      cover_image TEXT,
      video_url TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending','published','rejected')),
      reviewed_by INTEGER REFERENCES users(id),
      reviewed_at TEXT,
      reject_reason TEXT,
      view_count INTEGER NOT NULL DEFAULT 0,
      like_count INTEGER NOT NULL DEFAULT 0,
      bookmark_count INTEGER NOT NULL DEFAULT 0,
      comment_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_contents_status ON contents(status);
    CREATE INDEX IF NOT EXISTS idx_contents_user ON contents(user_id);
    CREATE INDEX IF NOT EXISTS idx_contents_created ON contents(created_at);

    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      parent_id INTEGER REFERENCES comments(id),
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_comments_content ON comments(content_id);

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS content_tags (
      content_id INTEGER NOT NULL REFERENCES contents(id),
      tag_id INTEGER NOT NULL REFERENCES tags(id),
      PRIMARY KEY (content_id, tag_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      type TEXT NOT NULL,
      content_id INTEGER REFERENCES contents(id),
      from_user_id INTEGER REFERENCES users(id),
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

    CREATE TABLE IF NOT EXISTS review_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content_id INTEGER NOT NULL REFERENCES contents(id),
      reviewer_id INTEGER NOT NULL REFERENCES users(id),
      action TEXT NOT NULL,
      reason TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_views (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      cover_image TEXT,
      preview_url TEXT,
      price REAL DEFAULT 0,
      is_free INTEGER NOT NULL DEFAULT 0,
      author_nickname TEXT DEFAULT '',
      chapters TEXT DEFAULT '[]',
      enroll_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      course_id INTEGER NOT NULL REFERENCES courses(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      image TEXT,
      price REAL NOT NULL DEFAULT 0,
      original_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      title TEXT NOT NULL DEFAULT '',
      amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','paid','shipped','completed','cancelled')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL DEFAULT 1,
      price REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS groups_table (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      cover_image TEXT,
      member_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS group_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL REFERENCES groups_table(id),
      user_id INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(group_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS guides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nickname TEXT NOT NULL,
      avatar TEXT,
      verified INTEGER NOT NULL DEFAULT 0,
      rating TEXT DEFAULT '5.0',
      tour_count INTEGER NOT NULL DEFAULT 0,
      region TEXT DEFAULT '',
      price REAL DEFAULT 0,
      bio TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      date TEXT DEFAULT '',
      location TEXT DEFAULT '',
      fee REAL DEFAULT 0,
      participant_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS event_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      event_id INTEGER NOT NULL REFERENCES events(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, event_id)
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      province TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      detail TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      body TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS follows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id INTEGER NOT NULL REFERENCES users(id),
      following_id INTEGER NOT NULL REFERENCES users(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(follower_id, following_id)
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER REFERENCES categories(id),
      name TEXT NOT NULL,
      icon TEXT,
      cover_image TEXT,
      description TEXT DEFAULT '',
      type TEXT NOT NULL DEFAULT 'wiki' CHECK(type IN ('fish','cast','wiki')),
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fish_flies (
      fish_id INTEGER NOT NULL REFERENCES categories(id),
      content_id INTEGER NOT NULL REFERENCES contents(id),
      sort_order INTEGER DEFAULT 0,
      PRIMARY KEY (fish_id, content_id)
    );

    CREATE TABLE IF NOT EXISTS fly_videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fly_id INTEGER NOT NULL REFERENCES contents(id),
      video_id INTEGER NOT NULL REFERENCES contents(id),
      uploaded_by INTEGER NOT NULL REFERENCES users(id),
      type TEXT NOT NULL DEFAULT 'member' CHECK(type IN ('official','member')),
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_fly_videos_fly ON fly_videos(fly_id);

    CREATE TABLE IF NOT EXISTS catch_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      fish_id INTEGER NOT NULL REFERENCES categories(id),
      fly_id INTEGER REFERENCES contents(id),
      location TEXT DEFAULT '',
      weight TEXT DEFAULT '',
      length TEXT DEFAULT '',
      weather TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      images TEXT DEFAULT '[]',
      catch_date TEXT DEFAULT (date('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_catch_user ON catch_records(user_id);
    CREATE INDEX IF NOT EXISTS idx_catch_fish ON catch_records(fish_id);

    CREATE TABLE IF NOT EXISTS points_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      points INTEGER NOT NULL,
      reason TEXT NOT NULL,
      ref_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_points_log_user ON points_log(user_id);

    CREATE TABLE IF NOT EXISTS user_fish (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      fish_id INTEGER NOT NULL REFERENCES categories(id),
      type TEXT NOT NULL DEFAULT 'target' CHECK(type IN ('target','caught','expert')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, fish_id, type)
    );
  `);

    // Seed tags
    const count = db.prepare('SELECT COUNT(*) as c FROM tags').get();
    if (count.c === 0) {
        const insert = db.prepare('INSERT INTO tags (name) VALUES (?)');
        ['钓技', '装备', '钓点', '物种', '绑制', '入门', '实战', '测评'].forEach((t) => insert.run(t));
    }

    // Seed admin user
    const adminCount = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'admin'").get();
    if (adminCount.c === 0) {
        db.prepare("INSERT INTO users (nickname, role, password) VALUES ('admin', 'admin', NULL)").run();
    }

    // Seed wiki content
    const { seedWikis } = require('./seed');
    seedWikis();

    // Seed courses
    const courseCount = db.prepare('SELECT COUNT(*) as c FROM courses').get();
    if (courseCount.c === 0) {
        const seedCourses = [
            [
                '入门飞钓基础',
                '从零开始学习飞钓，包含装备选择、抛投基础、线组搭配',
                null,
                0,
                1,
                '张教练',
                '[{"title":"第一课：认识飞钓","duration":"15:00"},{"title":"第二课：抛投基础","duration":"20:00"},{"title":"第三课：线组搭配","duration":"18:00"}]'
            ],
            ['进阶抛投技巧', '掌握单双拉、滚抛等进阶抛投技术', null, 99, 0, '李教练', '[{"title":"单拉抛投","duration":"25:00"},{"title":"双拉抛投","duration":"30:00"}]'],
            ['溪流实战钓法', '各种溪流环境的实战技巧与经验分享', null, 149, 0, '王教练', '[{"title":"山涧溪流","duration":"30:00"},{"title":"浅滩钓法","duration":"25:00"}]']
        ];
        const insCourse = db.prepare('INSERT INTO courses (title, description, cover_image, price, is_free, author_nickname, chapters) VALUES (?, ?, ?, ?, ?, ?, ?)');
        for (const c of seedCourses) {
            insCourse.run(...c);
        }
    }

    // Seed products
    const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get();
    if (productCount.c === 0) {
        const seedProducts = [
            ['飞钓竿套装', '高碳纤维飞钓竿，含轮座和导环，适合入门和进阶', null, 299, 399, 50],
            ['飞钓轮', 'CNC精加工铝合金飞钓轮，顺滑出线', null, 188, 0, 80],
            ['飞钓线套装', 'WF浮水主线+前导线+tippet', null, 68, 0, 200],
            ['飞钓毛钩套装', '20枚手工绑制毛钩，含干蝇、若虫', null, 39, 0, 150]
        ];
        const insProduct = db.prepare('INSERT INTO products (title, description, image, price, original_price, stock) VALUES (?, ?, ?, ?, ?, ?)');
        for (const p of seedProducts) {
            insProduct.run(...p);
        }
    }

    // Seed groups
    const groupCount = db.prepare('SELECT COUNT(*) as c FROM groups_table').get();
    if (groupCount.c === 0) {
        const seedGroups = [
            ['飞钓新手交流群', 128],
            ['装备评测与交易', 256],
            ['北京飞钓俱乐部', 64],
            ['溪流飞钓实战', 89]
        ];
        const insGroup = db.prepare('INSERT INTO groups_table (name, member_count) VALUES (?, ?)');
        for (const g of seedGroups) {
            insGroup.run(...g);
        }
    }

    // Seed guides
    const guideCount = db.prepare('SELECT COUNT(*) as c FROM guides').get();
    if (guideCount.c === 0) {
        const seedGuides = [
            ['张导', null, 1, '4.9', 128, '四川成都', 500, '十年飞钓经验，熟悉川西各条溪流'],
            ['李导', null, 1, '4.7', 86, '云南大理', 400, '专注高原湖泊飞钓，熟悉洱海、滇池周边']
        ];
        const insGuide = db.prepare('INSERT INTO guides (nickname, avatar, verified, rating, tour_count, region, price, bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        for (const g of seedGuides) {
            insGuide.run(...g);
        }
    }

    // Seed events
    const eventCount = db.prepare('SELECT COUNT(*) as c FROM events').get();
    if (eventCount.c === 0) {
        const seedEvents = [
            ['2026春季飞钓友谊赛', '面向全国飞钓爱好者的线下友谊赛，以钓会友', '2026-06-15', '四川成都·都江堰', 0],
            ['入门飞钓体验营', '两天一夜飞钓入门体验，适合零基础', '2026-06-20', '云南大理·洱源', 299]
        ];
        const insEvent = db.prepare('INSERT INTO events (title, description, date, location, fee) VALUES (?, ?, ?, ?, ?)');
        for (const e of seedEvents) {
            insEvent.run(...e);
        }
    }

    // Seed categories
    const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get();
    if (catCount.c === 0) {
        const cats = [
            [null, '对象鱼', null, null, '', 'fish', 1],
            [null, '抛投课堂', null, null, '', 'cast', 2],
            [null, '绑制知识', null, null, '', 'wiki', 3],
            [null, '装备知识', null, null, '', 'wiki', 4],
            [null, '作钓知识', null, null, '', 'wiki', 5],
            [1, '翘嘴', null, null, '中上层肉食性鱼类，性格凶猛', 'fish', 1],
            [1, '鲈鱼', null, null, '淡水鲈鱼，飞钓热门鱼种', 'fish', 2],
            [1, '虹鳟', null, null, '冷水性鱼类，飞钓经典目标鱼', 'fish', 3],
            [1, '褐鳟', null, null, '冷水性鱼类，对毛钩选择挑剔', 'fish', 4],
            [1, '溪鳟', null, null, '小型冷水鱼，溪流飞钓首选', 'fish', 5],
            [1, '马口', null, null, '小型掠食性鱼类，溪流飞钓入门首选', 'fish', 6],
            [2, '滚抛', null, null, '', 'cast', 1],
            [2, '过头抛', null, null, '', 'cast', 2],
            [2, 'Spey', null, null, '', 'cast', 3],
            [3, '干式毛钩', null, null, '', 'wiki', 1],
            [3, '湿蝇', null, null, '', 'wiki', 2],
            [3, '若虫', null, null, '', 'wiki', 3],
            [3, '饰带/带条', null, null, '', 'wiki', 4],
            [3, '陆生', null, null, '', 'wiki', 5],
            [3, '鲈鱼饵', null, null, '', 'wiki', 6],
            [4, '杆', null, null, '', 'wiki', 1],
            [4, '轮', null, null, '', 'wiki', 2],
            [4, '线组', null, null, '', 'wiki', 3],
            [4, '线结', null, null, '', 'wiki', 4],
            [5, '安全', null, null, '', 'wiki', 1],
            [5, '涉水', null, null, '', 'wiki', 2],
            [5, '钓鱼', null, null, '', 'wiki', 3],
            [5, '收纳', null, null, '', 'wiki', 4]
        ];
        const insCat = db.prepare('INSERT INTO categories (parent_id, name, icon, cover_image, description, type, sort_order) VALUES (?,?,?,?,?,?,?)');
        for (const c of cats) {
            insCat.run(...c);
        }
        console.log(`Seeded ${cats.length} categories`);
    }

    // Migrate: add category_id to contents
    const contentCols = db
        .prepare('PRAGMA table_info(contents)')
        .all()
        .map((c) => c.name);
    if (!contentCols.includes('category_id')) {
        db.exec('ALTER TABLE contents ADD COLUMN category_id INTEGER REFERENCES categories(id)');
        console.log('Migrated: added contents.category_id');
    }

    // Migrate: assign category_id to existing wiki contents
    const uncatCount = db.prepare("SELECT COUNT(*) as c FROM contents WHERE category_id IS NULL AND status = 'published'").get();
    if (uncatCount.c > 0) {
        const dryFly = db.prepare("SELECT id FROM categories WHERE name = '干式毛钩'").get();
        const wetFly = db.prepare("SELECT id FROM categories WHERE name = '湿蝇'").get();
        const nymph = db.prepare("SELECT id FROM categories WHERE name = '若虫'").get();
        const streamer = db.prepare("SELECT id FROM categories WHERE name = '饰带/带条'").get();
        if (dryFly && wetFly && nymph && streamer) {
            const allWikis = db.prepare("SELECT id FROM contents WHERE category_id IS NULL AND status = 'published' ORDER BY id ASC").all();
            const boundaries = [43, 71, 110];
            const catMap = [dryFly.id, wetFly.id, nymph.id, streamer.id];
            const updateStmt = db.prepare('UPDATE contents SET category_id = ? WHERE id = ?');
            for (let i = 0; i < allWikis.length; i++) {
                let catIdx = 0;
                if (i >= boundaries[2]) catIdx = 3;
                else if (i >= boundaries[1]) catIdx = 2;
                else if (i >= boundaries[0]) {
                    catIdx = 1;
                }
                updateStmt.run(catMap[catIdx], allWikis[i].id);
            }
            console.log(`Migrated ${allWikis.length} wiki contents to categories`);
        }
    }

    // Migrate: add password column if not exists
    const hasPassword = db
        .prepare('PRAGMA table_info(users)')
        .all()
        .some((c) => c.name === 'password');
    if (!hasPassword) {
        db.exec('ALTER TABLE users ADD COLUMN password TEXT');
        console.log('Migrated: added password column to users');
    }

    // Migrate: rename 'user' role to 'creator'
    const hasUserRole = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'user'").get();
    if (hasUserRole.c > 0) {
        db.exec("UPDATE users SET role = 'creator' WHERE role = 'user'");
        console.log('Migrated: user role → creator');
    }

    // Migrate: add new product columns
    const prodCols = db
        .prepare('PRAGMA table_info(products)')
        .all()
        .map((c) => c.name);
    const newProdCols = [
        ['images', "TEXT DEFAULT '[]'"],
        ['model_3d_url', 'TEXT'],
        ['specs', "TEXT DEFAULT '[]'"],
        ['params', "TEXT DEFAULT '{}'"],
        ['detail_html', "TEXT DEFAULT ''"],
        ['sales_count', 'INTEGER DEFAULT 0'],
        ['shipping_from', "TEXT DEFAULT ''"],
        ['free_shipping', 'INTEGER DEFAULT 0'],
        ['badges', "TEXT DEFAULT '[]'"],
        ['status', "TEXT DEFAULT 'published'"]
    ];
    for (const [col, def] of newProdCols) {
        if (!prodCols.includes(col)) {
            db.exec(`ALTER TABLE products ADD COLUMN ${col} ${def}`);
            console.log(`Migrated: added products.${col}`);
        }
    }

    // Migrate: add new order columns
    const orderCols = db
        .prepare('PRAGMA table_info(orders)')
        .all()
        .map((c) => c.name);
    const newOrderCols = [
        ['payment_method', "TEXT CHECK(payment_method IN ('alipay','wechat'))"],
        ['address', "TEXT DEFAULT '{}'"],
        ['remark', "TEXT DEFAULT ''"],
        ['invoice', "TEXT DEFAULT ''"]
    ];
    for (const [col, def] of newOrderCols) {
        if (!orderCols.includes(col)) {
            db.exec(`ALTER TABLE orders ADD COLUMN ${col} ${def}`);
            console.log(`Migrated: added orders.${col}`);
        }
    }

    // Migrate: users enhanced fields
    const userCols = db
        .prepare('PRAGMA table_info(users)')
        .all()
        .map((c) => c.name);
    const newUserCols = [
        ['real_name', "TEXT DEFAULT ''"],
        ['wechat_id', "TEXT DEFAULT ''"],
        ['points', 'INTEGER DEFAULT 0'],
        ['level', "TEXT DEFAULT 'beginner' CHECK(level IN ('beginner','amateur','semi_pro','pro','master'))"],
        ['city', "TEXT DEFAULT ''"],
        ['expertise', "TEXT DEFAULT '[]'"],
        ['bio_detail', "TEXT DEFAULT ''"],
        ['certified_guide', 'INTEGER DEFAULT 0'],
        ['email', "TEXT DEFAULT ''"]
    ];
    for (const [col, def] of newUserCols) {
        if (!userCols.includes(col)) {
            db.exec(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
        }
    }
    if (newUserCols.some(([c]) => !userCols.includes(c))) {
        console.log('Migrated: added users enhanced fields');
    }

    // Migrate: categories enhanced fields
    const catCols = db
        .prepare('PRAGMA table_info(categories)')
        .all()
        .map((c) => c.name);
    const newCatCols = [
        ['habits', "TEXT DEFAULT ''"],
        ['region', "TEXT DEFAULT ''"],
        ['season', "TEXT DEFAULT ''"],
        ['water_type', "TEXT DEFAULT ''"],
        ['difficulty', "TEXT DEFAULT '1'"]
    ];
    for (const [col, def] of newCatCols) {
        if (!catCols.includes(col)) {
            db.exec(`ALTER TABLE categories ADD COLUMN ${col} ${def}`);
        }
    }
    if (newCatCols.some(([c]) => !catCols.includes(c))) {
        console.log('Migrated: added categories enhanced fields');
    }

    // Migrate: contents enhanced fields
    const contCols = db
        .prepare('PRAGMA table_info(contents)')
        .all()
        .map((c) => c.name);
    const newContCols = [
        ['difficulty', "TEXT DEFAULT ''"],
        ['material_list', "TEXT DEFAULT ''"],
        ['target_fish', "TEXT DEFAULT ''"],
        ['style', "TEXT DEFAULT ''"],
        ['hook_size', "TEXT DEFAULT ''"],
        ['is_tying_tutorial', 'INTEGER DEFAULT 0']
    ];
    for (const [col, def] of newContCols) {
        if (!contCols.includes(col)) {
            db.exec(`ALTER TABLE contents ADD COLUMN ${col} ${def}`);
        }
    }
    if (newContCols.some(([c]) => !contCols.includes(c))) {
        console.log('Migrated: added contents enhanced fields');
    }

    // Migrate: courses video fields
    const courseCols = db
        .prepare('PRAGMA table_info(courses)')
        .all()
        .map((c) => c.name);
    if (!courseCols.includes('video_url')) {
        db.exec("ALTER TABLE courses ADD COLUMN video_url TEXT DEFAULT ''");
        console.log('Migrated: added courses.video_url');
    }
    if (!courseCols.includes('video_description')) {
        db.exec("ALTER TABLE courses ADD COLUMN video_description TEXT DEFAULT ''");
        console.log('Migrated: added courses.video_description');
    }

    // Seed fake demo data (idempotent — skips if already present)
    try {
        const { seedFakeData } = require('./seedFake');
        seedFakeData();
    } catch (e) {
        console.log('CatchClause', e);
        console.log('CatchClause', e);
        console.log('Fake data seeding skipped:', e.message);
    }
    console.log('Schema initialized');
}
module.exports = {
    initSchema
};
