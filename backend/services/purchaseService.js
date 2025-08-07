const { Op } = require("sequelize");
const Purchase = require("../models/users/customer/purchaseModel");
const PurchaseItem = require("../models/users/customer/purchaseItemModel");
const Product = require("../models/shared/productModel");
const Stock = require("../models/store/stockModel");
const Connection = require("../models/Connection");

const sendProductData = async (connectionId, productId, storeId) => {
  // Validate connection
  const connection = await Connection.findOne({
    where: { id: connectionId, status: "CONNECTED" },
  });
  if (!connection) {
    throw new Error("Invalid or disconnected connection");
  }

  // Fetch product with stock
  const product = await Product.findOne({
    where: { productID: productId, storeID: storeId },
  });
  if (!product) {
    throw new Error("Product not found");
  }
  if (!product.stock || product.stock.quantity < 1) {
    throw new Error("Product out of stock");
  }

  return {
    productId: product.productID,
    name: product.productName,
    sellingPrice: product.sellingPrice,
    quantity: 1,
    storeId: product.storeID,
  };
};

const createSale = async (
  salesPersonId,
  storeId,
  items,
  paymentMethod,
  journalNumber
) => {
  const transaction = await Purchase.sequelize.transaction();
  try {
    // Validate items and stock
    for (const item of items) {
      const product = await Product.findOne({
        where: { productID: item.productId, storeID: storeId },
        include: [{ model: Stock, as: "stock" }],
      });
      if (!product) {
        throw new Error(`Product ${item.productId} not found`);
      }
      if (!product.stock || product.stock.quantity < item.quantity) {
        throw new Error(`Insufficient stock for product ${item.productId}`);
      }
    }

    // Calculate total
    const totalAmount = items.reduce(
      (sum, item) => sum + item.quantity * item.priceAtPurchase,
      0
    );

    // Create purchase
    const purchase = await Purchase.create(
      {
        salesPersonId,
        storeId,
        totalAmount,
        paymentMethod,
        journalNumber:
          paymentMethod === "mobile_banking" ? journalNumber : null,
        status: paymentMethod === "cash" ? "completed" : "pending",
      },
      { transaction }
    );

    // Create purchase items
    const purchaseItems = items.map((item) => ({
      purchaseId: purchase.id,
      productId: item.productId,
      quantity: item.quantity,
      priceAtPurchase: item.priceAtPurchase,
    }));
    await PurchaseItem.bulkCreate(purchaseItems, { transaction });

    // Update stock
    for (const item of items) {
      await Stock.decrement("quantity", {
        by: item.quantity,
        where: { productID: item.productId, storeID: storeId },
        transaction,
      });
    }

    await transaction.commit();
    return purchase;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const getSales = async (salesPersonId, page = 1, limit = 5, dateFilter) => {
  const offset = (page - 1) * limit;
  const where = { salesPersonId };
  if (dateFilter) {
    where.createdAt = {
      [Op.gte]: new Date(dateFilter),
      [Op.lte]: new Date(new Date(dateFilter).setHours(23, 59, 59, 999)),
    };
  }

  const { rows, count } = await Purchase.findAndCountAll({
    where,
    include: [
      { model: PurchaseItem, include: [Product] },
      { model: Store },
      { model: Customer, required: false },
    ],
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  return {
    sales: rows,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    totalItems: count,
  };
};

const getSaleById = async (salesPersonId, saleId) => {
  const sale = await Purchase.findOne({
    where: { id: saleId, salesPersonId },
    include: [
      { model: PurchaseItem, include: [Product] },
      { model: Store },
      { model: Customer, required: false },
    ],
  });
  if (!sale) {
    throw new Error("Sale not found or unauthorized");
  }
  return sale;
};

module.exports = {
  sendProductData,
  createSale,
  getSales,
  getSaleById,
};
