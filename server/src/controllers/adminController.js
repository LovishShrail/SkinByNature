import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { sendOrderShippedEmail, sendOrderDeliveredEmail } from '../utils/emailHelper.js';

// @desc    Get Admin dashboard analytics & reports
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getDashboardAnalytics = async (req, res, next) => {
  try {
    // 1. Core counters
    const ordersCount = await Order.countDocuments();
    const usersCount = await User.countDocuments({ role: 'user' });
    const productsCount = await Product.countDocuments();

    // 2. Revenue calculations (Paid orders + COD orders not cancelled)
    const revenueData = await Order.aggregate([
      {
        $match: {
          $or: [
            { paymentStatus: 'Paid' },
            { paymentMethod: 'COD', orderStatus: { $ne: 'Cancelled' } }
          ]
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' }
        }
      }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // 3. Low stock alert (stock < 15)
    const lowStockAlerts = await Product.find({ stock: { $lt: 15 } }).select('name stock price category');

    // 4. Sales by category
    const categorySales = await Order.aggregate([
      { $unwind: '$products' },
      {
        $lookup: {
          from: 'products',
          localField: 'products.product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $group: {
          _id: '$productInfo.category',
          sales: { $sum: { $multiply: ['$products.quantity', '$products.price'] } },
          quantity: { $sum: '$products.quantity' }
        }
      }
    ]);

    // 5. Recent orders
    const recentOrders = await Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // 6. Fully dynamic database-driven rolling 5-month sales history
    const salesHistory = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const monthNum = d.getMonth();
      
      const startOfMonth = new Date(year, monthNum, 1);
      const endOfMonth = new Date(year, monthNum + 1, 0, 23, 59, 59, 999);
      
      const monthOrders = await Order.find({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        $or: [
          { paymentStatus: 'Paid' },
          { paymentMethod: 'COD', orderStatus: { $ne: 'Cancelled' } }
        ]
      });
      
      const monthRevenue = monthOrders.reduce((sum, ord) => sum + ord.totalPrice, 0);
      
      salesHistory.push({
        month: months[monthNum],
        revenue: Math.round(monthRevenue),
        orders: monthOrders.length
      });
    }

    res.json({
      success: true,
      data: {
        metrics: {
          totalRevenue,
          ordersCount,
          usersCount,
          productsCount,
          lowStockCount: lowStockAlerts.length,
        },
        lowStockAlerts,
        categorySales,
        recentOrders,
        salesHistory,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders list (for order management panel)
// @route   GET /api/admin/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .populate('products.product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order fulfillment status and timeline
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const validStatuses = ['Pending', 'Processing', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error('Invalid order status provided');
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    order.orderStatus = status;

    // Auto-update payment status for COD orders if delivered
    if (order.paymentMethod === 'COD' && status === 'Delivered') {
      order.paymentStatus = 'Paid';
    }

    // Auto-restore stock if order is cancelled
    if (status === 'Cancelled') {
      for (const item of order.products) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
    }

    await order.save();

    // Trigger shipment/delivery emails asynchronously in the background
    if (status === 'Shipped' || status === 'Delivered') {
      const populatedOrder = await Order.findById(order._id)
        .populate('products.product')
        .populate('user', 'name email');
      
      if (status === 'Shipped') {
        sendOrderShippedEmail(populatedOrder);
      } else if (status === 'Delivered') {
        sendOrderDeliveredEmail(populatedOrder);
      }
    }

    res.json({
      success: true,
      message: `Order status updated to ${status} successfully`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
