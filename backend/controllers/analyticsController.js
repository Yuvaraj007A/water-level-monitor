const Log = require('../models/Log');
const Tank = require('../models/Tank');
const mongoose = require('mongoose');

// Helper to get tank by user or validate ownership if a tankId is provided
const getValidatedTankId = async (userId, queryTankId) => {
    if (queryTankId) {
        // Prevent CastError if queryTankId is not a valid ObjectId
        if (!mongoose.Types.ObjectId.isValid(queryTankId)) {
            return null;
        }
        const tank = await Tank.findOne({ _id: queryTankId, userId });
        return tank ? tank._id : null;
    }
    const tank = await Tank.findOne({ userId });
    return tank ? tank._id : null;
};

// @desc    Get daily analytics
// @route   GET /api/analytics/daily
// @access  Private
const getDailyAnalytics = async (req, res) => {
    try {
        const tankId = await getValidatedTankId(req.user._id, req.query.tankId);
        if (!tankId) return res.status(404).json({ message: 'Tank not found or access denied' });

        // Last 24 hours logs
        const start = new Date(new Date().getTime() - 24 * 60 * 60 * 1000);
        const logs = await Log.find({ tankId, timestamp: { $gte: start } }).sort({ timestamp: 1 });

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get weekly analytics
// @route   GET /api/analytics/weekly
// @access  Private
const getWeeklyAnalytics = async (req, res) => {
    try {
        const tankId = await getValidatedTankId(req.user._id, req.query.tankId);
        if (!tankId) return res.status(404).json({ message: 'Tank not found or access denied' });

        // Grouping by day for the last 7 days
        const start = new Date(new Date().setDate(new Date().getDate() - 7));

        // Aggregation pipeline to get average water level per day and motor ON count
        const stats = await Log.aggregate([
            { $match: { tankId, timestamp: { $gte: start } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
                    averageLevel: { $avg: "$level" },
                    logsCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get monthly analytics
// @route   GET /api/analytics/monthly
// @access  Private
const getMonthlyAnalytics = async (req, res) => {
    try {
        const tankId = await getValidatedTankId(req.user._id, req.query.tankId);
        if (!tankId) return res.status(404).json({ message: 'Tank not found or access denied' });

        // Last 30 days
        const start = new Date(new Date().setDate(new Date().getDate() - 30));

        // Aggregation pipeline to get average daily levels for 30 days
        const stats = await Log.aggregate([
            { $match: { tankId, timestamp: { $gte: start } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
                    averageLevel: { $avg: "$level" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDailyAnalytics, getWeeklyAnalytics, getMonthlyAnalytics };
