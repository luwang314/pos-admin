const Store = require("../../models/store/storeModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const handleStripeWebhook = async (req, res) => {
  console.log("Webhook received!");
  console.log("Headers:", req.headers);
  console.log("Raw body:", req.body);

  const sig = req.headers["stripe-signature"];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    console.log("Event constructed successfully:", event.type);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "account.updated":
        console.log("Processing account.updated event");
        const account = event.data.object;
        console.log("Account data:", {
          id: account.id,
          charges_enabled: account.charges_enabled,
          requirements: account.requirements,
        });
        await handleAccountUpdate(account);
        break;
      case "account.external_account.created":
        console.log("Processing account.external_account.created event");
        const externalAccount = event.data.object;
        console.log("External account data:", {
          account: externalAccount.account,
          type: externalAccount.type,
        });
        await handleExternalAccountCreated(externalAccount);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const handleAccountUpdate = async (account) => {
  try {
    console.log("Looking for store with Stripe account ID:", account.id);
    const store = await Store.findOne({
      where: { stripeAccountId: account.id },
    });

    if (!store) {
      console.error("Store not found for account:", account.id);
      return;
    }

    console.log("Found store:", {
      storeID: store.storeID,
      currentStatus: store.stripeAccountStatus,
    });

    // Update onboarding status
    const onboardingStatus = account.requirements?.disabled_reason
      ? "incomplete"
      : "complete";

    // Update account status
    const accountStatus = account.charges_enabled ? "active" : "restricted";

    console.log("Updating store with:", {
      onboardingStatus,
      accountStatus,
    });

    await store.update({
      stripeOnboardingStatus: onboardingStatus,
      stripeAccountStatus: accountStatus,
    });

    console.log(
      `Updated store ${store.storeID} with onboarding status: ${onboardingStatus}, account status: ${accountStatus}`
    );
  } catch (error) {
    console.error("Error in handleAccountUpdate:", error);
    throw error;
  }
};

const handleExternalAccountCreated = async (externalAccount) => {
  try {
    console.log(
      "Looking for store with Stripe account ID:",
      externalAccount.account
    );
    const store = await Store.findOne({
      where: { stripeAccountId: externalAccount.account },
    });

    if (!store) {
      console.error("Store not found for account:", externalAccount.account);
      return;
    }

    console.log("Found store:", {
      storeID: store.storeID,
      currentBankLinked: store.bankAccountLinked,
    });

    await store.update({
      bankAccountLinked: true,
    });

    console.log(`Updated store ${store.storeID} with bank account linked`);
  } catch (error) {
    console.error("Error in handleExternalAccountCreated:", error);
    throw error;
  }
};

module.exports = {
  handleStripeWebhook,
};
