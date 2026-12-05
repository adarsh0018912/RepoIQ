
const express = require("express");
const router = express.Router();

const {
    getRepositoryArchitecture
} = require("../controllers/architectureController");

router.get("/:id", getRepositoryArchitecture);

module.exports = router;
