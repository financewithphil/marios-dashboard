/* ============================================================
   Mario's Dashboard — I'ght So Bloom Analytics
   Vanilla JS + Chart.js v4
   ============================================================ */

// ── Globals ──
const LS_POSTS = 'dashboard_posts';
const LS_COMMENTS = 'dashboard_comments';
const LS_DEALS = 'dashboard_deals';
const PLATFORMS = ['instagram', 'tiktok', 'youtube'];
const PLATFORM_COLORS = { instagram: '#E1306C', tiktok: '#00f2ea', youtube: '#FF0000' };
const FOLLOWERS = { instagram: 1500, tiktok: 898, youtube: 1250 };
let charts = {};
let currentPostPage = 1;
const POSTS_PER_PAGE = 15;
let postSortState = { field: 'date', asc: false };

// ── Utility ──
const uuid = () => crypto.randomUUID();
const fmt = n => n >= 1000 ? (n / 1000).toFixed(1) + 'K' : String(n);
const fmtCurrency = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const daysBetween = (a, b) => Math.round(Math.abs(new Date(a) - new Date(b)) / 86400000);
const today = () => new Date().toISOString().slice(0, 10);

function getPosts() { return JSON.parse(localStorage.getItem(LS_POSTS) || '[]'); }
function getComments() { return JSON.parse(localStorage.getItem(LS_COMMENTS) || '[]'); }
function getDeals() { return JSON.parse(localStorage.getItem(LS_DEALS) || '[]'); }
function savePosts(d) { localStorage.setItem(LS_POSTS, JSON.stringify(d)); }
function saveComments(d) { localStorage.setItem(LS_COMMENTS, JSON.stringify(d)); }
function saveDeals(d) { localStorage.setItem(LS_DEALS, JSON.stringify(d)); }

