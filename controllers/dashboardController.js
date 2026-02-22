// controllers/dashboardController.js
const db = require('../config/db');

const getDashboard = async (req, res) => {
  try {
    // Fetch user (using user_id = 1 as default single user)
    const [users] = await db.query('SELECT * FROM users WHERE id = 1');
    const user = users[0] || { name: 'Coder', id: 1 };

    // Total solved
    const [[{ total }]] = await db.query(
      'SELECT COUNT(*) AS total FROM problems WHERE user_id = ?',
      [user.id]
    );

    // Difficulty distribution
    const [difficultyRows] = await db.query(
      `SELECT difficulty, COUNT(*) AS count
       FROM problems WHERE user_id = ?
       GROUP BY difficulty`,
      [user.id]
    );
    const difficultyMap = { Easy: 0, Medium: 0, Hard: 0 };
    difficultyRows.forEach(r => { difficultyMap[r.difficulty] = r.count; });

    // Topic distribution
    const [topicRows] = await db.query(
      'SELECT topics FROM problems WHERE user_id = ? AND topics IS NOT NULL AND topics != ""',
      [user.id]
    );
    const topicMap = {};
    topicRows.forEach(r => {
      const tags = r.topics.split(',').map(t => t.trim()).filter(Boolean);
      tags.forEach(tag => {
        topicMap[tag] = (topicMap[tag] || 0) + 1;
      });
    });

    // Problems per day (last 14 days)
    const [perDayRows] = await db.query(
      `SELECT DATE(date_solved) AS day, COUNT(*) AS count
       FROM problems
       WHERE user_id = ? AND date_solved >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
       GROUP BY DATE(date_solved)
       ORDER BY day ASC`,
      [user.id]
    );

    // Build last 14 days labels
    const last14 = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last14.push(d.toISOString().slice(0, 10));
    }
    const perDayMap = {};
    perDayRows.forEach(r => { perDayMap[r.day.toISOString().slice(0, 10)] = r.count; });
    const perDayData = last14.map(d => perDayMap[d] || 0);

    // Streak calculation
    const [allDays] = await db.query(
      `SELECT DISTINCT DATE(date_solved) AS day
       FROM problems WHERE user_id = ?
       ORDER BY day DESC`,
      [user.id]
    );

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    let lastSolvedDate = null;

    if (allDays.length > 0) {
      lastSolvedDate = new Date(allDays[0].day).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
      });

      // Sort ascending for longest streak
      const days = allDays.map(r => new Date(r.day).toISOString().slice(0, 10)).reverse();
      tempStreak = 1;
      for (let i = 1; i < days.length; i++) {
        const prev = new Date(days[i - 1]);
        const curr = new Date(days[i]);
        const diff = (curr - prev) / (1000 * 60 * 60 * 24);
        if (diff === 1) {
          tempStreak++;
          if (tempStreak > longestStreak) longestStreak = tempStreak;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
      longestStreak = Math.max(longestStreak, tempStreak);

      // Current streak (from today backward)
      const today = new Date().toISOString().slice(0, 10);
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      const sortedDesc = [...days].reverse();

      if (sortedDesc[0] === today || sortedDesc[0] === yesterday) {
        currentStreak = 1;
        for (let i = 1; i < sortedDesc.length; i++) {
          const prev = new Date(sortedDesc[i - 1]);
          const curr = new Date(sortedDesc[i]);
          const diff = (prev - curr) / (1000 * 60 * 60 * 24);
          if (diff === 1) currentStreak++;
          else break;
        }
      }
    }

    // Heatmap: last 52 weeks (364 days)
    const [heatmapRows] = await db.query(
      `SELECT DATE(date_solved) AS day, COUNT(*) AS count
       FROM problems
       WHERE user_id = ? AND date_solved >= DATE_SUB(CURDATE(), INTERVAL 364 DAY)
       GROUP BY DATE(date_solved)`,
      [user.id]
    );
    const heatmapMap = {};
    heatmapRows.forEach(r => { heatmapMap[r.day.toISOString().slice(0, 10)] = r.count; });

    const heatmapData = [];
    for (let i = 363; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      heatmapData.push({ date: key, count: heatmapMap[key] || 0 });
    }

    // Recent 5 problems
    const [recentProblems] = await db.query(
      `SELECT * FROM problems WHERE user_id = ? ORDER BY date_solved DESC LIMIT 5`,
      [user.id]
    );

    res.render('dashboard', {
      title: 'Dashboard - AlgoJournal',
      user,
      total,
      currentStreak,
      longestStreak,
      lastSolvedDate: lastSolvedDate || 'N/A',
      difficultyMap,
      topicMap,
      perDayLabels: JSON.stringify(last14),
      perDayData: JSON.stringify(perDayData),
      topicLabels: JSON.stringify(Object.keys(topicMap)),
      topicValues: JSON.stringify(Object.values(topicMap)),
      difficultyLabels: JSON.stringify(Object.keys(difficultyMap)),
      difficultyValues: JSON.stringify(Object.values(difficultyMap)),
      heatmapData,
      recentProblems
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load dashboard.' });
  }
};

module.exports = { getDashboard };
