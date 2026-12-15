import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Comment } from "../models/comment.model.js";
import { Video } from "../models/video.model.js"
import mongoose from "mongoose";
import { redisCatch } from "../utils/redisCatch.js";

const getVideoComments = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    if (!mongoose.isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video id");
    }

    const comments = await redisCatch(
        `video:${videoId}:comments:user:${req.user._id}:page:${page}:limit:${limit}`,
        async () => {
            return await Comment.aggregate([
                {
                    $match: {
                        video: new mongoose.Types.ObjectId(videoId)
                    }
                },
                {
                    $lookup: {
                        from: "likes",
                        localField: "_id",
                        foreignField: "comment",
                        as: "likes"
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "owner",
                        foreignField: "_id",
                        as: "owner",
                        pipeline: [
                            {
                                $project: {
                                    _id: 1,
                                    fullName: 1,
                                    username: 1,
                                    avatar: 1
                                }
                            }
                        ]
                    }
                },
                {
                    $unwind: "$owner"
                },
                {
                    $addFields: {
                        likecount: {
                            $size: "$likes"
                        },
                        isLiked: {
                            $in: [req.user._id, "$likes.likedBy"]
                        }
                    }
                },
                {
                    $project: {
                        likes: 0
                    }
                },
                {
                    $sort: {
                        createdAt: -1
                    }
                },
                {
                    $skip: (Number(page) - 1) * Number(limit)
                },
                {
                    $limit: Number(limit)
                }
            ]);
        },
        300
    );

    return res.status(200).json(
        new ApiResponse(200, comments, "All the comments")
    );
});

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video

    const {videoId} = req.params;
    const {content} = req.body;
    if(!videoId){
        throw new ApiError(401,"Video id isnt mentioned")
    }
    else if(!content){
        throw new ApiError(401,"Cant post a comment without any data")
    }

    const videoFound = await Video.findById(videoId);
    if(!videoFound){
        throw new ApiError(403,"Video isnt available")
    }

    const comment = await Comment.create({
        content,
        video: videoFound._id,
        owner: req.user._id 
    })

    if(!comment){
        throw new ApiError(501,"Cant post thee comment please try again")
    }
    
    return res
    .status(201)
    .json(new ApiResponse(201,comment,"Comment posted successfully"))
    
})

const updateComment = asyncHandler(async (req, res) => {
    const { newContent } = req.body;

    const comment = req.resource;

    if (!newContent?.trim()) {
        throw new ApiError(400, "Comment cannot be empty");
    }

    comment.content = newContent;
    await comment.save({ validateBeforeSave: true });

    return res.status(200).json(
        new ApiResponse(200, comment, "Comment updated successfully")
    );
});

const deleteComment = asyncHandler(async (req, res) => {
    const comment = req.resource;

    await comment.deleteOne();

    return res.status(200).json(
        new ApiResponse(200, comment, "Comment deleted successfully")
    );
});
export {
    getVideoComments, 
    addComment, 
    updateComment,
    deleteComment
}
