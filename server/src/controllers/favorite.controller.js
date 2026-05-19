const Favorite = require("../models/Favorite");

/**
 * @desc    Toggle favorite status for a listing or service
 * @route   POST /api/favorites/toggle
 * @access  Private
 */
exports.toggleFavorite = async (req, res, next) => {
  try {
    const { type, id } = req.body;

    if (!type || !id) {
      return res.status(400).json({ success: false, message: "Type and ID are required" });
    }

    if (!["listing", "service"].includes(type)) {
      return res.status(400).json({ success: false, message: "Invalid type. Must be 'listing' or 'service'" });
    }

    const query = { userId: req.user.id };
    if (type === "listing") {
      query.listingId = id;
    } else {
      query.serviceId = id;
    }

    const existingFavorite = await Favorite.findOne(query);

    if (existingFavorite) {
      // Remove from favorites
      await existingFavorite.deleteOne();
      return res.status(200).json({
        success: true,
        message: "Removed from favorites",
        isFavorited: false,
      });
    } else {
      // Add to favorites
      await Favorite.create(query);
      return res.status(201).json({
        success: true,
        message: "Added to favorites",
        isFavorited: true,
      });
    }
  } catch (error) {
    if (typeof next === 'function') next(error);
    else res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all favorites for the logged-in user
 * @route   GET /api/favorites
 * @access  Private
 */
exports.getMyFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ userId: req.user.id })
      .populate("listingId")
      .populate("serviceId")
      .sort("-createdAt");

    // Filter out favorites where the referenced item was deleted
    const validFavorites = favorites.filter(fav => fav.listingId || fav.serviceId);

    res.status(200).json({
      success: true,
      count: validFavorites.length,
      data: validFavorites,
    });
  } catch (error) {
    if (typeof next === 'function') next(error);
    else res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Check if a specific item is favorited by the user
 * @route   GET /api/favorites/check/:type/:id
 * @access  Private
 */
exports.checkFavorite = async (req, res, next) => {
  try {
    const { type, id } = req.params;

    if (!["listing", "service"].includes(type)) {
       return res.status(400).json({ success: false, message: "Invalid type." });
    }

    const query = { userId: req.user.id };
    if (type === "listing") {
      query.listingId = id;
    } else {
      query.serviceId = id;
    }

    const favorite = await Favorite.findOne(query);

    res.status(200).json({
      success: true,
      isFavorited: !!favorite,
    });
  } catch (error) {
    if (typeof next === 'function') next(error);
    else res.status(500).json({ success: false, message: error.message });
  }
}
