
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getBusiness,
  saveBusiness,
} = require("../controllers/businessController");

router.use(authMiddleware);

router.get("/", getBusiness);
router.put("/", saveBusiness);

module.exports = router;
