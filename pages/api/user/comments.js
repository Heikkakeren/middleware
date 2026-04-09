import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  switch (req.method) {
    case 'GET':
      return getComments(req, res);
    case 'POST':
      return addComment(req, res, session.user.id);
    case 'DELETE':
      return deleteComment(req, res, session.user.id);
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Get comments for a motorcycle
async function getComments(req, res) {
  try {
    const { motorcycleId } = req.query;

    if (!motorcycleId) {
      return res.status(400).json({ error: 'Motorcycle ID is required' });
    }

    const comments = await prisma.comment.findMany({
      where: { motorcycleId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return res.status(500).json({ error: 'Failed to fetch comments' });
  }
}

// Add a comment
async function addComment(req, res, userId) {
  try {
    const { motorcycleId, content } = req.body;

    if (!motorcycleId || !content) {
      return res.status(400).json({ error: 'Motorcycle ID and content are required' });
    }

    if (content.trim().length === 0) {
      return res.status(400).json({ error: 'Comment cannot be empty' });
    }

    // Check if motorcycle exists
    const motorcycle = await prisma.motorcycle.findUnique({
      where: { id: motorcycleId },
    });

    if (!motorcycle) {
      return res.status(404).json({ error: 'Motorcycle not found' });
    }

    // Create comment
    const comment = await prisma.comment.create({
      data: {
        userId,
        motorcycleId,
        content: content.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profileImage: true,
          },
        },
      },
    });

    return res.status(201).json(comment);
  } catch (error) {
    console.error('Error adding comment:', error);
    return res.status(500).json({ error: 'Failed to add comment' });
  }
}

// Delete a comment
async function deleteComment(req, res, userId) {
  try {
    const { commentId } = req.body;

    if (!commentId) {
      return res.status(400).json({ error: 'Comment ID is required' });
    }

    // Get comment
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    if (comment.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Delete comment
    await prisma.comment.delete({
      where: { id: commentId },
    });

    return res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return res.status(500).json({ error: 'Failed to delete comment' });
  }
}
