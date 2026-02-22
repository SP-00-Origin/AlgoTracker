// controllers/problemController.js
const db = require('../config/db');
const leetcodeMock = require('../data/leetcodeMock');

// GET /add
const getAddProblem = (req, res) => {
  res.render('addProblem', { title: 'Add Problem - AlgoJournal', prefill: null, error: null });
};

// POST /add
const postAddProblem = async (req, res) => {
  try {
    const {
      platform,
      problem_number,
      title: manualTitle,
      difficulty: manualDifficulty,
      topics: manualTopics,
      link: manualLink,
      time_taken,
      confidence,
      notes
    } = req.body;

    let title = manualTitle || '';
    let difficulty = manualDifficulty || '';
    let topics = manualTopics || '';
    let link = manualLink || '';

    // Auto-fill from mock if LeetCode + number provided
    if (platform === 'LeetCode' && problem_number) {
      const num = parseInt(problem_number, 10);
      const mock = leetcodeMock.find(p => p.id === num);
      if (mock) {
        title = title || mock.title;
        difficulty = difficulty || mock.difficulty;
        topics = topics || mock.topics.join(', ');
        link = link || `https://leetcode.com/problems/${mock.slug}/`;
      }
    }

    if (!title) title = `Problem #${problem_number || 'Unknown'}`;

    await db.query(
      `INSERT INTO problems (user_id, title, platform, problem_number, link, difficulty, topics, time_taken, confidence, notes)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, platform, problem_number || null, link || null, difficulty || null, topics || null,
       time_taken ? parseInt(time_taken) : null, confidence || null, notes || null]
    );

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to save problem.' });
  }
};

// GET /problems
const getProblems = async (req, res) => {
  try {
    const { difficulty, platform, topic, sort } = req.query;

    let query = 'SELECT * FROM problems WHERE user_id = 1';
    const params = [];

    if (difficulty) {
      query += ' AND difficulty = ?';
      params.push(difficulty);
    }
    if (platform) {
      query += ' AND platform = ?';
      params.push(platform);
    }
    if (topic) {
      query += ' AND FIND_IN_SET(?, REPLACE(topics, ", ", ","))';
      params.push(topic);
    }

    if (sort === 'hardest') {
      query += ' ORDER BY FIELD(difficulty, "Hard", "Medium", "Easy"), date_solved DESC';
    } else {
      query += ' ORDER BY date_solved DESC';
    }

    const [problems] = await db.query(query, params);

    // Get unique topics for filter dropdown
    const [topicRows] = await db.query(
      'SELECT topics FROM problems WHERE user_id = 1 AND topics IS NOT NULL AND topics != ""'
    );
    const allTopics = new Set();
    topicRows.forEach(r => {
      r.topics.split(',').map(t => t.trim()).filter(Boolean).forEach(t => allTopics.add(t));
    });

    res.render('problems', {
      title: 'Problems - AlgoJournal',
      problems,
      filters: { difficulty, platform, topic, sort },
      allTopics: [...allTopics].sort()
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load problems.' });
  }
};

// GET /problems/:id
const getProblemDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const [[problem]] = await db.query(
      'SELECT * FROM problems WHERE id = ? AND user_id = 1',
      [id]
    );

    if (!problem) {
      return res.status(404).render('404', { title: '404 - Not Found' });
    }

    res.render('problemDetail', { title: `${problem.title} - AlgoJournal`, problem });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load problem.' });
  }
};

// GET /api/leetcode-autofill (AJAX endpoint)
const leetcodeAutofill = (req, res) => {
  const num = parseInt(req.query.number, 10);
  const mock = leetcodeMock.find(p => p.id === num);
  if (mock) {
    res.json({
      found: true,
      title: mock.title,
      difficulty: mock.difficulty,
      topics: mock.topics.join(', '),
      link: `https://leetcode.com/problems/${mock.slug}/`
    });
  } else {
    res.json({ found: false });
  }
};

module.exports = { getAddProblem, postAddProblem, getProblems, getProblemDetail, leetcodeAutofill };
