import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Video } from "../models/video.model.js";
import { User } from "../models/user.model.js";
import { Like } from "../models/like.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import mongoose from "mongoose";
import { redisCatch } from "../utils/redisCatch.js";
import { invalidateCache } from "../utils/invalidateCache.js";

const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortType = "desc",
        query = "",
        userId = ""
    } = req.query;

    const cacheKey = `videos:list:${JSON.stringify({
        page,
        limit,
        sortBy,
        sortType,
        query,
        userId
    })}`;

    const data = await redisCatch(
        cacheKey,
        async () => {
            const matchStage = {};

            if (query) {
                matchStage.$or = [
                    { title: { $regex: query, $options: "i" } },
                    { description: { $regex: query, $options: "i" } }
                ];
            }

            if (userId) {
                if (!mongoose.isValidObjectId(userId)) {
                    throw new ApiError(400, "Invalid user ID");
                }

                matchStage.owner = new mongoose.Types.ObjectId(userId);
            }

            const sortStage = {};
            sortStage[sortBy] = sortType === "asc" ? 1 : -1;

            const skip = (Number(page) - 1) * Number(limit);

            const result = await Video.aggregate([
                {
                    $match: matchStage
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
                                    username: 1,
                                    fullName: 1,
                                    avatar: 1
                                }
                            }
                        ]
                    }
                },
                {
                    $unwind: {
                        path: "$owner",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $facet: {
                        videos: [
                            { $sort: sortStage },
                            { $skip: skip },
                            { $limit: Number(limit) }
                        ],
                        totalCount: [
                            { $count: "count" }
                        ]
                    }
                }
            ]);

            const videos = result[0]?.videos || [];
            const total = result[0]?.totalCount[0]?.count || 0;

            return {
                videos,
                page: Number(page),
                totalPages: Math.ceil(total / Number(limit)),
                totalResults: total
            };
        },
        300
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            data,
            "Videos fetched successfully"
        )
    );
});


const publishAVideo = asyncHandler(async (req,res)=>{
        const {title, description} = req.body
        const VideoLocalPath = req.files?.videoFile?.[0]?.path;
        const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path; 
        console.log(VideoLocalPath);
        if(!title || !description || !VideoLocalPath || !thumbnailLocalPath){
            throw new ApiError(402, "All Values are required for posting a video")
        }

        const videoFile = await uploadOnCloudinary(VideoLocalPath);
        const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);    
        
        if(!videoFile.url || !thumbnail.url){
            throw new ApiError(403, "Files havent been uploaded to clodinary")
        }
        const video = await Video.create({
            videoFile: videoFile.url,
            thumbnail: thumbnail.url,
            title,
            description,
            duration : videoFile?.duration,
            owner: req.user._id,    
        })

        
        return res
        .status(200)
        .json( new ApiResponse(200,video, "Video published successfully"));
}) 

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    if (!mongoose.isValidObjectId(videoId)) throw new ApiError(400, "Invalid video id");

    const video = await Video.findById(videoId).populate("owner", "username fullName avatar");
    if (!video) throw new ApiError(404, "Video not found");

    // add to history (most recent last), and count a view once per user
    const user = await User.findById(req.user._id);
    const alreadyWatched = user.watchHistory.some((id) => id.equals(videoId));

    user.watchHistory = user.watchHistory.filter((id) => !id.equals(videoId));
    user.watchHistory.push(videoId);
    await user.save({ validateBeforeSave: false });

    if (!alreadyWatched) {
        video.views += 1;
        await video.save({ validateBeforeSave: false });
    }

    const [likesCount, liked] = await Promise.all([
        Like.countDocuments({ video: videoId }),
        Like.exists({ video: videoId, likedBy: req.user._id }),
    ]);

    return res.status(200).json(
        new ApiResponse(200, { ...video.toObject(), likesCount, isLiked: !!liked }, "Video fetched successfully")
    );

});

const deleteVideo = asyncHandler(async (req,res)=>{
        
    const video = req.resource
    await video.deleteOne();
    return res
    .status(201)
    .json(new ApiResponse(201,video,"Video deleted succesfully"));
})

const updateVideo = asyncHandler(async (req,res)=>{
        const newThumbnailPath = req.file?.path
        
        if(!newThumbnailPath){
            throw new ApiError(402,"New thumbnail is provided")
        }

        
        const newthumbnail = await uploadOnCloudinary(newThumbnailPath);

        if(!newthumbnail.url){
            throw new ApiError(403,"Cannot be uploaded to clodinary")
        }

        
        const video = req.resource

        video.thumbnail = newthumbnail.url;
        await video.save({validateBeforeSave : false})
        
        return res
        .status(201)
        .json(new ApiResponse(201,video,"Video fetched succesfully"));
})

const togglePublishStatus = asyncHandler(async (req,res)=>{
        
        const video = req.resouce
        video.isPublished = !video.isPublished;
        await video.save({validateBeforeSave : false});

        return res
        .status(202)
        .json(new ApiResponse(202,video,"Video toggled succesfully"));

})
    export {
        getAllVideos,
        publishAVideo,
        getVideoById,
        deleteVideo,
        updateVideo,
        togglePublishStatus

    }