// ── Seed Data ──
function seedData() {
    if (getPosts().length > 0) return;

    const posts = [];
    const comments = [];
    const deals = [];

    // YouTube videos (real data)
    const ytVideos = [
        { title: "Celebrity Chef Rasul on Generational Trauma, Prison Survival, and Breaking Family Cycles", views: 55, date: "2026-01-12", duration: "54:47" },
        { title: "Learning How to Stay Whole While Providing: Trev Saint on Radical Self-Care, Healing & Purpose", views: 110, date: "2025-11-18", duration: "52:39" },
        { title: "Humility to LEAD and the Humanity to HEAL - with Kahlil Hassan Stevenson", views: 213, date: "2025-11-04", duration: "48:05" },
        { title: "When Self-Control Becomes Self-Love | Jessica Ross Joins I'ght So Bloom", views: 98, date: "2025-09-22", duration: "55:30" },
        { title: "Breathe On Purpose: Brother Lou on Nature, Stillness & Wellness", views: 78, date: "2025-08-28", duration: "1:08:44" },
        { title: "Ash Cash: How to Master Confidence, Energy & Faith in Tough Times", views: 125, date: "2025-08-11", duration: "54:14" },
        { title: "Healing the Father Gap - Bridging Faith, Fatherhood, and the Fight for Black Children's Future", views: 283, date: "2025-07-14", duration: "51:54" },
        { title: "The Blueprint of a Man: HGTV's Mike Jackson on Divine Masculinity, Purpose & Influence", views: 120, date: "2025-06-23", duration: "1:01:55" },
        { title: "I'GHT SO BLOOM - PODCAST LAUNCH PARTY", views: 131, date: "2025-06-09", duration: "2:31" },
        { title: "Episode 6: Mothers Day - Mother Wounds: The Love That Saved Us. The Wounds That Shaped US", views: 199, date: "2025-06-02", duration: "1:01:21" },
        { title: "Episode 5: Black Authenticity: The Cost of Conformity and the Power of Truth | Carlton Mackey", views: 3700, date: "2025-05-19", duration: "1:11:24" },
        { title: "Episode 4: Transparency in the Spotlight - Navigating leadership and legacy with Alfred Shivy Brooks", views: 179, date: "2025-04-14", duration: "50:59" },
        { title: "Episode 3: Grace is Your Bridge to Forgiveness - A Powerful conversation with Glenn Wilson", views: 275, date: "2025-04-02", duration: "54:06" },
        { title: "Episode 2: Fatherhood After Loss: A Conversation with Charles Johnson on Resilience & Healing", views: 186, date: "2025-03-24", duration: "44:41" },
        { title: "Episode 1: IGHT SO BLOOM - Brother What's Your Relationship with Intimacy?", views: 731, date: "2025-03-10", duration: "48:32" },
        { title: "I'ght So Bloom: The Art of Growing Grown", views: 560, date: "2025-03-03", duration: "1:17" },
    ];

    const ytCaptions = [
        "Every wound tells a story. Chef Rasul opens up about surviving prison, healing from generational trauma, and breaking family cycles.",
        "Trev Saint reminds us that providing for others means nothing if you lose yourself in the process.",
        "Leadership isn't about power. It's about humility and the humanity to heal others around you.",
        "When you learn to control yourself, you learn to love yourself. Jessica Ross speaks truth.",
        "Sometimes the most radical thing you can do is just breathe. Brother Lou on nature and wellness.",
        "Confidence isn't loud. Energy isn't forced. Faith isn't blind. Ash Cash breaks it all down.",
        "Every child deserves a father who shows up. This conversation will challenge everything you think about fatherhood.",
        "Divine masculinity isn't about dominance. It's about purpose and influence. Mike Jackson from HGTV shares his blueprint.",
        "The bloom begins here. Thank you to everyone who showed up to our launch party!",
        "The love that saved us. The wounds that shaped us. Happy Mother's Day to every mother doing her best.",
        "What does it cost to be authentically Black in America? Carlton Mackey holds nothing back.",
        "Transparency in the spotlight isn't easy. Alfred Shivy Brooks shows us how to lead with honesty.",
        "Grace isn't weakness. It's your bridge to forgiveness. Glenn Wilson delivers a powerful message.",
        "Fatherhood after loss takes a different kind of strength. Charles Johnson's story will move you.",
        "Brothers, what's your real relationship with intimacy? Let's have this conversation.",
        "The art of growing grown. This is I'ght So Bloom.",
    ];

    const hashtags = ['#ightsobloom', '#podcast', '#emotionalintelligence', '#growth', '#healing', '#blackmen', '#mentalhealth', '#realtalk', '#culturalauthenticity', '#fatherhood', '#masculinity', '#selfcare', '#wellness', '#forgiveness', '#resilience', '#blackexcellence'];

    ytVideos.forEach((v, i) => {
        const likes = Math.round(v.views * (0.04 + Math.random() * 0.06));
        const cmts = Math.round(v.views * (0.01 + Math.random() * 0.03));
        const shares = Math.round(v.views * (0.005 + Math.random() * 0.02));
        const eng = ((likes + cmts + shares) / v.views * 100).toFixed(2);
        const h = hashtags.slice(0, 4 + Math.floor(Math.random() * 5)).join(' ');
        posts.push({
            id: uuid(), title: v.title, platform: 'youtube', type: 'video',
            date: v.date, time: ['10:00','12:00','14:00','16:00','18:00'][Math.floor(Math.random()*5)],
            views: v.views, likes, comments: cmts, shares, saves: 0,
            engagementRate: eng, hashtags: h, caption: ytCaptions[i],
            url: '', thumbnailUrl: '', duration: v.duration, notes: ''
        });
    });

    // TikTok clips
    const tkViews = [240, 520, 343, 883, 326, 351, 232, 145, 380, 302, 515, 293, 276, 328, 846, 1134];
    const tkTitles = [
        "Chef Rasul on breaking cycles", "Trev Saint on radical self-care", "Kahlil on humility in leadership",
        "Jessica Ross: self-control = self-love", "Brother Lou breathwork clip", "Ash Cash on confidence",
        "The father gap conversation", "Mike Jackson divine masculinity", "Launch party highlights",
        "Mother wounds that shaped us", "Carlton Mackey on Black authenticity", "Alfred Shivy Brooks on transparency",
        "Glenn Wilson on grace and forgiveness", "Charles Johnson on fatherhood after loss", "Intimacy conversation clip",
        "The Art of Growing Grown teaser"
    ];
    const tkDates = [
        "2026-01-14","2025-11-20","2025-11-06","2025-09-24","2025-08-30","2025-08-13",
        "2025-07-16","2025-06-25","2025-06-11","2025-06-04","2025-05-21","2025-04-16",
        "2025-04-04","2025-03-26","2025-03-12","2025-03-05"
    ];
    tkViews.forEach((v, i) => {
        const likes = Math.round(v * (0.08 + Math.random() * 0.12));
        const cmts = Math.round(v * (0.02 + Math.random() * 0.04));
        const shares = Math.round(v * (0.01 + Math.random() * 0.03));
        const eng = ((likes + cmts + shares) / v * 100).toFixed(2);
        posts.push({
            id: uuid(), title: tkTitles[i], platform: 'tiktok', type: 'short',
            date: tkDates[i], time: ['11:00','13:00','15:00','17:00','19:00','21:00'][Math.floor(Math.random()*6)],
            views: v, likes, comments: cmts, shares, saves: Math.round(v * 0.02),
            engagementRate: eng, hashtags: '#ightsobloom #podcast #tiktok #fyp #healing #growth',
            caption: tkTitles[i] + ' - full episode on YouTube! #ightsobloom', url: '', thumbnailUrl: '',
            duration: ['0:30','0:45','1:00','0:15','0:22'][Math.floor(Math.random()*5)], notes: ''
        });
    });

    // Instagram posts (~20)
    const igTypes = ['reel','reel','reel','reel','reel','reel','reel','reel','carousel','carousel','carousel','carousel','carousel','post','post','post','post','post','post','post'];
    const igTitles = [
        "Chef Rasul speaks on survival", "Trev Saint self-care reel", "Kahlil Hassan leadership clip",
        "Jessica Ross on self-love", "Brother Lou wellness moment", "Ash Cash energy clip",
        "Father Gap conversation reel", "Mike Jackson blueprint reel",
        "Top 5 moments from Season 1", "Episode quotes roundup", "Healing journey carousel", "Best advice from our guests",
        "Fan questions answered",
        "Behind the scenes: studio setup", "New episode dropping soon!", "Thank you 1K family!",
        "Podcast rooted in EQ", "Growth meets real talk", "Tag someone who needs this", "Season 2 announcement"
    ];
    const igDates = [
        "2026-01-15","2025-11-22","2025-11-08","2025-09-26","2025-09-01","2025-08-15",
        "2025-07-18","2025-06-27","2025-12-15","2025-10-20","2025-09-10","2025-08-01",
        "2025-07-01","2025-12-28","2025-11-30","2025-10-05","2025-06-15","2025-05-25",
        "2025-04-20","2026-02-10"
    ];
    const igCaptions = [
        "Chef Rasul's story is one for the ages. Link in bio for the full episode.",
        "Self-care isn't selfish. It's survival. Watch the full conversation with Trev Saint.",
        "Lead with humility. Heal with humanity. Kahlil drops gems in this one.",
        "When self-control becomes self-love, everything changes. Jessica Ross on I'ght So Bloom.",
        "Breathe on purpose. Brother Lou reminds us that nature is medicine.",
        "Your confidence is your currency. Ash Cash on mastering energy and faith.",
        "Every child deserves a present father. This conversation hit different.",
        "The blueprint isn't about perfection. It's about purpose. Mike Jackson keeps it real.",
        "Season 1 gave us so many powerful moments. Here are our top 5.",
        "Words that heal. Quotes from our incredible guests this season.",
        "Healing isn't linear but it's always worth it. Swipe through for the journey.",
        "The best advice we've received from our guests. Save this one.",
        "You asked, we answered. Fan questions from the community.",
        "A look behind the curtain. Building I'ght So Bloom from the ground up.",
        "New heat dropping this week. Stay tuned.",
        "1,000 strong. Thank you for believing in what we're building.",
        "Podcast rooted in Emotional Intelligence and Cultural Authenticity.",
        "Where Growth Meets Real Talk! Subscribe on all platforms.",
        "Tag someone who needs to hear this message today.",
        "Season 2 is coming. Are you ready to bloom?"
    ];

    igTitles.forEach((title, i) => {
        const views = 200 + Math.floor(Math.random() * 2800);
        const likes = Math.round(views * (0.06 + Math.random() * 0.1));
        const cmts = Math.round(views * (0.015 + Math.random() * 0.03));
        const shares = Math.round(views * (0.008 + Math.random() * 0.02));
        const saves = Math.round(views * (0.01 + Math.random() * 0.03));
        const eng = ((likes + cmts + shares + saves) / views * 100).toFixed(2);
        posts.push({
            id: uuid(), title, platform: 'instagram', type: igTypes[i],
            date: igDates[i], time: ['09:00','11:00','13:00','17:00','19:00','20:00'][Math.floor(Math.random()*6)],
            views, likes, comments: cmts, shares, saves,
            engagementRate: eng, hashtags: '#ightsobloom #podcast #emotionalintelligence #growth #realtalk #healing',
            caption: igCaptions[i], url: '', thumbnailUrl: '', duration: igTypes[i] === 'reel' ? ['0:30','0:45','1:00'][Math.floor(Math.random()*3)] : '', notes: ''
        });
    });

    // Comments (40+)
    const usernames = [
        'growth_mindset_jay', 'queen_of_healing', 'marcus_speaks', 'blkfather_movement', 'tasha_vibes',
        'deep_thought_dan', 'melanin_magic99', 'spiritfilled_sam', 'real_talk_rob', 'nurture_nation',
        'bloom_believer', 'kingsonly_kev', 'mindful_maya', 'the_healer_hub', 'authentik_ali',
        'simply_sade', 'purpose_driven_p', 'brother_wisdom', 'soulful_sierra', 'community_first',
        'elevated_eric', 'peaceful_pat', 'grounded_grace', 'honest_hank', 'visionary_val'
    ];
    const positiveTexts = [
        "This episode changed my entire perspective on healing.",
        "I needed to hear this today. Thank you for creating this space.",
        "This is the content Black men need. Keep going, King!",
        "I've shared this with everyone in my circle. Powerful stuff.",
        "Every episode gets better. You're doing something special here.",
        "This conversation was so real and raw. Thank you both.",
        "I've been waiting for a podcast like this my whole life.",
        "The vulnerability in this episode is everything. Respect.",
        "Subscribed, liked, shared. This is it right here.",
        "This is what emotional intelligence looks like in action.",
        "Bro this hit different at 2am. Had me really reflecting.",
        "My husband and I watched this together. It sparked the best conversation.",
        "Carlton Mackey speaking facts! That authenticity conversation was needed.",
        "Grace really is the bridge. Glenn Wilson dropped gems.",
    ];
    const questionTexts = [
        "When's the next episode dropping?",
        "Can you get Dr. Umar on the show?",
        "Will there be a Season 2?",
        "Do you have a Patreon or merch store?",
        "How can I submit a topic suggestion?",
        "Any chance you'll do a live recording event?",
        "Who's the next guest? The suspense is real!",
    ];
    const neutralTexts = [
        "Interesting perspective. Gotta think about this one.",
        "Heard about this from a friend. Checking it out now.",
        "Added to my playlist.",
        "Ok I see you. Bookmarked.",
        "Noted. Gonna rewatch this later.",
    ];
    const negativeTexts = [
        "Audio quality could be better tbh.",
        "Too long for my attention span. Can you do shorter clips?",
        "Not sure I agree with everything said here but respect the platform.",
        "The intro is too long. Get to the conversation faster.",
    ];

    const allPostIds = posts.map(p => p.id);
    let commentId = 0;

    function addComment(text, sentiment, platform, replied) {
        const postPool = posts.filter(p => p.platform === platform);
        const post = postPool[Math.floor(Math.random() * postPool.length)];
        const daysAgo = Math.floor(Math.random() * 180);
        const d = new Date(); d.setDate(d.getDate() - daysAgo);
        comments.push({
            id: uuid(), postId: post.id, platform,
            username: usernames[Math.floor(Math.random() * usernames.length)],
            text, sentiment, likes: Math.floor(Math.random() * 8),
            date: d.toISOString().slice(0, 10), replied
        });
    }

    // Generate 44 comments
    positiveTexts.forEach(t => addComment(t, 'positive', PLATFORMS[Math.floor(Math.random()*3)], Math.random() > 0.3));
    questionTexts.forEach(t => addComment(t, 'question', PLATFORMS[Math.floor(Math.random()*3)], Math.random() > 0.6));
    neutralTexts.forEach(t => addComment(t, 'neutral', PLATFORMS[Math.floor(Math.random()*3)], Math.random() > 0.4));
    negativeTexts.forEach(t => addComment(t, 'negative', PLATFORMS[Math.floor(Math.random()*3)], Math.random() > 0.5));
    // Extra positive for volume
    for (let i = 0; i < 14; i++) {
        addComment(positiveTexts[Math.floor(Math.random() * positiveTexts.length)], 'positive', PLATFORMS[Math.floor(Math.random()*3)], Math.random() > 0.35);
    }

    // No seed deals — user enters real deals only

    savePosts(posts);
    saveComments(comments);
    saveDeals(deals);
}

// ── Tab Switching ──
function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === 'tab-' + tab));
    if (tab === 'overview') renderOverview();
    else if (tab === 'posts') renderPostAnalysis();
    else if (tab === 'insights') renderInsights();
}

// ── Chart Defaults ──
Chart.defaults.color = '#a0a0c0';
Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';
Chart.defaults.font.family = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

function chartDarkOpts(extra = {}) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            tooltip: { backgroundColor: '#1a1a2e', titleColor: '#fff', bodyColor: '#fff', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, padding: 10, cornerRadius: 8 },
            legend: { labels: { color: '#a0a0c0', padding: 12, usePointStyle: true, pointStyleWidth: 10 } },
            ...extra.plugins
        },
        scales: extra.scales || {}
    };
}

