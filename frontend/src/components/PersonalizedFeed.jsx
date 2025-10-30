import { useState, useEffect } from 'react';
import axios from 'axios';
import Masonry from 'react-masonry-css';
import PostModal from './PostModal';
import { Sparkles, TrendingUp } from 'lucide-react';
import { getSession } from '../utils/Session';
import { useNavigate } from 'react-router-dom';

const PersonalizedFeed = () => {
  const navigate = useNavigate();
  const [feed, setFeed] = useState([]);
  const [trending, setTrending] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    const checkProfileMenuState = () => {
      setProfileMenuOpen(!!window.profileMenuOpen);
    };

    checkProfileMenuState();
    const interval = setInterval(checkProfileMenuState, 100);

    return () => {
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    fetchPersonalizedContent();
  }, []);

  const fetchPersonalizedContent = async () => {
    try {
      const token = getSession('token');
      const headers = { Authorization: `Bearer ${token}` };
      const baseURL = import.meta.env.VITE_API_URL;

      const [personalizedFeed, trendingPosts] = await Promise.all([
        axios.get(`${baseURL}/analytics/feed/personalized?limit=20`, { headers }),
        axios.get(`${baseURL}/analytics/posts/trending?limit=10`)
      ]);

      setFeed(personalizedFeed.data.posts);
      setTrending(trendingPosts.data.posts);
    } catch (error) {
      console.error('Feed fetch failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const breakpointColumnsObj = {
    default: 3,
    1100: 2,
    768: 2,
    640: 1,
  };

  const stripHtml = html => {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const getExcerpt = (post, minLen = 80, maxLen = 220) => {
    let text = '';
    const content = post.content;
    if (!content) return '';

    if (typeof content === 'string') {
      text = stripHtml(content);
    } else {
      try {
        text = stripHtml(String(content));
      } catch {
        text = '';
      }
    }

    if (!text) return '';
    if (text.length <= minLen) return text;

    const cut = text.lastIndexOf(' ', maxLen);
    const end = cut > Math.floor(maxLen * 0.6) ? cut : maxLen;
    return text.slice(0, end).trim() + '...';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading personalized feed...</p>
        </div>
      </div>
    );
  }

  const allPosts = [...trending.map(p => ({...p, isTrending: true})), ...feed];

  return (
    <main className={`flex-1 ml-1 md:ml-2 lg:ml-2 mr-2 md:mr-4 lg:mr-8 p-2 md:p-3 lg:p-6 ${profileMenuOpen ? 'relative -z-10' : 'relative z-10'}`}>
      {/* Header */}
      <div className="mb-4 md:mb-6">
        <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mb-2 flex items-center gap-2 md:gap-3">
          <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-purple-400" />
          Smart Feed
        </h1>
        <p className="text-neutral-400 text-sm md:text-base">AI-powered personalized content recommendations.</p>
      </div>

      {allPosts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-neutral-400">No personalized content available</p>
        </div>
      ) : (
        <Masonry
          breakpointCols={breakpointColumnsObj}
          className="flex gap-2 md:gap-3 lg:gap-6"
          columnClassName="space-y-2 md:space-y-3 lg:space-y-6"
        >
          {allPosts.map((post, i) => {
            const excerpt = getExcerpt(post);
            const hasImage = !!post.banner;
            const author = post.authorInfo?.[0] || post.user;

            return (
              <div
                key={post._id || i}
                onClick={() => setSelectedPost(post)}
                className="bg-neutral-900 hover:bg-neutral-800 transition rounded-lg overflow-hidden cursor-pointer shadow-lg relative"
              >
                {/* Trending/Relevance Badge */}
                {post.isTrending ? (
                  <div className="absolute top-2 right-2 z-10">
                    <span className="bg-red-500/90 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      Trending
                    </span>
                  </div>
                ) : (
                  <div className="absolute top-2 right-2 z-10">
                    <span className="bg-purple-500/90 text-white text-xs px-2 py-1 rounded-full">
                      {Math.round((post.relevanceScore || 0) * 100)}% match
                    </span>
                  </div>
                )}

                {hasImage && (
                  <img
                    src={post.banner}
                    alt={author?.name || 'banner'}
                    className="w-full object-cover"
                    style={{ maxHeight: '350px' }}
                  />
                )}

                <div className="p-2 md:p-3 lg:p-4">
                  <div className="flex items-center gap-2 md:gap-2 lg:gap-3 mb-2 md:mb-2 lg:mb-3">
                    <img
                      src={author?.profilePicture || '/default-avatar.png'}
                      alt={author?.name}
                      className="w-7 h-7 md:w-8 md:h-8 lg:w-10 lg:h-10 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                      onError={(e) => e.target.src = '/default-avatar.png'}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (author?.username) {
                          navigate(`/profile/${author.username}`);
                        }
                      }}
                    />
                    <div>
                      <p 
                        className="font-semibold text-xs md:text-sm lg:text-base cursor-pointer hover:text-blue-400 transition-colors"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (author?.username) {
                            navigate(`/profile/${author.username}`);
                          }
                        }}
                      >
                        {author?.name || 'Anonymous'}
                      </p>
                      <p className="text-xs md:text-xs text-neutral-400">
                        {author?.headline || 'Professional'}
                      </p>
                    </div>
                  </div>

                  {excerpt ? (
                    <p className="text-xs md:text-xs lg:text-sm text-neutral-300 whitespace-pre-line">
                      {excerpt}
                    </p>
                  ) : (
                    <p className="text-xs md:text-xs lg:text-sm text-neutral-500">
                      No preview available
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </Masonry>
      )}

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </main>
  );
};

export default PersonalizedFeed;