import { Response } from 'express';
import Post from '../models/Post.js';
import { asyncHandler } from '../middleware/error.js';
import { AuthRequest } from '../middleware/auth.js';
import { Types } from 'mongoose';

export const createPost = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { title, content, tags, status } = req.body;

    // Validation
    if (!title || !content) {
      res.status(400).json({
        success: false,
        message: 'Please provide title and content',
      });
      return;
    }

    if (title.length < 5) {
      res.status(400).json({
        success: false,
        message: 'Title must be at least 5 characters',
      });
      return;
    }

    if (content.length < 10) {
      res.status(400).json({
        success: false,
        message: 'Content must be at least 10 characters',
      });
      return;
    }

    const post = await Post.create({
      title,
      content,
      author: req.userId,
      tags: tags || [],
      status: status || 'draft',
    });

    const populatedPost = await Post.findById(post._id).populate('author', 'name email');

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: populatedPost,
    });
  }
);

export const getPosts = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { page = 1, limit = 10, search, tag, author, status } = req.query;

    // Build filter
    const filter: any = { deletedAt: null };

    // Non-authenticated users only see published posts
    if (!req.userId) {
      filter.status = 'published';
    }

    // Authenticated users can filter by status, but only see their own drafts
    if (req.userId && status) {
      if (status === 'draft') {
        filter.author = req.userId;
        filter.status = 'draft';
      } else if (status === 'published') {
        filter.status = 'published';
      }
    } else if (req.userId && !status) {
      // Show own drafts and all published posts
      filter.$or = [
        { status: 'published' },
        { author: req.userId, status: 'draft' },
      ];
    }

    // Search in title or content
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by tag
    if (tag) {
      filter.tags = tag;
    }

    // Filter by author
    if (author) {
      filter.author = author;
    }

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 10));
    const skip = (pageNum - 1) * limitNum;

    const posts = await Post.find(filter)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Post.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: posts,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  }
);

export const getPostBySlug = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { slug } = req.params;

    const filter: any = { slug, deletedAt: null };

    // Non-authenticated users only see published posts
    if (!req.userId) {
      filter.status = 'published';
    } else {
      // Authenticated users can see published posts and their own drafts
      filter.$or = [
        { status: 'published' },
        { author: req.userId, status: 'draft' },
      ];
    }

    const post = await Post.findOne(filter).populate('author', 'name email');

    if (!post) {
      res.status(404).json({
        success: false,
        message: 'Post not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: post,
    });
  }
);

export const updatePost = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const { title, content, tags, status } = req.body;

    // Validate ID
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
      return;
    }

    // Find post
    const post = await Post.findOne({ _id: id, deletedAt: null });

    if (!post) {
      res.status(404).json({
        success: false,
        message: 'Post not found',
      });
      return;
    }

    // Check authorization
    if (post.author.toString() !== req.userId?.toString()) {
      res.status(403).json({
        success: false,
        message: 'You can only update your own posts',
      });
      return;
    }

    // Validation
    if (title && title.length < 5) {
      res.status(400).json({
        success: false,
        message: 'Title must be at least 5 characters',
      });
      return;
    }

    if (content && content.length < 10) {
      res.status(400).json({
        success: false,
        message: 'Content must be at least 10 characters',
      });
      return;
    }

    // Update post
    if (title) post.title = title;
    if (content) post.content = content;
    if (tags) post.tags = tags;
    if (status && ['draft', 'published'].includes(status)) {
      post.status = status;
    }

    await post.save();
    const updatedPost = await Post.findById(post._id).populate('author', 'name email');

    res.status(200).json({
      success: true,
      message: 'Post updated successfully',
      data: updatedPost,
    });
  }
);

export const deletePost = asyncHandler(
  async (req: AuthRequest, res: Response): Promise<void> => {
    const { id } = req.params;

    // Validate ID
    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: 'Invalid post ID',
      });
      return;
    }

    // Find post
    const post = await Post.findOne({ _id: id, deletedAt: null });

    if (!post) {
      res.status(404).json({
        success: false,
        message: 'Post not found',
      });
      return;
    }

    // Check authorization
    if (post.author.toString() !== req.userId?.toString()) {
      res.status(403).json({
        success: false,
        message: 'You can only delete your own posts',
      });
      return;
    }

    // Soft delete
    post.deletedAt = new Date();
    await post.save();

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
    });
  }
);
