import User from '../models/User.js';
import Job from '../models/Job.js';

class RecommendationService {
  // Content-based filtering using user skills and job requirements
  async getJobRecommendations(userId, limit = 10) {
    try {
      const user = await User.findById(userId);
      if (!user) return [];

      const userSkills = user.skills || [];
      
      // MongoDB aggregation pipeline for ML-based recommendations
      const recommendations = await Job.aggregate([
        {
          $match: {
            isActive: true,
            applicants: { $ne: userId } // Exclude already applied jobs
          }
        },
        {
          $addFields: {
            // Calculate skill match score (0-1)
            skillMatchScore: {
              $cond: {
                if: { $eq: [{ $size: "$requiredSkills" }, 0] },
                then: 0,
                else: {
                  $divide: [
                    {
                      $size: {
                        $setIntersection: ["$requiredSkills", userSkills]
                      }
                    },
                    { $size: "$requiredSkills" }
                  ]
                }
              }
            },
            // Experience level matching
            experienceMatch: {
              $cond: {
                if: { $eq: ["$experienceLevel", user.experienceLevel] },
                then: 0.3,
                else: 0
              }
            },
            // Location preference (if available)
            locationMatch: {
              $cond: {
                if: { $eq: ["$location", user.location] },
                then: 0.2,
                else: 0
              }
            }
          }
        },
        {
          $addFields: {
            // Combined recommendation score
            recommendationScore: {
              $add: [
                { $multiply: ["$skillMatchScore", 0.5] },
                "$experienceMatch",
                "$locationMatch"
              ]
            }
          }
        },
        {
          $match: {
            recommendationScore: { $gt: 0.1 } // Minimum threshold
          }
        },
        {
          $sort: { recommendationScore: -1, createdAt: -1 }
        },
        {
          $limit: limit
        },
        {
          $lookup: {
            from: "users",
            localField: "company",
            foreignField: "_id",
            as: "companyInfo"
          }
        }
      ]);

      return recommendations;
    } catch (error) {
      console.error('Recommendation error:', error);
      return [];
    }
  }

  // User similarity analysis for connection suggestions
  async getConnectionSuggestions(userId, limit = 5) {
    try {
      const user = await User.findById(userId);
      if (!user) return [];

      const suggestions = await User.aggregate([
        {
          $match: {
            _id: { $ne: userId },
            connections: { $ne: userId }
          }
        },
        {
          $addFields: {
            // Calculate similarity score based on skills and industry
            similarityScore: {
              $add: [
                // Skill similarity (Jaccard coefficient)
                {
                  $cond: {
                    if: { $eq: [{ $size: "$skills" }, 0] },
                    then: 0,
                    else: {
                      $divide: [
                        {
                          $size: {
                            $setIntersection: ["$skills", user.skills || []]
                          }
                        },
                        {
                          $size: {
                            $setUnion: ["$skills", user.skills || []]
                          }
                        }
                      ]
                    }
                  }
                },
                // Industry match
                {
                  $cond: {
                    if: { $eq: ["$industry", user.industry] },
                    then: 0.3,
                    else: 0
                  }
                }
              ]
            }
          }
        },
        {
          $match: {
            similarityScore: { $gt: 0.2 }
          }
        },
        {
          $sort: { similarityScore: -1 }
        },
        {
          $limit: limit
        }
      ]);

      return suggestions;
    } catch (error) {
      console.error('Connection suggestion error:', error);
      return [];
    }
  }

  // Analytics: User engagement scoring
  async calculateUserEngagementScore(userId) {
    try {
      const analytics = await User.aggregate([
        {
          $match: { _id: userId }
        },
        {
          $lookup: {
            from: "posts",
            localField: "_id",
            foreignField: "author",
            as: "userPosts"
          }
        },
        {
          $addFields: {
            engagementScore: {
              $add: [
                { $multiply: [{ $size: "$connections" }, 0.1] },
                { $multiply: [{ $size: "$userPosts" }, 0.3] },
                { $multiply: [{ $size: "$skills" }, 0.05] }
              ]
            }
          }
        }
      ]);

      return analytics[0]?.engagementScore || 0;
    } catch (error) {
      console.error('Engagement calculation error:', error);
      return 0;
    }
  }
}

export default new RecommendationService();