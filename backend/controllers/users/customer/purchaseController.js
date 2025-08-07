const Customer = require("../../../models/users/customer/customerModel");
const Purchase = require("../../../models/users/customer/purchaseModel");
const PurchaseItem = require("../../../models/users/customer/purchaseItemModel");
const Product = require("../../../models/shared/productModel");
const Store = require("../../../models/store/storeModel");
const Stripe = require("stripe");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const placePurchase = async (req, res) => {
  try {
    // Validate required fields
    if (
      !req.body.items ||
      !Array.isArray(req.body.items) ||
      req.body.items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty items array",
      });
    }

    // Start a transaction to ensure data consistency
    const transaction = await Purchase.sequelize.transaction();

    try {
      // Check and update quantities for all items
      for (const item of req.body.items) {
        const product = await Product.findByPk(item.productId, { transaction });

        if (!product) {
          await transaction.rollback();
          return res.status(404).json({
            success: false,
            message: `Product with ID ${item.productId} not found`,
          });
        }

        if (product.quantity < item.quantity) {
          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message: `Insufficient quantity for product ${product.productName}. Available: ${product.quantity}, Requested: ${item.quantity}`,
          });
        }

        // Update product quantity
        await product.update(
          { quantity: product.quantity - item.quantity },
          { transaction }
        );
      }

      // Get the first item to determine the store
      const firstItem = await Product.findByPk(req.body.items[0].productId, {
        transaction,
      });
      if (!firstItem) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // Get the store's Stripe account ID
      const store = await Store.findByPk(firstItem.storeID, { transaction });
      if (!store || !store.stripeAccountId) {
        await transaction.rollback();
        return res.status(400).json({
          success: false,
          message: "Store payment account not properly configured",
        });
      }

      // Calculate total amount from items
      const totalAmount = req.body.items.reduce((total, item) => {
        return total + item.price * item.quantity;
      }, 0);

      // Get customer ID from request
      const customerId = req.body.customerId;

      // Fetch customer details from database
      const customer = await Customer.findByPk(customerId, { transaction });
      if (!customer) {
        await transaction.rollback();
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }

      console.log("Creating Stripe customer in platform's account:", {
        email: customer.email,
        name: customer.fullName,
        phone: customer.contactNumber,
        storeId: store.storeID,
      });

      // Create Stripe customer in platform's account
      let stripeCustomer;
      try {
        stripeCustomer = await stripe.customers.create({
          email: customer.email,
          name: customer.fullName,
          phone: customer.contactNumber,
          metadata: {
            customerId: customerId,
            storeId: store.storeID,
          },
        });
        console.log(
          "Stripe customer created in platform's account:",
          stripeCustomer.id
        );
      } catch (error) {
        console.error(
          "Error creating Stripe customer in platform's account:",
          error
        );
        await transaction.rollback();
        return res.status(500).json({
          success: false,
          message: "Error creating Stripe customer: " + error.message,
        });
      }

      // Create ephemeral key in platform's account
      let ephemeralKey;
      try {
        ephemeralKey = await stripe.ephemeralKeys.create(
          { customer: stripeCustomer.id },
          { apiVersion: "2023-10-16" }
        );
        console.log("Ephemeral key created in platform's account");
      } catch (error) {
        console.error(
          "Error creating ephemeral key in platform's account:",
          error
        );
        await transaction.rollback();
        return res.status(500).json({
          success: false,
          message: "Error creating ephemeral key: " + error.message,
        });
      }

      // Create payment intent in platform's account for store
      let paymentIntent;
      try {
        console.log("Creating payment intent with metadata:", {
          customerId: customerId,
          orderId: Date.now().toString(),
          storeId: store.storeID,
          storeAccountId: store.stripeAccountId,
          amount: Math.round(totalAmount * 100),
          currency: "sgd",
        });

        paymentIntent = await stripe.paymentIntents.create({
          amount: Math.round(totalAmount * 100), // Convert to cents
          currency: "sgd",
          customer: stripeCustomer.id,
          automatic_payment_methods: {
            enabled: true,
          },
          metadata: {
            customerId: customerId,
            orderId: Date.now().toString(),
            storeId: store.storeID,
            storeAccountId: store.stripeAccountId,
          },
          capture_method: "automatic",
          confirm: false,
          transfer_data: {
            destination: store.stripeAccountId,
          },
          on_behalf_of: store.stripeAccountId,
          application_fee_amount: Math.round(totalAmount * 0.02 * 100), // 2% platform fee
          transfer_group: `ORDER_${Date.now()}`,
          statement_descriptor: "PocketPOS",
          statement_descriptor_suffix: `Store:${store.storeID}`,
          setup_future_usage: "off_session",
          expand: ["latest_charge"],
        });
        console.log("Payment intent created successfully:", {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          status: paymentIntent.status,
          metadata: paymentIntent.metadata,
        });
      } catch (error) {
        console.error(
          "Error creating payment intent in platform's account:",
          error
        );
        if (error.code === "insufficient_capabilities_for_transfer") {
          const accountLink = await stripe.accountLinks.create({
            account: store.stripeAccountId,
            refresh_url: `${process.env.FRONTEND_URL}/store/onboarding/refresh`,
            return_url: `${process.env.FRONTEND_URL}/store/onboarding/complete`,
            type: "account_onboarding",
          });

          await transaction.rollback();
          return res.status(400).json({
            success: false,
            message:
              "Payment processing is not fully set up yet. Please complete the onboarding process.",
            onboardingUrl: accountLink.url,
          });
        }
        await transaction.rollback();
        return res.status(500).json({
          success: false,
          message: "Error creating payment intent: " + error.message,
        });
      }

      console.log(
        "Creating payment intent in platform's account for store with amount:",
        totalAmount
      );

      // Create purchase record
      const newPurchase = await Purchase.create(
        {
          customerId: customerId,
          totalAmount: totalAmount,
          paymentIntentId: paymentIntent.id,
          status: "pending",
          storeId: store.storeID,
        },
        { transaction }
      );
      console.log("Purchase record created:", newPurchase.id);

      console.log("Creating purchase items");
      // Create purchase items for each product
      await Promise.all(
        req.body.items.map((item) =>
          PurchaseItem.create(
            {
              purchaseId: newPurchase.id,
              productId: item.productId,
              quantity: item.quantity,
              priceAtPurchase: item.price,
            },
            { transaction }
          )
        )
      );
      console.log("Purchase items created");

      // Clear cart after creating purchase record
      if (customerId) {
        await Customer.update(
          { cartData: {} },
          { where: { id: customerId }, transaction }
        );
        console.log("Cart cleared");
      }

      // Commit the transaction
      await transaction.commit();
      console.log("Transaction committed");

      // Return necessary data for frontend
      res.json({
        success: true,
        paymentIntent: paymentIntent.client_secret,
        ephemeralKey: ephemeralKey.secret,
        customer: stripeCustomer.id,
        purchaseId: newPurchase.id,
        paymentIntentId: paymentIntent.id,
        stripeAccountId: store.stripeAccountId,
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      });
    } catch (error) {
      // If anything fails, rollback the transaction
      await transaction.rollback();
      console.error("Transaction error:", error);
      throw error;
    }
  } catch (error) {
    console.error("Purchase error:", error);
    res.status(500).json({
      success: false,
      message: "Error processing payment: " + error.message,
    });
  }
};