function destroyChart(key) {
    if (charts[key]) { charts[key].destroy(); delete charts[key]; }
}

// ──────────────────────────
//  OVERVIEW TAB
// ──────────────────────────
function renderOverview() {
    const posts = getPosts();
    const comments = getComments();
    const deals = getDeals();

    // KPIs
    const totalFollowers = Object.values(FOLLOWERS).reduce((a, b) => a + b, 0);
    const totalViews = posts.reduce((a, p) => a + p.views, 0);
    const totalLikes = posts.reduce((a, p) => a + p.likes, 0);
    const totalComments = comments.length;
    const totalPosts = posts.length;
    const avgEng = posts.length ? (posts.reduce((a, p) => a + parseFloat(p.engagementRate), 0) / posts.length).toFixed(2) : 0;
    const avgViews = totalViews / (posts.length || 1);
    const viralPosts = posts.filter(p => p.views > avgViews * 3).length;

    // Cross-posts: same title (normalized) on multiple platforms
    const titleMap = {};
    posts.forEach(p => {
        const key = p.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
        if (!titleMap[key]) titleMap[key] = new Set();
        titleMap[key].add(p.platform);
    });
    const crossPosts = Object.values(titleMap).filter(s => s.size > 1).length;

    document.getElementById('kpi-followers').textContent = fmt(totalFollowers);
    document.getElementById('kpi-views').textContent = fmt(totalViews);
    document.getElementById('kpi-engagement').textContent = avgEng + '%';
    document.getElementById('kpi-posts').textContent = totalPosts;
    document.getElementById('kpi-comments').textContent = totalComments;
    document.getElementById('kpi-likes').textContent = fmt(totalLikes);
    document.getElementById('kpi-viral').textContent = viralPosts;
    document.getElementById('kpi-crossposts').textContent = crossPosts;

    // Status
    document.getElementById('statusText').textContent = totalPosts + ' posts';
    document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString();

    // ─── Chart 1: Monthly Post Activity ───
    destroyChart('monthlyActivity');
    const months = [];
    const now = new Date();
    for (let i = 17; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(d.toISOString().slice(0, 7));
    }
    const monthLabels = months.map(m => { const [y, mo] = m.split('-'); return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(mo)-1] + ' ' + y.slice(2); });

    const datasets = PLATFORMS.map(plat => {
        const data = months.map(m => posts.filter(p => p.platform === plat && p.date.startsWith(m)).length);
        return { label: plat.charAt(0).toUpperCase() + plat.slice(1), data, borderColor: PLATFORM_COLORS[plat], backgroundColor: PLATFORM_COLORS[plat] + '20', tension: 0.3, fill: false, pointRadius: 3 };
    });
    charts.monthlyActivity = new Chart(document.getElementById('chartMonthlyActivity'), {
        type: 'line', data: { labels: monthLabels, datasets },
        options: chartDarkOpts({ scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } })
    });

    // ─── Chart 2: Engagement by Platform ───
    destroyChart('engPlatform');
    const engData = PLATFORMS.map(plat => {
        const pp = posts.filter(p => p.platform === plat);
        return pp.length ? (pp.reduce((a, p) => a + parseFloat(p.engagementRate), 0) / pp.length).toFixed(2) : 0;
    });
    charts.engPlatform = new Chart(document.getElementById('chartEngagementPlatform'), {
        type: 'bar',
        data: { labels: ['Instagram', 'TikTok', 'YouTube'], datasets: [{ data: engData, backgroundColor: [PLATFORM_COLORS.instagram, PLATFORM_COLORS.tiktok, PLATFORM_COLORS.youtube], borderRadius: 8, maxBarThickness: 60 }] },
        options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'Avg Engagement %' } } } })
    });

    // ─── Chart 3: Top Posts by Views ───
    destroyChart('topPosts');
    const top15 = [...posts].sort((a, b) => b.views - a.views).slice(0, 15);
    charts.topPosts = new Chart(document.getElementById('chartTopPosts'), {
        type: 'bar',
        data: {
            labels: top15.map(p => p.title.length > 35 ? p.title.slice(0, 35) + '...' : p.title),
            datasets: [{ data: top15.map(p => p.views), backgroundColor: top15.map(p => PLATFORM_COLORS[p.platform]), borderRadius: 6, maxBarThickness: 30 }]
        },
        options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { x: { ticks: { maxRotation: 45, minRotation: 25, font: { size: 10 } } }, y: { beginAtZero: true } } })
    });

    // ─── Chart 4: Platform Distribution ───
    destroyChart('platDist');
    const platCounts = PLATFORMS.map(plat => posts.filter(p => p.platform === plat).length);
    charts.platDist = new Chart(document.getElementById('chartPlatformDist'), {
        type: 'doughnut',
        data: { labels: ['Instagram', 'TikTok', 'YouTube'], datasets: [{ data: platCounts, backgroundColor: [PLATFORM_COLORS.instagram, PLATFORM_COLORS.tiktok, PLATFORM_COLORS.youtube], borderWidth: 0 }] },
        options: { ...chartDarkOpts(), cutout: '60%' }
    });

    // ─── Cadence Cards ───
    PLATFORMS.forEach(plat => {
        const pp = posts.filter(p => p.platform === plat).sort((a, b) => new Date(b.date) - new Date(a.date));
        const el = document.getElementById('cadence-' + plat);
        const color = PLATFORM_COLORS[plat];
        const daysSince = pp.length ? daysBetween(today(), pp[0].date) : '--';
        const gaps = [];
        for (let i = 0; i < pp.length - 1; i++) gaps.push(daysBetween(pp[i].date, pp[i + 1].date));
        const avgGap = gaps.length ? (gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(1) : '--';
        const perWeek = pp.length && gaps.length ? (7 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)).toFixed(1) : '--';
        el.innerHTML = `
            <h4><span style="color:${color}">${plat.charAt(0).toUpperCase() + plat.slice(1)}</span></h4>
            <div class="cadence-stat"><span>Days since last post</span><span>${daysSince}</span></div>
            <div class="cadence-stat"><span>Posts per week</span><span>${perWeek}</span></div>
            <div class="cadence-stat"><span>Avg gap between posts</span><span>${avgGap} days</span></div>
            <div class="last-post-title">${pp.length ? pp[0].title : 'No posts'}</div>
        `;
    });

    // ─── Response Rate ───
    const totalC = comments.length;
    const replied = comments.filter(c => c.replied).length;
    const responseRate = totalC ? ((replied / totalC) * 100).toFixed(1) : 0;
    const unreplied = totalC - replied;
    const unanswered = comments.filter(c => c.sentiment === 'question' && !c.replied).length;
    const priorityUnreplied = comments.filter(c => !c.replied && c.likes >= 2).length;

    document.getElementById('kpi-response-rate').textContent = responseRate + '%';
    document.getElementById('kpi-unreplied').textContent = unreplied;
    document.getElementById('kpi-unanswered').textContent = unanswered;
    document.getElementById('kpi-priority-unreplied').textContent = priorityUnreplied;

    destroyChart('responsePlatform');
    const rpData = PLATFORMS.map(plat => {
        const pc = comments.filter(c => c.platform === plat);
        return { replied: pc.filter(c => c.replied).length, unreplied: pc.filter(c => !c.replied).length };
    });
    charts.responsePlatform = new Chart(document.getElementById('chartResponsePlatform'), {
        type: 'bar',
        data: {
            labels: ['Instagram', 'TikTok', 'YouTube'],
            datasets: [
                { label: 'Replied', data: rpData.map(d => d.replied), backgroundColor: '#00cec9', borderRadius: 6 },
                { label: 'Unreplied', data: rpData.map(d => d.unreplied), backgroundColor: '#ff6b6b', borderRadius: 6 }
            ]
        },
        options: chartDarkOpts({ scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true } } })
    });

    destroyChart('responseSentiment');
    const sentiments = ['positive', 'negative', 'neutral', 'question'];
    const sentColors = ['#00cec9', '#ff6b6b', '#a0a0c0', '#6c5ce7'];
    charts.responseSentiment = new Chart(document.getElementById('chartResponseSentiment'), {
        type: 'doughnut',
        data: {
            labels: sentiments.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
            datasets: [{ data: sentiments.map(s => comments.filter(c => c.sentiment === s).length), backgroundColor: sentColors, borderWidth: 0 }]
        },
        options: { ...chartDarkOpts(), cutout: '55%' }
    });

    // ─── Revenue ───
    const paidStatuses = ['paid', 'completed', 'delivered'];
    const totalRevenue = deals.filter(d => paidStatuses.includes(d.status)).reduce((a, d) => a + d.amount, 0);
    const revPerView = totalViews ? (totalRevenue / totalViews * 1000).toFixed(2) : 0;
    const revPerFollower = totalFollowers ? (totalRevenue / totalFollowers).toFixed(2) : 0;

    document.getElementById('kpi-revenue').textContent = fmtCurrency(totalRevenue);
    document.getElementById('kpi-rev-per-view').textContent = '$' + revPerView;
    document.getElementById('kpi-rev-per-follower').textContent = '$' + revPerFollower;
    document.getElementById('kpi-total-deals').textContent = deals.length;

    renderDealsTable();
}

