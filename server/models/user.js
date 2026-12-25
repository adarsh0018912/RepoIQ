
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 30
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            minlength: 8,
            select: false,
            required: function () {
                return !this.githubId;
            }
        },

        githubId: {
            type: String,
            unique: true,
            sparse: true
        },

        githubUsername: {
            type: String,
            trim: true
        },

        avatarUrl: {
            type: String
        },

        authProvider: {
            type: String,
            enum: ["local", "github"],
            default: "local"
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
