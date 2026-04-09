import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '../../../lib/prisma';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;
  const { paymentMethod = 'GOPAY', comment = '' } = req.body;

  // Validate payment method
  const validPaymentMethods = ['GOPAY', 'DANA', 'OVO', 'SHOPEEPAY', 'BANK_TRANSFER', 'CREDIT_CARD', 'COD'];
  if (!validPaymentMethods.includes(paymentMethod)) {
    return res.status(400).json({ error: 'Invalid payment method' });
  }

  try {
    // Get all cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { motorcycle: true },
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Validate stock for all items
    for (const item of cartItems) {
      if (item.quantity > item.motorcycle.stock) {
        return res.status(400).json({ 
          error: `Not enough stock for ${item.motorcycle.brand} ${item.motorcycle.model}. Available: ${item.motorcycle.stock}` 
        });
      }
    }

    // Create orders and update stock in a transaction
    const orders = await prisma.$transaction(async (tx) => {
      const createdOrders = [];

      for (const item of cartItems) {
        // Create order
        const order = await tx.order.create({
          data: {
            userId,
            motorcycleId: item.motorcycleId,
            quantity: item.quantity,
            totalPrice: item.motorcycle.price * item.quantity,
            status: 'PENDING',
            paymentMethod: paymentMethod,
            comment: comment,
          },
          include: { motorcycle: true },
        });

        // Update motorcycle stock
        await tx.motorcycle.update({
          where: { id: item.motorcycleId },
          data: { stock: item.motorcycle.stock - item.quantity },
        });

        createdOrders.push(order);
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return createdOrders;
    });

    return res.status(201).json({ 
      message: 'Checkout successful', 
      orders,
      totalOrders: orders.length 
    });
  } catch (error) {
    console.error('Error during checkout:', error);
    return res.status(500).json({ error: 'Failed to process checkout' });
  }
}