function renderDealsTable() {
    const deals = getDeals();
    const tbody = document.querySelector('#dealsTable tbody');
    tbody.innerHTML = deals.map(d => `
        <tr>
            <td>${d.date}</td>
            <td>${d.brand}</td>
            <td><span class="platform-badge ${d.platform}">${d.platform}</span></td>
            <td>${d.type.replace('_', ' ')}</td>
            <td>${fmtCurrency(d.amount)}</td>
            <td><span class="status-badge ${d.status}">${d.status}</span></td>
            <td>${d.notes || '--'}</td>
            <td>
                <button class="btn btn-secondary" style="padding:4px 8px;font-size:0.72rem" onclick="editDeal('${d.id}')">Edit</button>
                <button class="btn btn-danger" style="padding:4px 8px;font-size:0.72rem" onclick="deleteDeal('${d.id}')">Del</button>
            </td>
        </tr>
    `).join('');
}

// ──────────────────────────
//  POST ANALYSIS TAB
// ──────────────────────────
function getFilteredPosts() {
    let posts = getPosts();
    const plat = document.getElementById('filterPlatform').value;
    const type = document.getElementById('filterType').value;
    const ds   = document.getElementById('filterDateStart').value;
    const de   = document.getElementById('filterDateEnd').value;

    if (plat !== 'all') posts = posts.filter(p => p.platform === plat);
    if (type !== 'all') posts = posts.filter(p => p.type === type);
    if (ds) posts = posts.filter(p => p.date >= ds);
    if (de) posts = posts.filter(p => p.date <= de);

    // Keep dropdown in sync as a secondary filter
    const dropSort = document.getElementById('filterSort').value;
    const dropMap = { newest: 'date', views: 'views', likes: 'likes', comments: 'comments', engagement: 'engagement' };
    if (dropMap[dropSort] && postSortState.field !== dropMap[dropSort]) {
        postSortState = { field: dropMap[dropSort], asc: false };
    }

    const { field, asc } = postSortState;
    posts.sort((a, b) => {
        let av, bv;
        switch (field) {
            case 'title':      av = (a.title || '').toLowerCase();      bv = (b.title || '').toLowerCase();      break;
            case 'platform':   av = a.platform || '';                    bv = b.platform || '';                   break;
            case 'type':       av = a.type || '';                        bv = b.type || '';                       break;
            case 'date':       av = a.date || '';                        bv = b.date || '';                       break;
            case 'views':      av = a.views || 0;                        bv = b.views || 0;                       break;
            case 'likes':      av = a.likes || 0;                        bv = b.likes || 0;                       break;
            case 'comments':   av = a.comments || 0;                     bv = b.comments || 0;                    break;
            case 'shares':     av = a.shares || 0;                       bv = b.shares || 0;                      break;
            case 'engagement': av = parseFloat(a.engagementRate) || 0;   bv = parseFloat(b.engagementRate) || 0; break;
            default:           av = a.date || '';                        bv = b.date || '';
        }
        if (av < bv) return asc ? -1 : 1;
        if (av > bv) return asc ? 1 : -1;
        return 0;
    });
    return posts;
}

const ALL_SORT_FIELDS = ['title','platform','type','date','views','likes','comments','shares','engagement'];

function sortPostsBy(field) {
    if (postSortState.field === field) {
        postSortState.asc = !postSortState.asc;
    } else {
        postSortState.field = field;
        postSortState.asc = ['title','platform','type'].includes(field); // text cols default A→Z, numeric cols default high→low
    }
    // Sync dropdown for the fields it covers
    const fieldToDropdown = { date: 'newest', views: 'views', likes: 'likes', comments: 'comments', engagement: 'engagement' };
    if (fieldToDropdown[field]) document.getElementById('filterSort').value = fieldToDropdown[field];

    updateSortArrows();
    currentPostPage = 1;
    renderPostAnalysis();
}

function updateSortArrows() {
    ALL_SORT_FIELDS.forEach(f => {
        const el = document.getElementById('sort-arrow-' + f);
        if (!el) return;
        el.textContent = f === postSortState.field ? (postSortState.asc ? '▲' : '▼') : '';
    });
}

function applyPostFilters() {
    currentPostPage = 1;
    renderPostAnalysis();
}

function renderPostAnalysis() {
    const posts = getFilteredPosts();

    // ─── Chart: Performance Over Time ───
    destroyChart('postPerf');
    const sorted = [...posts].sort((a, b) => new Date(a.date) - new Date(b.date));
    charts.postPerf = new Chart(document.getElementById('chartPostPerformance'), {
        type: 'line',
        data: {
            labels: sorted.map(p => p.date),
            datasets: [
                { label: 'Views', data: sorted.map(p => p.views), borderColor: '#6c5ce7', backgroundColor: '#6c5ce720', yAxisID: 'y', tension: 0.3, pointRadius: 3 },
                { label: 'Engagement %', data: sorted.map(p => parseFloat(p.engagementRate)), borderColor: '#00cec9', backgroundColor: '#00cec920', yAxisID: 'y1', tension: 0.3, pointRadius: 3 }
            ]
        },
        options: chartDarkOpts({
            scales: {
                y: { beginAtZero: true, position: 'left', title: { display: true, text: 'Views' } },
                y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Engagement %' }, grid: { drawOnChartArea: false } }
            }
        })
    });

    // ─── Chart: Best Posting Times ───
    destroyChart('bestTimes');
    const hourViews = Array(24).fill(0);
    const hourCounts = Array(24).fill(0);
    posts.forEach(p => {
        if (p.time) {
            const h = parseInt(p.time.split(':')[0]);
            hourViews[h] += p.views;
            hourCounts[h]++;
        }
    });
    charts.bestTimes = new Chart(document.getElementById('chartBestTimes'), {
        type: 'bar',
        data: {
            labels: Array.from({ length: 24 }, (_, i) => i + ':00'),
            datasets: [{ label: 'Total Views', data: hourViews, backgroundColor: '#6c5ce780', borderRadius: 6, maxBarThickness: 20 }]
        },
        options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } })
    });

    // ─── Posts Table with Pagination ───
    const total = posts.length;
    const totalPages = Math.ceil(total / POSTS_PER_PAGE);
    const start = (currentPostPage - 1) * POSTS_PER_PAGE;
    const pagePosts = posts.slice(start, start + POSTS_PER_PAGE);

    updateSortArrows();

    const tbody = document.querySelector('#postsTable tbody');
    tbody.innerHTML = pagePosts.map(p => `
        <tr onclick="showPostDetail('${p.id}')">
            <td>${p.title}</td>
            <td><span class="platform-badge ${p.platform}">${p.platform}</span></td>
            <td>${p.type}</td>
            <td>${p.date}</td>
            <td>${fmt(p.views)}</td>
            <td>${fmt(p.likes)}</td>
            <td>${p.comments}</td>
            <td>${fmt(p.shares || 0)}</td>
            <td>${p.engagementRate}%</td>
        </tr>
    `).join('');

    // Pagination
    const pagEl = document.getElementById('postsPagination');
    if (totalPages <= 1) { pagEl.innerHTML = ''; return; }
    let pagHtml = '';
    for (let i = 1; i <= totalPages; i++) {
        pagHtml += `<button class="${i === currentPostPage ? 'active' : ''}" onclick="goToPostPage(${i})">${i}</button>`;
    }
    pagEl.innerHTML = pagHtml;
}

function goToPostPage(n) { currentPostPage = n; renderPostAnalysis(); }

