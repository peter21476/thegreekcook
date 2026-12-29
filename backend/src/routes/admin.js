const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { Op } = require('sequelize');
const { sequelize, User, Recipe, RecipeLike, RecipeLikeInternal, UserFavorite } = require('../models');

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user.isAdmin) {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get admin statistics
router.get('/stats', [auth, isAdmin], async (req, res) => {
  try {
    // Get total counts
    const totalRecipes = await Recipe.count();
    const totalUsers = await User.count();
    const pendingRecipes = await Recipe.count({ where: { status: 'pending' } });
    
    // Likes on our own recipes and on recipes from the web are kept apart
    const [ownLikes, webLikes] = await Promise.all([RecipeLikeInternal.count(), RecipeLike.count()]);

    const stats = {
      totalRecipes,
      totalUsers,
      totalLikes: ownLikes + webLikes,
      pendingRecipes
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
});

// Delete accounts. Administrators and anyone who has submitted a recipe are
// always kept, whatever ids are sent.
router.delete('/users', [auth, isAdmin], async (req, res) => {
  const { ids } = req.body;
  const isId = (id) => typeof id === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isId)) {
    return res.status(400).json({ message: 'Choose at least one account to delete.' });
  }

  try {
    const cooks = await Recipe.findAll({ attributes: ['submittedBy'], where: { submittedBy: ids }, group: ['submittedBy'] });
    const users = await User.findAll({
      attributes: ['id'],
      where: {
        id: { [Op.in]: ids, [Op.notIn]: cooks.map((recipe) => recipe.submittedBy) },
        isAdmin: { [Op.not]: true }
      }
    });
    const deleted = users.map((user) => user.id);

    await sequelize.transaction(async (transaction) => {
      const where = { userId: deleted };
      await UserFavorite.destroy({ where, transaction });
      await RecipeLike.destroy({ where, transaction });
      await RecipeLikeInternal.destroy({ where, transaction });
      await User.destroy({ where: { id: deleted }, transaction });
    });

    res.json({ deleted });
  } catch (error) {
    console.error('Error deleting users:', error);
    res.status(500).json({ message: 'Error deleting accounts' });
  }
});

module.exports = router;
