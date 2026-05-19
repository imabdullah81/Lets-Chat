const express = require("express");
const router = express.Router();
const {
  toggleFavorite,
  getMyFavorites,
  checkFavorite
} = require("../controllers/favorite.controller");
const { protect } = require("../middleware/auth.middleware");

// All favorite routes are protected
router.use(protect);

router.post("/toggle", toggleFavorite);
router.get("/", getMyFavorites);
router.get("/check/:type/:id", checkFavorite);

module.exports = router;