// ──────────────────────────
//  PLATFORM STRATEGY
// ──────────────────────────
function renderPlatformStrategies() {
    const posts = getPosts();
    const grid  = document.getElementById('platformStrategiesGrid');
    if (!grid) return;

    if (!posts.length) {
        grid.innerHTML = '<p style="color:var(--text-secondary);padding:16px">Add posts to generate strategy suggestions.</p>';
        return;
    }

    const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const BLOCKS = ['12am–3am','3am–6am','6am–9am','9am–12pm','12pm–3pm','3pm–6pm','6pm–9pm','9pm–12am'];

    const platformMeta = {
        instagram: { label: 'Instagram', icon: '📸', color: '#E1306C' },
        tiktok:    { label: 'TikTok',    icon: '🎵', color: '#00f2ea' },
        youtube:   { label: 'YouTube',   icon: '▶️',  color: '#FF0000' },
    };

    const cards = PLATFORMS.map(plat => {
        const pp = posts.filter(p => p.platform === plat);
        if (!pp.length) return `<div class="strategy-card" style="border-top:3px solid ${platformMeta[plat].color}">
            <div class="strategy-platform" style="color:${platformMeta[plat].color}">${platformMeta[plat].icon} ${platformMeta[plat].label}</div>
            <p style="color:var(--text-secondary);font-size:0.82rem">No posts yet — add data to see strategy.</p>
        </div>`;

        // ── Best content type ──
        const typeGroups = {};
        pp.forEach(p => {
            if (!typeGroups[p.type]) typeGroups[p.type] = [];
            typeGroups[p.type].push(parseFloat(p.engagementRate) || 0);
        });
        const bestType = Object.entries(typeGroups)
            .map(([t, arr]) => ({ t, avg: arr.reduce((a,b)=>a+b,0)/arr.length, count: arr.length }))
            .filter(x => x.count >= 1)
            .sort((a,b) => b.avg - a.avg)[0];

        // ── Best day of week ──
        const dayViews = Array(7).fill(0), dayCounts = Array(7).fill(0);
        pp.forEach(p => {
            if (!p.date) return;
            const d = new Date(p.date).getDay();
            dayViews[d] += p.views || 0;
            dayCounts[d]++;
        });
        const dayAvg = dayViews.map((v,i) => dayCounts[i] ? v/dayCounts[i] : 0);
        const bestDayIdx = dayAvg.indexOf(Math.max(...dayAvg));
        const bestDay = dayCounts[bestDayIdx] ? DAYS[bestDayIdx] : null;

        // ── Best time block ──
        const blockViews = Array(8).fill(0), blockCounts = Array(8).fill(0);
        pp.forEach(p => {
            if (!p.time) return;
            const h = parseInt(p.time.split(':')[0]);
            const idx = Math.floor(h / 3);
            blockViews[idx] += p.views || 0;
            blockCounts[idx]++;
        });
        const blockAvg = blockViews.map((v,i) => blockCounts[i] ? v/blockCounts[i] : 0);
        const bestBlockIdx = blockAvg.indexOf(Math.max(...blockAvg));
        const bestBlock = blockCounts[bestBlockIdx] ? BLOCKS[bestBlockIdx] : null;

        // ── Avg engagement & views ──
        const avgEng  = (pp.reduce((a,p) => a + (parseFloat(p.engagementRate)||0), 0) / pp.length).toFixed(2);
        const avgViews = Math.round(pp.reduce((a,p) => a + (p.views||0), 0) / pp.length);

        // ── Posting frequency last 90 days ──
        const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 90);
        const recent = pp.filter(p => p.date && new Date(p.date) >= cutoff);
        const postsPerMonth = (recent.length / 3).toFixed(1);

        // ── Top performing content theme (highest view post) ──
        const topPost = [...pp].sort((a,b) => (b.views||0)-(a.views||0))[0];

        // ── Generate actionable recommendations ──
        const recs = [];

        // Content type rec
        if (bestType) {
            const typeLabels = { reel:'Reels', carousel:'Carousels', video:'Long-form Videos', short:'Shorts', story:'Stories', post:'Static Posts' };
            recs.push({ icon:'🎯', text: `<strong>${typeLabels[bestType.t] || bestType.t}</strong> drive your highest engagement (${bestType.avg.toFixed(2)}% avg) — prioritize this format` });
        }

        // Timing rec
        if (bestDay && bestBlock) {
            recs.push({ icon:'⏰', text: `Your best window is <strong>${bestDay}s, ${bestBlock}</strong> — schedule posts here for peak reach` });
        } else if (bestDay) {
            recs.push({ icon:'⏰', text: `<strong>${bestDay}s</strong> consistently outperform other days — add post times to sharpen this` });
        }

        // Frequency rec
        const targetFreq = { instagram: 3, tiktok: 5, youtube: 2 };
        const target = targetFreq[plat];
        if (parseFloat(postsPerMonth) < target) {
            recs.push({ icon:'📅', text: `Posting ~${postsPerMonth}/month — aim for <strong>${target}+ posts/month</strong> to improve algorithmic reach` });
        } else {
            recs.push({ icon:'📅', text: `Strong cadence at <strong>${postsPerMonth} posts/month</strong> — consistency is paying off` });
        }

        // Engagement quality rec
        if (parseFloat(avgEng) < 3) {
            recs.push({ icon:'💬', text: `Avg engagement is ${avgEng}% — boost it by adding a clear <strong>call-to-action</strong> (question, prompt, or share ask) in your captions` });
        } else if (parseFloat(avgEng) >= 6) {
            recs.push({ icon:'🔥', text: `Exceptional engagement at <strong>${avgEng}%</strong> — your audience is highly active. Great time to pitch brand deals` });
        } else {
            recs.push({ icon:'📊', text: `Solid engagement at <strong>${avgEng}%</strong> avg — test emotional hooks in opening lines to push higher` });
        }

        // Platform-specific rec
        const platRecs = {
            instagram: `Reels get 3× the reach of static posts. Cross-post your best YouTube clips as short Reels (under 90 sec) with hooks in the first 3 seconds`,
            tiktok:    `TikTok rewards watch-time — open every video with a bold statement or question. Stitch and duet trending conversations in mental health/fatherhood niches`,
            youtube:   `YouTube's algorithm rewards long-form completion rates. Add timestamps, strong episode thumbnails with emotional faces, and end-screen CTAs to drive subs`,
        };
        recs.push({ icon:'💡', text: platRecs[plat] });

        const meta = platformMeta[plat];
        return `
            <div class="strategy-card" style="border-top:3px solid ${meta.color}">
                <div class="strategy-platform" style="color:${meta.color}">${meta.icon} ${meta.label}</div>
                <div class="strategy-stats">
                    <span>📊 ${avgEng}% avg eng</span>
                    <span>👁 ${fmt(avgViews)} avg views</span>
                    <span>📝 ${pp.length} posts total</span>
                </div>
                ${topPost ? `<div class="strategy-top-post">🏆 Top: <em>"${topPost.title.slice(0,55)}${topPost.title.length>55?'…':''}"</em> — ${fmt(topPost.views)} views</div>` : ''}
                <div class="strategy-recs">
                    ${recs.map(r => `<div class="strategy-rec"><span class="rec-icon">${r.icon}</span><span>${r.text}</span></div>`).join('')}
                </div>
            </div>`;
    });

    grid.innerHTML = cards.join('');
}

