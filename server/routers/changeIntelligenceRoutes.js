
const express = require("express");
const router = express.Router();

const {
    getRepositoryChanges
} = require("../controllers/changeIntelligenceController");

router.get("/:id", getRepositoryChanges);

module.exports = router;
