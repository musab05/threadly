import User from '../models/User.js';
import Post from '../models/Post.js';
import Job from '../models/Job.js';
import mongoose from 'mongoose';

class AnalyticsService {
  // 1. Real-time Analytics Dashboard
  async getUserEngagementMetrics(userId) {
    const metrics = await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: "posts",
          localField: "_id",
          foreignField: "user",
          as: "userPosts"
        }
      },
      {
        $lookup: {
          from: "jobs",
          localField: "_id",
          foreignField: "applicants",
          as: "appliedJobs"
        }
      },
      {
        $addFields: {
          totalPosts: { $size: "$userPosts" },
          totalConnections: { $size: "$connections" },
          totalApplications: { $size: "$appliedJobs" },
          avgPostEngagement: {
            $avg: {
              $map: {
                input: "$userPosts",
                as: "post",
                in: { $add: [{ $size: "$$post.likes" }, { $size: "$$post.comments" }] }
              }
            }
          },
          engagementScore: {
            $add: [
              { $multiply: [{ $size: "$connections" }, 0.3] },
              { $multiply: [{ $size: "$userPosts" }, 0.4] },
              { $multiply: [{ $size: "$appliedJobs" }, 0.3] }
            ]
          }
        }
      }
    ]);
    return metrics[0] || {};
  }

  async getPostPerformanceAnalytics(userId) {
    return await Post.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $addFields: {
          engagementRate: {
            $add: [{ $size: "$likes" }, { $size: "$comments" }]
          },
          ageInDays: {
            $divide: [{ $subtract: [new Date(), "$createdAt"] }, 86400000]
          }
        }
      },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          avgEngagement: { $avg: "$engagementRate" },
          maxEngagement: { $max: "$engagementRate" },
          recentPosts: { $sum: { $cond: [{ $lte: ["$ageInDays", 7] }, 1, 0] } }
        }
      }
    ]);
  }

  async getNetworkGrowthTracking(userId) {
    return await User.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(userId) } },
      {
        $addFields: {
          networkSize: { $size: "$connections" },
          growthRate: {
            $multiply: [
              { $divide: [{ $size: "$connections" }, { $max: [{ $divide: [{ $subtract: [new Date(), "$createdAt"] }, 86400000] }, 1] }] },
              7
            ]
          }
        }
      },
      {
        $project: {
          networkSize: 1,
          weeklyGrowthRate: "$growthRate",
          accountAge: { $divide: [{ $subtract: [new Date(), "$createdAt"] }, 86400000] }
        }
      }
    ]);
  }

  async getJobApplicationSuccessRates(userId) {
    return await Job.aggregate([
      { $match: { applicants: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalApplications: { $sum: 1 },
          activeJobs: { $sum: { $cond: ["$isActive", 1, 0] } },
          avgSalary: { $avg: "$salary" },
          successRate: { $multiply: [{ $divide: ["$activeJobs", "$totalApplications"] }, 100] }
        }
      }
    ]);
  }

  // 2. Content Recommendation Engine
  async getPersonalizedFeed(userId, limit = 20) {
    const user = await User.findById(userId);
    return await Post.aggregate([
      {
        $addFields: {
          relevanceScore: {
            $add: [
              // Author connection bonus
              { $cond: [{ $in: ["$user", user.connections || []] }, 0.4, 0] },
              // Engagement score
              { $multiply: [{ $add: [{ $size: "$likes" }, { $size: "$comments" }] }, 0.01] },
              // Recency bonus
              { $multiply: [{ $divide: [86400000, { $subtract: [new Date(), "$createdAt"] }] }, 0.3] }
            ]
          }
        }
      },
      { $sort: { relevanceScore: -1, createdAt: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "authorInfo"
        }
      }
    ]);
  }

  async getTrendingPosts(limit = 10) {
    return await Post.aggregate([
      {
        $addFields: {
          trendingScore: {
            $multiply: [
              { $add: [{ $size: "$likes" }, { $multiply: [{ $size: "$comments" }, 2] }] },
              { $divide: [86400000, { $add: [{ $subtract: [new Date(), "$createdAt"] }, 3600000] }] }
            ]
          }
        }
      },
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $sort: { trendingScore: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "authorInfo"
        }
      }
    ]);
  }

  async getSimilarContentSuggestions(postId, limit = 5) {
    const post = await Post.findById(postId);
    return await Post.aggregate([
      { $match: { _id: { $ne: new mongoose.Types.ObjectId(postId) } } },
      {
        $addFields: {
          similarityScore: {
            $add: [
              // Same author bonus
              { $cond: [{ $eq: ["$user", post.user] }, 0.3, 0] },
              // Content length similarity
              { $subtract: [1, { $abs: { $subtract: [{ $strLenCP: "$content" }, { $strLenCP: post.content }] } }] }
            ]
          }
        }
      },
      { $sort: { similarityScore: -1 } },
      { $limit: limit }
    ]);
  }

  async getUserInterestProfiling(userId) {
    return await Post.aggregate([
      {
        $match: {
          $or: [
            { user: new mongoose.Types.ObjectId(userId) },
            { likes: new mongoose.Types.ObjectId(userId) },
            { "comments.user": new mongoose.Types.ObjectId(userId) }
          ]
        }
      },
      {
        $group: {
          _id: null,
          avgContentLength: { $avg: { $strLenCP: "$content" } },
          totalInteractions: { $sum: 1 },
          preferredPostTypes: { $push: "$type" }
        }
      }
    ]);
  }

  // 3. Predictive Analytics
  async predictJobApplicationSuccess(userId, jobId) {
    const user = await User.findById(userId);
    const job = await Job.findById(jobId);
    
    const prediction = await Job.aggregate([
      { $match: { _id: new mongoose.Types.ObjectId(jobId) } },
      {
        $addFields: {
          skillMatchScore: {
            $divide: [
              { $size: { $setIntersection: ["$requiredSkills", user.skills || []] } },
              { $max: [{ $size: "$requiredSkills" }, 1] }
            ]
          },
          experienceMatch: { $cond: [{ $eq: ["$experienceLevel", user.experienceLevel] }, 0.3, 0] },
          locationMatch: { $cond: [{ $eq: ["$location", user.location] }, 0.2, 0] },
          successProbability: {
            $multiply: [
              { $add: ["$skillMatchScore", "$experienceMatch", "$locationMatch"] },
              100
            ]
          }
        }
      }
    ]);
    
    return prediction[0] || { successProbability: 0 };
  }

  async predictSalary(skills, experience, location) {
    return await Job.aggregate([
      {
        $match: {
          requiredSkills: { $in: skills },
          location: location
        }
      },
      {
        $group: {
          _id: null,
          avgSalary: { $avg: "$salary" },
          minSalary: { $min: "$salary" },
          maxSalary: { $max: "$salary" },
          jobCount: { $sum: 1 }
        }
      },
      {
        $addFields: {
          predictedSalary: {
            $multiply: [
              "$avgSalary",
              { $add: [1, { $multiply: [experience, 0.05] }] }
            ]
          }
        }
      }
    ]);
  }

  async getCareerPathRecommendations(userId) {
    const user = await User.findById(userId);
    return await Job.aggregate([
      {
        $match: {
          requiredSkills: { $in: user.skills || [] }
        }
      },
      {
        $group: {
          _id: "$title",
          avgSalary: { $avg: "$salary" },
          jobCount: { $sum: 1 },
          requiredSkills: { $addToSet: "$requiredSkills" }
        }
      },
      {
        $addFields: {
          careerScore: {
            $add: [
              { $multiply: ["$avgSalary", 0.0001] },
              { $multiply: ["$jobCount", 0.1] }
            ]
          }
        }
      },
      { $sort: { careerScore: -1 } },
      { $limit: 10 }
    ]);
  }

  async predictConnectionAcceptance(userId, targetUserId) {
    const user = await User.findById(userId);
    const target = await User.findById(targetUserId);
    
    const mutualConnections = user.connections?.filter(conn => 
      target.connections?.includes(conn)
    ).length || 0;
    
    const skillSimilarity = user.skills?.filter(skill => 
      target.skills?.includes(skill)
    ).length || 0;
    
    const acceptanceProbability = Math.min(
      (mutualConnections * 0.3 + skillSimilarity * 0.2 + 0.1) * 100,
      95
    );
    
    return { acceptanceProbability };
  }

  // 6. Time Series Analytics
  async getUserActivityPatterns(userId) {
    return await Post.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: {
            hour: { $hour: "$createdAt" },
            dayOfWeek: { $dayOfWeek: "$createdAt" }
          },
          postCount: { $sum: 1 }
        }
      },
      { $sort: { "_id.dayOfWeek": 1, "_id.hour": 1 } }
    ]);
  }

  async getPeakEngagementTimes() {
    return await Post.aggregate([
      {
        $addFields: {
          hour: { $hour: "$createdAt" },
          engagement: { $add: [{ $size: "$likes" }, { $size: "$comments" }] }
        }
      },
      {
        $group: {
          _id: "$hour",
          avgEngagement: { $avg: "$engagement" },
          totalPosts: { $sum: 1 }
        }
      },
      { $sort: { avgEngagement: -1 } }
    ]);
  }

  async getSeasonalJobTrends() {
    return await Job.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          jobCount: { $sum: 1 },
          avgSalary: { $avg: "$salary" }
        }
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } }
    ]);
  }

  async getGrowthForecasting() {
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          newUsers: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $group: {
          _id: null,
          monthlyGrowth: { $push: "$newUsers" },
          avgGrowth: { $avg: "$newUsers" }
        }
      }
    ]);

    const postGrowth = await Post.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" }
          },
          newPosts: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      {
        $group: {
          _id: null,
          monthlyPosts: { $push: "$newPosts" },
          avgPosts: { $avg: "$newPosts" }
        }
      }
    ]);

    return { userGrowth: userGrowth[0], postGrowth: postGrowth[0] };
  }
}

export default new AnalyticsService();