// ──────────────────────────
//  INSIGHTS TAB
// ──────────────────────────
function renderInsights() {
    const posts = getPosts();
    const comments = getComments();

    renderPlatformStrategies();

    // ─── S1: Heatmap ───
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const blocks = ['6-9', '9-12', '12-15', '15-18', '18-21', '21-24', '0-3', '3-6'];
    const heatData = {};
    days.forEach(d => { heatData[d] = {}; blocks.forEach(b => { heatData[d][b] = { total: 0, count: 0 }; }); });

    posts.forEach(p => {
        const d = new Date(p.date);
        const dayIdx = (d.getDay() + 6) % 7;
        const dayName = days[dayIdx];
        const hour = p.time ? parseInt(p.time.split(':')[0]) : 12;
        let block;
        if (hour >= 6 && hour < 9) block = '6-9';
        else if (hour >= 9 && hour < 12) block = '9-12';
        else if (hour >= 12 && hour < 15) block = '12-15';
        else if (hour >= 15 && hour < 18) block = '15-18';
        else if (hour >= 18 && hour < 21) block = '18-21';
        else if (hour >= 21) block = '21-24';
        else if (hour < 3) block = '0-3';
        else block = '3-6';
        heatData[dayName][block].total += p.views;
        heatData[dayName][block].count++;
    });

    let maxAvg = 0;
    days.forEach(d => blocks.forEach(b => {
        const cell = heatData[d][b];
        const avg = cell.count ? cell.total / cell.count : 0;
        if (avg > maxAvg) maxAvg = avg;
    }));

    let heatHtml = '<table class="heatmap-table"><thead><tr><th></th>';
    blocks.forEach(b => heatHtml += `<th>${b}</th>`);
    heatHtml += '</tr></thead><tbody>';
    days.forEach(d => {
        heatHtml += `<tr><th>${d}</th>`;
        blocks.forEach(b => {
            const cell = heatData[d][b];
            const avg = cell.count ? Math.round(cell.total / cell.count) : 0;
            const intensity = maxAvg ? avg / maxAvg : 0;
            const bg = `rgba(108,92,231,${(intensity * 0.8 + 0.05).toFixed(2)})`;
            heatHtml += `<td style="background:${bg};color:${intensity > 0.4 ? '#fff' : '#a0a0c0'}">${avg || '-'}</td>`;
        });
        heatHtml += '</tr>';
    });
    heatHtml += '</tbody></table>';
    document.getElementById('heatmapContainer').innerHTML = heatHtml;

    // ─── S2: Content Category Performance ───
    destroyChart('categoryPerf');
    const types = ['reel', 'carousel', 'video', 'short', 'story', 'post'];
    const typeAvg = types.map(t => {
        const pp = posts.filter(p => p.type === t);
        return pp.length ? Math.round(pp.reduce((a, p) => a + p.views, 0) / pp.length) : 0;
    });
    charts.categoryPerf = new Chart(document.getElementById('chartCategoryPerf'), {
        type: 'bar',
        data: { labels: types.map(t => t.charAt(0).toUpperCase() + t.slice(1)), datasets: [{ data: typeAvg, backgroundColor: '#6c5ce780', borderRadius: 8, maxBarThickness: 50 }] },
        options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, title: { display: true, text: 'Avg Views' } } } })
    });

    // ─── S3: Engagement Funnel ───
    const funnelGrid = document.getElementById('funnelGrid');
    funnelGrid.innerHTML = PLATFORMS.map(plat => {
        const pp = posts.filter(p => p.platform === plat);
        const views = pp.reduce((a, p) => a + p.views, 0);
        const likes = pp.reduce((a, p) => a + p.likes, 0);
        const cmts = pp.reduce((a, p) => a + p.comments, 0);
        const shares = pp.reduce((a, p) => a + p.shares, 0);
        const color = PLATFORM_COLORS[plat];
        const pct = (n, d) => d ? (n / d * 100).toFixed(1) + '%' : '0%';
        return `
            <div class="funnel-card">
                <h4 style="color:${color}">${plat.charAt(0).toUpperCase() + plat.slice(1)}</h4>
                <div class="funnel-step" style="background:${color}30;width:100%"><div class="funnel-label">Views</div><div class="funnel-value">${fmt(views)}</div></div>
                <div class="funnel-arrow">${pct(likes, views)} conversion</div>
                <div class="funnel-step" style="background:${color}25;width:85%"><div class="funnel-label">Likes</div><div class="funnel-value">${fmt(likes)}</div></div>
                <div class="funnel-arrow">${pct(cmts, likes)} conversion</div>
                <div class="funnel-step" style="background:${color}20;width:65%"><div class="funnel-label">Comments</div><div class="funnel-value">${fmt(cmts)}</div></div>
                <div class="funnel-arrow">${pct(shares, cmts)} conversion</div>
                <div class="funnel-step" style="background:${color}15;width:45%"><div class="funnel-label">Shares</div><div class="funnel-value">${fmt(shares)}</div></div>
            </div>`;
    }).join('');

    // ─── S4: Viral Posts Table ───
    const avgViews = posts.reduce((a, p) => a + p.views, 0) / (posts.length || 1);
    const viralPosts = posts.filter(p => p.views > avgViews * 3).sort((a, b) => b.views - a.views);
    document.querySelector('#viralTable tbody').innerHTML = viralPosts.map(p => `
        <tr onclick="showPostDetail('${p.id}')">
            <td>${p.title}</td>
            <td><span class="platform-badge ${p.platform}">${p.platform}</span></td>
            <td>${fmt(p.views)}</td>
            <td>${p.engagementRate}%</td>
            <td>${p.date}</td>
        </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary)">No viral posts yet</td></tr>';

    // ─── S5: Growth Velocity ───
    destroyChart('growthVelocity');
    const monthsAll = [];
    const now = new Date();
    for (let i = 17; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        monthsAll.push(d.toISOString().slice(0, 7));
    }
    const monthLabels = monthsAll.map(m => { const [y, mo] = m.split('-'); return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(mo)-1] + ' ' + y.slice(2); });
    const monthCounts = monthsAll.map(m => posts.filter(p => p.date.startsWith(m)).length);
    charts.growthVelocity = new Chart(document.getElementById('chartGrowthVelocity'), {
        type: 'line',
        data: { labels: monthLabels, datasets: [{ label: 'Posts', data: monthCounts, borderColor: '#6c5ce7', backgroundColor: '#6c5ce720', fill: true, tension: 0.3, pointRadius: 4 }] },
        options: chartDarkOpts({ scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } })
    });

    // ─── S6: Hashtag Performance ───
    destroyChart('hashtags');
    const hashMap = {};
    posts.forEach(p => {
        if (!p.hashtags) return;
        p.hashtags.split(/[\s,]+/).filter(h => h.startsWith('#')).forEach(h => {
            const tag = h.toLowerCase();
            if (!hashMap[tag]) hashMap[tag] = { count: 0, totalViews: 0 };
            hashMap[tag].count++;
            hashMap[tag].totalViews += p.views;
        });
    });
    const topHashtags = Object.entries(hashMap).sort((a, b) => b[1].count - a[1].count).slice(0, 15);
    charts.hashtags = new Chart(document.getElementById('chartHashtags'), {
        type: 'bar',
        data: {
            labels: topHashtags.map(([tag]) => tag),
            datasets: [{ label: 'Avg Views', data: topHashtags.map(([, d]) => Math.round(d.totalViews / d.count)), backgroundColor: '#6c5ce780', borderRadius: 6, maxBarThickness: 30 }]
        },
        options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { x: { ticks: { maxRotation: 45, font: { size: 10 } } }, y: { beginAtZero: true } } })
    });

    // ─── S7: Cross-Posted Content ───
    const titleGroups = {};
    posts.forEach(p => {
        const key = p.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 30);
        if (!titleGroups[key]) titleGroups[key] = [];
        titleGroups[key].push(p);
    });
    const crossPosted = Object.values(titleGroups).filter(g => {
        const platforms = new Set(g.map(p => p.platform));
        return platforms.size > 1;
    });
    document.querySelector('#crossPostTable tbody').innerHTML = crossPosted.map(g => {
        const platforms = [...new Set(g.map(p => p.platform))];
        return `<tr>
            <td>${g[0].title}</td>
            <td>${platforms.map(p => `<span class="platform-badge ${p}">${p}</span>`).join(' ')}</td>
            <td>${fmt(g.reduce((a, p) => a + p.views, 0))}</td>
            <td>${fmt(g.reduce((a, p) => a + p.likes, 0))}</td>
            <td>${g.reduce((a, p) => a + p.comments, 0)}</td>
        </tr>`;
    }).join('') || '<tr><td colspan="5" style="text-align:center;color:var(--text-secondary)">No cross-posted content found</td></tr>';

    // ─── S8: Superfans ───
    const userMap = {};
    comments.forEach(c => {
        if (!userMap[c.username]) userMap[c.username] = { count: 0, platforms: new Set(), lastDate: c.date };
        userMap[c.username].count++;
        userMap[c.username].platforms.add(c.platform);
        if (c.date > userMap[c.username].lastDate) userMap[c.username].lastDate = c.date;
    });
    const topUsers = Object.entries(userMap).sort((a, b) => b[1].count - a[1].count).slice(0, 10);
    const medals = ['&#x1F947;', '&#x1F948;', '&#x1F949;'];
    document.querySelector('#superfansTable tbody').innerHTML = topUsers.map(([username, data], i) => `
        <tr>
            <td>${i < 3 ? '<span class="medal">' + medals[i] + '</span>' : (i + 1)}</td>
            <td>@${username}</td>
            <td>${data.count}</td>
            <td>${[...data.platforms].map(p => `<span class="platform-badge ${p}">${p}</span>`).join(' ')}</td>
            <td>${data.lastDate}</td>
        </tr>
    `).join('');

    // ─── S9: Hook Type Performance ───
    destroyChart('hookPerf');
    destroyChart('hookDist');
    // Infer hook types from captions
    const hookTypes = { 'Question': [], 'Statement': [], 'Story': [], 'Call to Action': [], 'Quote': [] };
    posts.forEach(p => {
        if (!p.caption) return;
        const first = p.caption.split(/[.!?\n]/)[0].trim();
        if (first.endsWith('?') || first.toLowerCase().startsWith('what') || first.toLowerCase().startsWith('how') || first.toLowerCase().startsWith('when') || first.toLowerCase().startsWith('who') || first.toLowerCase().startsWith('why')) {
            hookTypes['Question'].push(p);
        } else if (first.toLowerCase().startsWith('tag') || first.toLowerCase().startsWith('share') || first.toLowerCase().startsWith('subscribe') || first.toLowerCase().startsWith('follow')) {
            hookTypes['Call to Action'].push(p);
        } else if (first.includes('"') || first.includes("'") || first.toLowerCase().includes('words')) {
            hookTypes['Quote'].push(p);
        } else if (first.length > 50) {
            hookTypes['Story'].push(p);
        } else {
            hookTypes['Statement'].push(p);
        }
    });

    const hookLabels = Object.keys(hookTypes);
    const hookAvgEng = hookLabels.map(h => {
        const pp = hookTypes[h];
        return pp.length ? (pp.reduce((a, p) => a + parseFloat(p.engagementRate), 0) / pp.length).toFixed(2) : 0;
    });
    const hookCounts = hookLabels.map(h => hookTypes[h].length);

    if (hookCounts.some(c => c > 0)) {
        charts.hookPerf = new Chart(document.getElementById('chartHookPerf'), {
            type: 'bar',
            data: { labels: hookLabels, datasets: [{ label: 'Avg Engagement %', data: hookAvgEng, backgroundColor: '#6c5ce780', borderRadius: 8, maxBarThickness: 50 }] },
            options: chartDarkOpts({ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } })
        });
        charts.hookDist = new Chart(document.getElementById('chartHookDist'), {
            type: 'doughnut',
            data: { labels: hookLabels, datasets: [{ data: hookCounts, backgroundColor: ['#6c5ce7', '#00cec9', '#E1306C', '#ff6b6b', '#ffa500'], borderWidth: 0 }] },
            options: { ...chartDarkOpts(), cutout: '55%' }
        });
    }

    // ─── S10: Caption Hook Library ───
    const captionHooks = posts.filter(p => p.caption).map(p => ({
        firstLine: p.caption.split(/[.!?\n]/)[0].trim() + (p.caption.match(/[.!?]/) ? p.caption.match(/[.!?]/)[0] : ''),
        platform: p.platform,
        views: p.views,
        engagementRate: p.engagementRate,
        caption: p.caption
    })).sort((a, b) => b.views - a.views).slice(0, 20);

    document.querySelector('#captionHookTable tbody').innerHTML = captionHooks.map(h => `
        <tr>
            <td>${h.firstLine}</td>
            <td><span class="platform-badge ${h.platform}">${h.platform}</span></td>
            <td>${fmt(h.views)}</td>
            <td>${h.engagementRate}%</td>
            <td><button class="copy-btn" onclick="event.stopPropagation();navigator.clipboard.writeText('${h.firstLine.replace(/'/g, "\\'")}')">Copy</button></td>
        </tr>
    `).join('');

    // ─── S11: Action Required ───
    const actionComments = comments.filter(c => c.sentiment === 'question' && !c.replied && c.likes >= 2);
    document.querySelector('#actionRequiredTable tbody').innerHTML = actionComments.map(c => {
        const age = daysBetween(today(), c.date);
        const highlight = age > 7 ? 'row-highlight' : '';
        return `<tr class="${highlight}">
            <td>@${c.username}</td>
            <td>${c.text}</td>
            <td><span class="platform-badge ${c.platform}">${c.platform}</span></td>
            <td>${c.likes}</td>
            <td>${c.date}</td>
            <td>${age} days</td>
        </tr>`;
    }).join('') || '<tr><td colspan="6" style="text-align:center;color:var(--text-secondary)">No action required - all caught up!</td></tr>';
}

// ──────────────────────────
//  MODALS
// ──────────────────────────
function openModal(html) {
    document.getElementById('modalContent').innerHTML = html;
    document.getElementById('modalOverlay').classList.add('open');
}
function closeModal(e) { if (e.target === e.currentTarget) closeModalForce(); }
function closeModalForce() { document.getElementById('modalOverlay').classList.remove('open'); }

// Post Detail Modal
function showPostDetail(id) {
    const p = getPosts().find(x => x.id === id);
    if (!p) return;
    openModal(`
        <div class="modal-title">${p.title}</div>
        <div class="detail-grid">
            <div class="detail-item"><div class="detail-label">Platform</div><div class="detail-value"><span class="platform-badge ${p.platform}">${p.platform}</span></div></div>
            <div class="detail-item"><div class="detail-label">Type</div><div class="detail-value">${p.type}</div></div>
            <div class="detail-item"><div class="detail-label">Date</div><div class="detail-value">${p.date}</div></div>
            <div class="detail-item"><div class="detail-label">Time</div><div class="detail-value">${p.time || '--'}</div></div>
            <div class="detail-item"><div class="detail-label">Views</div><div class="detail-value">${fmt(p.views)}</div></div>
            <div class="detail-item"><div class="detail-label">Likes</div><div class="detail-value">${fmt(p.likes)}</div></div>
            <div class="detail-item"><div class="detail-label">Comments</div><div class="detail-value">${p.comments}</div></div>
            <div class="detail-item"><div class="detail-label">Shares</div><div class="detail-value">${p.shares}</div></div>
            <div class="detail-item"><div class="detail-label">Saves</div><div class="detail-value">${p.saves}</div></div>
            <div class="detail-item"><div class="detail-label">Engagement</div><div class="detail-value">${p.engagementRate}%</div></div>
            <div class="detail-item"><div class="detail-label">Duration</div><div class="detail-value">${p.duration || '--'}</div></div>
            <div class="detail-item"><div class="detail-label">URL</div><div class="detail-value">${p.url || '--'}</div></div>
        </div>
        <div style="margin-top:16px">
            <div class="detail-label">Caption</div>
            <div class="detail-value" style="margin-top:4px;white-space:pre-wrap">${p.caption || '--'}</div>
        </div>
        <div style="margin-top:12px">
            <div class="detail-label">Hashtags</div>
            <div class="detail-value" style="margin-top:4px">${p.hashtags || '--'}</div>
        </div>
        <div style="margin-top:12px">
            <div class="detail-label">Notes</div>
            <div class="detail-value" style="margin-top:4px">${p.notes || '--'}</div>
        </div>
    `);
}

// Add Post Modal
function openPostModal() {
    openModal(`
        <div class="modal-title">Add New Post</div>
        <form class="modal-form" onsubmit="savePost(event)">
            <label>Title <input type="text" name="title" required></label>
            <div class="form-row">
                <label>Platform
                    <select name="platform" required>
                        <option value="instagram">Instagram</option>
                        <option value="tiktok">TikTok</option>
                        <option value="youtube">YouTube</option>
                    </select>
                </label>
                <label>Type
                    <select name="type" required>
                        <option value="reel">Reel</option>
                        <option value="carousel">Carousel</option>
                        <option value="story">Story</option>
                        <option value="video">Video</option>
                        <option value="short">Short</option>
                        <option value="post">Post</option>
                    </select>
                </label>
            </div>
            <div class="form-row">
                <label>Date <input type="date" name="date" required></label>
                <label>Time <input type="time" name="time"></label>
            </div>
            <div class="form-row">
                <label>Views <input type="number" name="views" value="0"></label>
                <label>Likes <input type="number" name="likes" value="0"></label>
            </div>
            <div class="form-row">
                <label>Comments <input type="number" name="comments" value="0"></label>
                <label>Shares <input type="number" name="shares" value="0"></label>
            </div>
            <div class="form-row">
                <label>Saves <input type="number" name="saves" value="0"></label>
                <label>Duration <input type="text" name="duration" placeholder="e.g. 54:47"></label>
            </div>
            <label>URL <input type="url" name="url"></label>
            <label>Thumbnail URL <input type="url" name="thumbnailUrl"></label>
            <label>Caption <textarea name="caption"></textarea></label>
            <label>Hashtags <input type="text" name="hashtags" placeholder="#tag1 #tag2"></label>
            <label>Notes <textarea name="notes"></textarea></label>
            <button type="submit" class="btn btn-accent">Save Post</button>
        </form>
    `);
}

function savePost(e) {
    e.preventDefault();
    const f = new FormData(e.target);
    const views = parseInt(f.get('views')) || 0;
    const likes = parseInt(f.get('likes')) || 0;
    const cmts = parseInt(f.get('comments')) || 0;
    const shares = parseInt(f.get('shares')) || 0;
    const saves = parseInt(f.get('saves')) || 0;
    const eng = views ? ((likes + cmts + shares + saves) / views * 100).toFixed(2) : '0.00';

    const post = {
        id: uuid(), title: f.get('title'), platform: f.get('platform'), type: f.get('type'),
        date: f.get('date'), time: f.get('time'), views, likes, comments: cmts, shares, saves,
        engagementRate: eng, hashtags: f.get('hashtags'), caption: f.get('caption'),
        url: f.get('url'), thumbnailUrl: f.get('thumbnailUrl'), duration: f.get('duration'), notes: f.get('notes')
    };
    const posts = getPosts();
    posts.push(post);
    savePosts(posts);
    closeModalForce();
    renderPostAnalysis();
}

// ── Brand suggestions aligned with I'ght So Bloom ──
const BRAND_SUGGESTIONS = [
    { brand: 'BetterHelp',             type: 'sponsorship', platform: 'youtube',   range: '$1,500–$3,500', contact: 'creators@betterhelp.com',              why: 'Online therapy platform — ideal for mental health & healing conversations' },
    { brand: 'Therapy for Black Men',  type: 'ambassador',  platform: 'instagram', range: '$500–$2,000',   contact: 'info@therapyforblackmen.org',           why: 'Direct mission alignment — Black men & emotional wellness' },
    { brand: 'Calm',                   type: 'brand_deal',  platform: 'instagram', range: '$1,500–$3,500', contact: 'partnerships@calm.com',                 why: 'Meditation & mindfulness app — fits emotional intelligence themes' },
    { brand: 'Audible',                type: 'sponsorship', platform: 'youtube',   range: '$1,000–$2,500', contact: 'acx.com/affiliate',                     why: 'Audiobooks — great fit for your guest-author episodes' },
    { brand: 'Greenwood Bank',         type: 'sponsorship', platform: 'youtube',   range: '$2,000–$5,000', contact: 'partnerships@bankgreenwood.com',         why: 'Black-owned digital bank — strong cultural & community alignment' },
    { brand: 'MasterClass',            type: 'affiliate',   platform: 'youtube',   range: '$800–$2,000',   contact: 'creators@masterclass.com',              why: 'Online learning from world-class experts — resonates with growth mindset audience' },
    { brand: 'Bevel',                  type: 'brand_deal',  platform: 'instagram', range: '$1,000–$2,500', contact: 'marketing@getbevel.com',                why: 'Black men\'s grooming brand — strong demographic match' },
    { brand: 'Open Path Collective',   type: 'ambassador',  platform: 'instagram', range: '$500–$1,500',   contact: 'partnerships@openpathcollective.org',   why: 'Affordable therapy network — supports your healing mission' },
    { brand: 'Hay House Publishing',   type: 'affiliate',   platform: 'youtube',   range: '$500–$1,500',   contact: 'affiliate@hayhouse.com',                why: 'Self-help & spiritual books — great for guest book mentions' },
    { brand: 'Blinkist',               type: 'sponsorship', platform: 'youtube',   range: '$800–$2,000',   contact: 'creators@blinkist.com',                 why: 'Book summaries app — perfect for your learning-focused audience' },
    { brand: 'Riverside.fm',           type: 'sponsorship', platform: 'youtube',   range: '$800–$1,800',   contact: 'partners@riverside.fm',                 why: 'Podcast recording platform — podcasters sponsoring podcasters' },
    { brand: 'Athletic Greens (AG1)',  type: 'sponsorship', platform: 'tiktok',    range: '$2,000–$4,000', contact: 'creators@athleticgreens.com',           why: 'Wellness supplement — growing creator program, wellness-aligned' },
    { brand: 'Talkspace',              type: 'sponsorship', platform: 'youtube',   range: '$1,500–$3,000', contact: 'partnerships@talkspace.com',            why: 'Online therapy — high alignment with mental health content' },
    { brand: 'The Gathering Spot',     type: 'ambassador',  platform: 'instagram', range: '$500–$2,000',   contact: 'hello@tgs.club',                        why: 'Black professional community & events — cultural alignment' },
    { brand: 'Whoop',                  type: 'affiliate',   platform: 'tiktok',    range: '$500–$1,500',   contact: 'partners@whoop.com',                    why: 'Fitness & recovery tracker — connects to self-care themes' },
    { brand: 'Cash App',               type: 'sponsorship', platform: 'tiktok',    range: '$2,500–$5,000', contact: 'cashapp.com/creator-program',           why: 'Strong Black creator program — large budget, broad demographic fit' },
];

function prefillDeal(idx) {
    const s = BRAND_SUGGESTIONS[idx];
    document.querySelector('.modal-form input[name="brand"]').value   = s.brand;
    document.querySelector('.modal-form select[name="platform"]').value = s.platform;
    document.querySelector('.modal-form select[name="type"]').value    = s.type;
    document.querySelector('.modal-form input[name="contact"]').value  = s.contact;
    // highlight active suggestion
    document.querySelectorAll('.suggestion-chip').forEach((el, i) => el.classList.toggle('active', i === idx));
}

// Deal Modal
function openDealModal(existing) {
    const d = existing || { brand: '', amount: '', platform: 'instagram', type: 'sponsorship', status: 'prospect', date: '', deliverables: '', postUrl: '', contact: '', deadline: '', notes: '' };
    const isEdit = !!existing;

    const suggestionsHtml = isEdit ? '' : `
        <div class="suggestions-panel">
            <div class="suggestions-label">💡 Brand Suggestions — aligned with I'ght So Bloom</div>
            <div class="suggestions-chips">
                ${BRAND_SUGGESTIONS.map((s, i) => `
                    <button type="button" class="suggestion-chip" onclick="prefillDeal(${i})" title="${s.why}&#10;Est. range: ${s.range}">
                        <span class="chip-brand">${s.brand}</span>
                        <span class="chip-meta">${s.range} · ${s.type.replace('_',' ')}</span>
                    </button>
                `).join('')}
            </div>
            <div class="suggestions-tip">Click a suggestion to pre-fill the form — hover for details</div>
        </div>
    `;

    openModal(`
        <div class="modal-title">${isEdit ? 'Edit Deal' : 'Add New Deal'}</div>
        ${suggestionsHtml}
        <form class="modal-form" onsubmit="saveDeal(event, '${isEdit ? d.id : ''}')">
            <label>Brand <input type="text" name="brand" value="${d.brand}" required></label>
            <div class="form-row">
                <label>Amount ($) <input type="number" name="amount" value="${d.amount}" required></label>
                <label>Platform
                    <select name="platform">
                        <option value="instagram" ${d.platform === 'instagram' ? 'selected' : ''}>Instagram</option>
                        <option value="tiktok" ${d.platform === 'tiktok' ? 'selected' : ''}>TikTok</option>
                        <option value="youtube" ${d.platform === 'youtube' ? 'selected' : ''}>YouTube</option>
                    </select>
                </label>
            </div>
            <div class="form-row">
                <label>Type
                    <select name="type">
                        <option value="sponsorship" ${d.type === 'sponsorship' ? 'selected' : ''}>Sponsorship</option>
                        <option value="brand_deal" ${d.type === 'brand_deal' ? 'selected' : ''}>Brand Deal</option>
                        <option value="affiliate" ${d.type === 'affiliate' ? 'selected' : ''}>Affiliate</option>
                        <option value="ugc" ${d.type === 'ugc' ? 'selected' : ''}>UGC</option>
                        <option value="ambassador" ${d.type === 'ambassador' ? 'selected' : ''}>Ambassador</option>
                        <option value="gifted" ${d.type === 'gifted' ? 'selected' : ''}>Gifted</option>
                        <option value="ad_revenue" ${d.type === 'ad_revenue' ? 'selected' : ''}>Ad Revenue</option>
                    </select>
                </label>
                <label>Status
                    <select name="status">
                        <option value="prospect" ${d.status === 'prospect' ? 'selected' : ''}>Prospect</option>
                        <option value="outreach" ${d.status === 'outreach' ? 'selected' : ''}>Outreach</option>
                        <option value="negotiation" ${d.status === 'negotiation' ? 'selected' : ''}>Negotiation</option>
                        <option value="contracted" ${d.status === 'contracted' ? 'selected' : ''}>Contracted</option>
                        <option value="delivered" ${d.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="paid" ${d.status === 'paid' ? 'selected' : ''}>Paid</option>
                        <option value="completed" ${d.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </label>
            </div>
            <div class="form-row">
                <label>Date <input type="date" name="date" value="${d.date}"></label>
                <label>Deadline <input type="date" name="deadline" value="${d.deadline}"></label>
            </div>
            <label>Deliverables <input type="text" name="deliverables" value="${d.deliverables}"></label>
            <label>Post URL <input type="url" name="postUrl" value="${d.postUrl}"></label>
            <label>Contact <input type="text" name="contact" value="${d.contact}"></label>
            <label>Notes <textarea name="notes">${d.notes}</textarea></label>
            <button type="submit" class="btn btn-accent">${isEdit ? 'Update Deal' : 'Save Deal'}</button>
        </form>
    `);
}

function saveDeal(e, existingId) {
    e.preventDefault();
    const f = new FormData(e.target);
    const deal = {
        id: existingId || uuid(),
        brand: f.get('brand'), amount: parseInt(f.get('amount')) || 0,
        platform: f.get('platform'), type: f.get('type'), status: f.get('status'),
        date: f.get('date'), deliverables: f.get('deliverables'), postUrl: f.get('postUrl'),
        contact: f.get('contact'), deadline: f.get('deadline'), notes: f.get('notes')
    };
    let deals = getDeals();
    if (existingId) {
        deals = deals.map(d => d.id === existingId ? deal : d);
    } else {
        deals.push(deal);
    }
    saveDeals(deals);
    closeModalForce();
    renderDealsTable();
    renderOverview();
}

function editDeal(id) {
    const d = getDeals().find(x => x.id === id);
    if (d) openDealModal(d);
}

function deleteDeal(id) {
    if (!confirm('Delete this deal?')) return;
    saveDeals(getDeals().filter(d => d.id !== id));
    renderDealsTable();
    renderOverview();
}

// ──────────────────────────
//  GLOBAL ACTIONS
// ──────────────────────────
function refreshData() {
    const tab = document.querySelector('.tab.active').dataset.tab;
    switchTab(tab);
}

function exportData() {
    const data = { posts: getPosts(), comments: getComments(), deals: getDeals() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'ightsobloom-analytics-' + today() + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            const data = JSON.parse(ev.target.result);
            if (data.posts) {
                const existing = getPosts();
                const existingIds = new Set(existing.map(p => p.id));
                const newPosts = data.posts.filter(p => !existingIds.has(p.id));
                savePosts([...existing, ...newPosts]);
            }
            if (data.comments) {
                const existing = getComments();
                const existingIds = new Set(existing.map(c => c.id));
                const newComments = data.comments.filter(c => !existingIds.has(c.id));
                saveComments([...existing, ...newComments]);
            }
            if (data.deals) {
                const existing = getDeals();
                const existingIds = new Set(existing.map(d => d.id));
                const newDeals = data.deals.filter(d => !existingIds.has(d.id));
                saveDeals([...existing, ...newDeals]);
            }
            refreshData();
            alert('Data imported successfully!');
        } catch (err) {
            alert('Error importing data: ' + err.message);
        }
    };
    reader.readAsText(file);
    e.target.value = '';
}

// ── Keyboard: Escape closes modal ──
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalForce(); });

// ── Init ──
seedData();
renderOverview();
