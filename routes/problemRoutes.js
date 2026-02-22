// routes/problemRoutes.js
const express = require('express');
const router = express.Router();
const {
  getAddProblem,
  postAddProblem,
  getProblems,
  getProblemDetail,
  leetcodeAutofill
} = require('../controllers/problemController');

router.get('/add', getAddProblem);
router.post('/add', postAddProblem);
router.get('/problems', getProblems);
router.get('/problems/:id', getProblemDetail);
router.get('/api/leetcode-autofill', leetcodeAutofill);

module.exports = router;
