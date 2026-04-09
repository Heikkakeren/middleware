import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  switch (req.method) {
    case 'GET':
      return getCart(req, res, userId);
    case 'POST':
      return addToCart(req, res, userId);
    case 'PUT':
      return updateCartItem(req, res, userId);
    case 'DELETE':
      return removeFromCart(req, res, userId);
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}

// Get user's cart
async function getCart(req, res, userId) {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        motorcycle: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json(cartItems);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return res.status(500).json({ error: 'Failed to fetch cart' });
  }
}

// Add item to cart
async function addToCart(req, res, userId) {
  try {
    const { motorcycleId, quantity = 1 } = req.body;

    if (!motorcycleId) {
      return res.status(400).json({ error: 'Motorcycle ID is required' });
    }

    // Check if motorcycle exists and has stock
    const motorcycle = await prisma.motorcycle.findUnique({
      where: { id: motorcycleId },
    });

    if (!motorcycle) {
      return res.status(404).json({ error: 'Motorcycle not found' });
    }

    if (motorcycle.stock <= 0) {
      return res.status(400).json({ error: 'Motorcycle is out of stock' });
    }

    // Check if item already in cart
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        userId_motorcycleId: {
          userId,
          motorcycleId,
        },
      },
    });

    if (existingItem) {
      // Check if new quantity exceeds stock
      if (existingItem.quantity + quantity > motorcycle.stock) {
        return res.status(400).json({ 
          error: `Cannot add more. Only ${motorcycle.stock} available in stock` 
        });
      }

      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
        include: { motorcycle: true },
      });

      return res.status(200).json(updatedItem);
    }

    // Check if quantity exceeds stock
    if (quantity > motorcycle.stock) {
      return res.status(400).json({ 
        error: `Cannot add ${quantity}. Only ${motorcycle.stock} available in stock` 
      });
    }

    // Add new item to cart
    const cartItem = await prisma.cartItem.create({
      data: {
        userId,
        motorcycleId,
        quantity,
      },
      include: { motorcycle: true },
    });

    return res.status(201).json(cartItem);
  } catch (error) {
    console.error('Error adding to cart:', error);
    return res.status(500).json({ error: 'Failed to add to cart' });
  }
}

// Update cart item quantity
async function updateCartItem(req, res, userId) {
  try {
    const { cartItemId, quantity } = req.body;

    if (!cartItemId || quantity === undefined) {
      return res.status(400).json({ error: 'Cart item ID and quantity are required' });
    }

    // Get cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { motorcycle: true },
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (cartItem.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Check stock
    if (quantity > cartItem.motorcycle.stock) {
      return res.status(400).json({ 
        error: `Cannot set quantity to ${quantity}. Only ${cartItem.motorcycle.stock} available in stock` 
      });
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      await prisma.cartItem.delete({
        where: { id: cartItemId },
      });

      return res.status(200).json({ message: 'Item removed from cart' });
    }

    // Update quantity
    const updatedItem = await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
      include: { motorcycle: true },
    });

    return res.status(200).json(updatedItem);
  } catch (error) {
    console.error('Error updating cart item:', error);
    return res.status(500).json({ error: 'Failed to update cart item' });
  }
}

// Remove item from cart
async function removeFromCart(req, res, userId) {
  try {
    const { cartItemId } = req.body;

    if (!cartItemId) {
      return res.status(400).json({ error: 'Cart item ID is required' });
    }

    // Get cart item
    const cartItem = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (cartItem.userId !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Remove item
    await prisma.cartItem.delete({
      where: { id: cartItemId },
    });

    return res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Error removing from cart:', error);
    return res.status(500).json({ error: 'Failed to remove from cart' });
  }
}