// Webhook handler for Stripe events
const handleStripeWebhook = async (req, res) => {
  console.log("WEBHOOK RECEIVED - START OF HANDLER");
  console.log("Request headers:", req.headers);
  console.log("Raw body:", req.body);

  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  console.log("Webhook configuration:", {
    signature: sig,
    endpointSecret: endpointSecret ? "present" : "missing",
    endpointSecretLength: endpointSecret?.length,
    headers: {
      "stripe-signature": req.headers["stripe-signature"],
      "content-type": req.headers["content-type"],
    },
  });

  if (!endpointSecret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET in environment variables");
    return res.status(400).send("Missing webhook secret");
  }

  let event;

  try {
    console.log("Attempting to construct event with:", {
      body: req.body,
      signature: sig,
      endpointSecret: endpointSecret,
    });

    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    console.log("Webhook event constructed successfully:", {
      type: event.type,
      id: event.id,
      object: event.data.object,
      account: event.account,
    });
  } catch (err) {
    console.error("Webhook signature verification failed:", {
      error: err.message,
      signature: sig,
      endpointSecret: endpointSecret,
      body: req.body,
    });
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
        console.log("Processing payment_intent.succeeded event:", {
          paymentIntentId: event.data.object.id,
          amount: event.data.object.amount,
          metadata: event.data.object.metadata,
          account: event.account, // This will be the connected account ID
          fullObject: event.data.object,
        });

        const paymentIntent = event.data.object;
        console.log("Payment intent metadata:", {
          metadata: paymentIntent.metadata,
          customerId: paymentIntent.metadata?.customerId,
          orderId: paymentIntent.metadata?.orderId,
          storeId: paymentIntent.metadata?.storeId,
          storeAccountId: paymentIntent.metadata?.storeAccountId,
        });

        // For test events, we'll just log and return success
        if (paymentIntent.description === "(created by Stripe CLI)") {
          console.log("Test payment intent received, skipping processing");
          return res.status(200).send("Test payment intent processed");
        }

        // Try to find purchase by paymentIntentId and storeId
        console.log("Looking for purchase with paymentIntentId and storeId:", {
          paymentIntentId: paymentIntent.id,
          storeId: paymentIntent.metadata?.storeId,
        });
        let purchase = await Purchase.findOne({
          where: {
            paymentIntentId: paymentIntent.id,
            storeId: paymentIntent.metadata?.storeId,
          },
          include: [
            {
              model: PurchaseItem,
              include: [{ model: Product }],
            },
          ],
        });

        if (!purchase) {
          console.log("Purchase not found by paymentIntentId, trying orderId");
          const orderId = paymentIntent.metadata?.orderId;
          if (orderId) {
            console.log("Looking for purchase with orderId and storeId:", {
              orderId: orderId,
              storeId: paymentIntent.metadata?.storeId,
            });
            purchase = await Purchase.findOne({
              where: {
                orderId: orderId,
                storeId: paymentIntent.metadata?.storeId,
              },
              include: [
                {
                  model: PurchaseItem,
                  include: [{ model: Product }],
                },
              ],
            });
          }
        }

        if (!purchase) {
          console.error("Purchase not found for:", {
            paymentIntentId: paymentIntent.id,
            orderId: paymentIntent.metadata?.orderId,
            storeId: paymentIntent.metadata?.storeId,
            metadata: paymentIntent.metadata,
          });
          return res.status(404).send("Purchase not found");
        }

        console.log("Found purchase:", {
          id: purchase.id,
          status: purchase.status,
          paymentIntentId: purchase.paymentIntentId,
          storeId: purchase.storeId,
          items: purchase.purchaseItems.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        });

        // Update purchase status
        try {
          const updatedPurchase = await purchase.update(
            {
              status: "completed",
            },
            {
              returning: true, // This ensures we get the updated record
            }
          );

          console.log("Purchase status update result:", {
            id: updatedPurchase.id,
            oldStatus: purchase.status,
            newStatus: updatedPurchase.status,
            updatedAt: updatedPurchase.updatedAt,
          });

          // Verify the update
          const verifiedPurchase = await Purchase.findByPk(purchase.id);
          console.log("Verified purchase status:", {
            id: verifiedPurchase.id,
            status: verifiedPurchase.status,
            updatedAt: verifiedPurchase.updatedAt,
          });
        } catch (error) {
          console.error("Error updating purchase status:", {
            error: error.message,
            stack: error.stack,
            purchaseId: purchase.id,
          });
          throw error;
        }

        // Update product quantities
        for (const item of purchase.purchaseItems) {
          const product = item.product;
          const quantity = item.quantity;
          console.log("Updating product quantity:", {
            productId: product.id,
            currentQuantity: product.quantity,
            quantityToSubtract: quantity,
          });

          await product.update({
            quantity: product.quantity - quantity,
          });
          console.log("Product quantity updated successfully");
        }

        console.log("Payment intent processing completed successfully");
        return res.status(200).send("Payment intent processed successfully");

      case "account.updated":
        console.log("Processing account.updated event:", {
          accountId: event.data.object.id,
          detailsSubmitted: event.data.object.details_submitted,
          chargesEnabled: event.data.object.charges_enabled,
          payoutsEnabled: event.data.object.payouts_enabled,
          requirements: event.data.object.requirements,
          externalAccounts: event.data.object.external_accounts,
          capabilities: event.data.object.capabilities,
        });

        const account = event.data.object;

        // Find the store by stripeAccountId
        const store = await Store.findOne({
          where: { stripeAccountId: account.id },
        });

        if (!store) {
          console.error("Store not found for account:", account.id);
          return res.status(404).send("Store not found");
        }

        console.log("Found store:", {
          id: store.id,
          storeID: store.storeID,
          stripeAccountId: store.stripeAccountId,
          stripeOnboardingStatus: store.stripeOnboardingStatus,
          bankAccountLinked: store.bankAccountLinked,
          stripeAccountStatus: store.stripeAccountStatus,
        });

        // Determine stripe account status
        let stripeAccountStatus = "incomplete";
        if (account.charges_enabled && account.payouts_enabled) {
          stripeAccountStatus = "active";
        } else if (account.requirements?.disabled_reason) {
          // Map Stripe's disabled reasons to our enum values
          switch (account.requirements.disabled_reason) {
            case "requirements.past_due":
            case "requirements.pending_verification":
            case "requirements.pending_onboarding":
              stripeAccountStatus = "restricted";
              break;
            case "requirements.fields_needed":
            case "requirements.other":
              stripeAccountStatus = "incomplete";
              break;
            case "rejected.fraud":
            case "rejected.terms_of_service":
            case "rejected.listed":
            case "rejected.other":
              stripeAccountStatus = "rejected";
              break;
            default:
              stripeAccountStatus = "incomplete";
          }
        }

        // Check if bank account is linked
        const hasBankAccount = account.external_accounts?.data?.some(
          (account) => account.object === "bank_account"
        );

        // Update store status
        try {
          // First update the store
          await store.update({
            stripeOnboardingStatus: account.details_submitted
              ? "completed"
              : "pending",
            bankAccountLinked: hasBankAccount,
            stripeAccountStatus: stripeAccountStatus,
          });

          // Then fetch the updated store
          const updatedStore = await Store.findByPk(store.storeID);

          if (!updatedStore) {
            throw new Error("Store not found after update");
          }

          console.log("Store status updated:", {
            id: updatedStore.storeID,
            oldStatus: {
              stripeOnboardingStatus: store.stripeOnboardingStatus,
              bankAccountLinked: store.bankAccountLinked,
              stripeAccountStatus: store.stripeAccountStatus,
            },
            newStatus: {
              stripeOnboardingStatus: updatedStore.stripeOnboardingStatus,
              bankAccountLinked: updatedStore.bankAccountLinked,
              stripeAccountStatus: updatedStore.stripeAccountStatus,
            },
            updatedAt: updatedStore.updatedAt,
          });

          // Verify the update
          const verifiedStore = await Store.findByPk(store.storeID);
          if (!verifiedStore) {
            throw new Error("Store not found during verification");
          }

          console.log("Verified store status:", {
            id: verifiedStore.storeID,
            stripeOnboardingStatus: verifiedStore.stripeOnboardingStatus,
            bankAccountLinked: verifiedStore.bankAccountLinked,
            stripeAccountStatus: verifiedStore.stripeAccountStatus,
            updatedAt: verifiedStore.updatedAt,
          });

          return res.status(200).send("Account updated successfully");
        } catch (error) {
          console.error("Error updating store status:", {
            error: error.message,
            stack: error.stack,
            storeId: store.storeID,
          });
          return res.status(500).send(`Error updating store: ${error.message}`);
        }

      case "capability.updated":
        console.log("Processing capability.updated event:", {
          capabilityId: event.data.object.id,
          status: event.data.object.status,
          requirements: event.data.object.requirements,
          account: event.account,
        });

        // Find the store by stripeAccountId
        const capabilityStore = await Store.findOne({
          where: { stripeAccountId: event.account },
        });

        if (!capabilityStore) {
          console.error(
            "Store not found for capability update:",
            event.account
          );
          return res.status(404).send("Store not found");
        }

        // Determine capability status
        let capabilityStatus = "inactive";
        if (event.data.object.status === "active") {
          capabilityStatus = "active";
        } else if (event.data.object.requirements?.disabled_reason) {
          capabilityStatus = "restricted";
        }

        // Update store based on capability
        try {
          // First update the store
          await capabilityStore.update({
            stripeAccountStatus: capabilityStatus,
          });

          // Then fetch the updated store
          const updatedCapabilityStore = await Store.findByPk(
            capabilityStore.storeID
          );

          if (!updatedCapabilityStore) {
            throw new Error("Store not found after capability update");
          }

          console.log("Store capability status updated:", {
            id: updatedCapabilityStore.storeID,
            capability: event.data.object.id,
            oldStatus: capabilityStore.stripeAccountStatus,
            newStatus: updatedCapabilityStore.stripeAccountStatus,
            updatedAt: updatedCapabilityStore.updatedAt,
          });

          return res.status(200).send("Capability updated successfully");
        } catch (error) {
          console.error("Error updating store capability status:", {
            error: error.message,
            stack: error.stack,
            storeId: capabilityStore.storeID,
          });
          return res
            .status(500)
            .send(`Error updating capability: ${error.message}`);
        }

      case "person.created":
      case "person.updated":
      case "account.application.authorized":
        // These events are not critical for our store status
        console.log(`Received ${event.type} event, no action needed`);
        return res.status(200).send("Event received but not handled");

      default:
        console.log(`Unhandled event type: ${event.type}`);
        return res.status(200).send("Event received but not handled");
    }
  } catch (error) {
    console.error("Error processing webhook:", {
      error: error.message,
      stack: error.stack,
      eventType: event.type,
      eventId: event.id,
    });
    return res.status(500).send(`Webhook Error: ${error.message}`);
  }
};

const getCustomerPurchases = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Validate customerId
    if (!customerId) {
      return res.status(400).json({
        success: false,
        message: "Customer ID is required",
      });
    }

    // Find all purchases for the customer with related data
    const purchases = await Purchase.findAll({
      where: { customerId },
      include: [
        {
          model: PurchaseItem,
          include: [{ model: Product }],
        },
        {
          model: Store,
          attributes: [
            "storeID",
            "storeName",
            "storeType",
            "storeContactNumber",
            "storeEmail",
          ],
        },
      ],
      order: [["createdAt", "DESC"]], // Most recent purchases first
    });

    if (!purchases || purchases.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No purchases found for this customer",
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer purchases retrieved successfully",
      data: purchases,
    });
  } catch (error) {
    console.error("Error fetching customer purchases:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching customer purchases: " + error.message,
    });
  }
};

module.exports = {
  placePurchase,
  handleStripeWebhook,
  getCustomerPurchases,
};
