const express = require('express');
const router = express.Router();
const { 
    getAllIssues, 
    getIssueById, 
    createIssue, 
    voteIssue, 
    updateIssueStatus, 
    getLeaderboard ,
    deleteIssue,
} = require('../controllers/issueController');
const verifyToken = require('../middleware/authMiddleware');



// 1. Public Routes (Anyone can see issues and leaderboard)
router.get('/', getAllIssues);
router.get('/community/leaderboard', getLeaderboard);
router.get('/:id', getIssueById);

// 2. Protected Routes (Must be logged in)
router.post('/', verifyToken, createIssue);
router.post('/:id/vote', verifyToken, voteIssue);
router.patch('/:id/status', verifyToken, updateIssueStatus);
router.delete('/:id', verifyToken, deleteIssue); // Add this

module.exports = router;