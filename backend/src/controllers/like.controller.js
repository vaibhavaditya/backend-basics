
import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { redisCatch } from "../utils/redisCatch.js";
import { redisClient } from "../db/redis.js";


const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(403, "Invalid video ID");
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: userId
    });

    if (existingLike) {
        await existingLike.deleteOne();

        await redisClient.del(`user:${userId}:liked-videos`);

        return res.status(200).json(
            new ApiResponse(200, {}, "Video unliked")
        );
    }

    await Like.create({
        video: videoId,
        likedBy: userId
    });

    await redisClient.del(`user:${userId}:liked-videos`);

    return res.status(201).json(
        new ApiResponse(201, {}, "Video liked")
    );
});


const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(commentId)) {
        throw new ApiError(403, "Invalid comment ID");
    }

    const existingLike = await Like.findOne({
        comment: commentId,
        likedBy: userId
    });

    if (existingLike) {
        await existingLike.deleteOne();

        return res.status(200).json(
            new ApiResponse(200, {}, "Comment unliked")
        );
    }

    await Like.create({
        comment: commentId,
        likedBy: userId
    });

    return res.status(201).json(
        new ApiResponse(201, {}, "Comment liked")
    );
});


const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(403, "Invalid tweet ID");
    }

    const existingLike = await Like.findOne({
        tweet: tweetId,
        likedBy: userId
    });

    if (existingLike) {
        await existingLike.deleteOne();

        return res.status(200).json(
            new ApiResponse(200, {}, "Tweet unliked")
        );
    }

    await Like.create({
        tweet: tweetId,
        likedBy: userId
    });

    return res.status(201).json(
        new ApiResponse(201, {}, "Tweet liked")
    );
});


const getLikedVideos = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    const videos = await redisCatch(
        `user:${userId}:liked-videos`,
        async () => {

            const likes = await Like.find({
                likedBy: userId,
                video: { $ne: null },
            })
                .sort({ createdAt: -1 })
                .populate({
                    path: "video",
                    populate: {
                        path: "owner",
                        select: "username fullName avatar"
                    },
                });

            return likes
                .map((like) => like.video)
                .filter(Boolean);
        },
        600
    );

    return res.status(200).json(
        new ApiResponse(200, videos, "Videos liked by user")
    );
});


export {
    toggleCommentLike,
    toggleVideoLike,
    toggleTweetLike,
    getLikedVideos
};
