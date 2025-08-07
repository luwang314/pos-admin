const PurchaseService = require("../../../services/purchaseService");

const sendProductData = async (req, res) => {
  try {
    const { connectionId, productId } = req.body;
    const { storeId } = req.params;
    const productData = await PurchaseService.sendProductData(
      connectionId,
      productId,
      storeId
    );
    res.json({ success: true, data: productData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const createSale = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { items, paymentMethod, journalNumber } = req.body;
    const salesPersonId = req.user.id;
    const sale = await PurchaseService.createSale(
      salesPersonId,
      storeId,
      items,
      paymentMethod,
      journalNumber
    );
    res.json({ success: true, data: sale });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getSales = async (req, res) => {
  try {
    const salesPersonId = req.user.id;
    const { page = 1, limit = 5, date } = req.query;
    const salesData = await PurchaseService.getSales(
      salesPersonId,
      parseInt(page),
      parseInt(limit),
      date
    );
    res.json({ success: true, data: salesData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const salesPersonId = req.user.id;
    const { saleId } = req.params;
    const sale = await PurchaseService.getSaleById(salesPersonId, saleId);
    res.json({ success: true, data: sale });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = {
  sendProductData,
  createSale,
  getSales,
  getSaleById,
};
