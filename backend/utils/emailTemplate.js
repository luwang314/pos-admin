// utils/emailTemplate.js
const generateEmailTemplate = (content, templateType = "verification") => {
  // Common styles for all email templates
  const styles = `
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f4f4f9;
        margin: 0;
        padding: 20px;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
      }
      .header {
        text-align: center;
        margin-bottom: 30px;
      }
      .header h1 {
        color: rgb(8, 8, 8);
      }
      .content {
        font-size: 16px;
        line-height: 1.5;
        color: rgb(68, 67, 67);
      }
      .content p {
        margin-bottom: 20px;
      }
      .btn {
        display: inline-block;
        padding: 12px 25px;
        margin-top: 20px;
        background-color: #66BB6A;
        color: white;
        text-decoration: none;
        border-radius: 4px;
        font-size: 16px;
        margin-left: 40%;
      }
      .footer {
        text-align: center;
        margin-top: 30px;
        font-size: 12px;
        color: #888888;
      }
      .info-box {
        background-color: #f0f7ff;
        border-left: 4px solid #0066cc;
        padding: 15px;
        margin: 20px 0;
        border-radius: 4px;
      }
      .warning-box {
        background-color: #fff8e6;
        border-left: 4px solid #ffcc00;
        padding: 15px;
        margin: 20px 0;
        border-radius: 4px;
      }
      .success-box {
        background-color: #f0fff0;
        border-left: 4px solid #66BB6A;
        padding: 15px;
        margin: 20px 0;
        border-radius: 4px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table, th, td {
        border: 1px solid #ddd;
      }
      th, td {
        padding: 12px;
        text-align: left;
      }
      th {
        background-color: #f2f2f2;
      }
      .upgrade-btn {
        display: inline-block;
        padding: 12px 25px;
        margin-top: 20px;
        background-color: #4CAF50;
        color: white;
        text-decoration: none;
        border-radius: 4px;
        font-size: 16px;
        text-align: center;
        width: 200px;
        margin: 20px auto;
        display: block;
      }
    </style>
  `;

  // Determine the title based on template type
  let title;
  let footerText;

  switch (templateType) {
    case "verification":
      title = "Email Verification";
      footerText = "If you did not register with us, please ignore this email.";
      break;
    case "trial_started":
      title = "Trial Subscription Started";
      footerText = "Thank you for choosing PocketPOS for your business needs.";
      break;
    case "trial_reminder":
      title = "Trial Subscription Ending Soon";
      footerText =
        "Upgrade to a paid plan to continue enjoying our services without interruption.";
      break;
    case "trial_expired":
      title = "Trial Subscription Expired";
      footerText =
        "We hope you enjoyed your trial. Thank you for using our service.";
      break;
    case "subscription_upgraded":
      title = "Subscription Upgraded Successfully";
      footerText = "Thank you for your continued trust in PocketPOS.";
      break;
    default:
      title = "PocketPOS Notification";
      footerText = "Thank you for using PocketPOS.";
  }

  // For verification emails, content is a link
  // For other templates, content is HTML
  const emailContent =
    templateType === "verification"
      ? `<p>Thank you for registering with PocketPOS. To complete your registration, please verify your email address by clicking the button below.</p>
       <a href="${content}" class="btn">Verify Email</a>`
      : content;

  return `
    <html>
      <head>
        ${styles}
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${title}</h1>
          </div>
          <div class="content">
            ${emailContent}
          </div>
          <div class="footer">
            <p>${footerText}</p>
          </div>
        </div>
      </body>
    </html>
  `;
};

// Helper function to generate trial started email content
const generateTrialStartedEmail = (
  businessOwnerName,
  storeName,
  startDate,
  endDate
) => {
  const formattedStartDate = new Date(startDate).toLocaleDateString();
  const formattedEndDate = new Date(endDate).toLocaleDateString();

  const content = `
    <p>Dear ${businessOwnerName},</p>
    <p>Your 7-day trial subscription for <strong>${storeName}</strong> has been activated.</p>
    
    <div class="info-box">
      <p><strong>Trial Details:</strong></p>
      <p>Start Date: ${formattedStartDate}</p>
      <p>End Date: ${formattedEndDate}</p>
    </div>
    
    <p>During your trial period, you'll have access to all the features of our platform. You will receive a reminder 2 days before your trial expires.</p>
    
    <p>Thank you for choosing our service!</p>
  `;

  return generateEmailTemplate(content, "trial_started");
};

// Helper function to generate trial reminder email content with upgrade button
const generateTrialReminderEmail = (
  businessOwnerName,
  storeName,
  endDate,
  upgradeToken,
  storeID
) => {
  const formattedEndDate = new Date(endDate).toLocaleDateString();
  const upgradeLink = `http://localhost:8082/subscription/upgrade?token=${upgradeToken}&storeID=${storeID}`;

  const content = `
    <p>Dear ${businessOwnerName},</p>
    <p>Your 7-day trial subscription for <strong>${storeName}</strong> will expire on <strong>${formattedEndDate}</strong> (in 2 days).</p>
    
    <div class="warning-box">
      <p>To continue using our services without interruption, please upgrade to our Paid Plan.</p>
    </div>
    
    <p>Click the button below to upgrade your subscription now:</p>
    
    <a href="${upgradeLink}" class="upgrade-btn">Upgrade to Basic/Premium Plan</a>
    
    <p>If you have any questions or need assistance with upgrading your subscription, please contact our support team.</p>
    
    <p>Thank you for trying our service!</p>
  `;

  return generateEmailTemplate(content, "trial_reminder");
};

// Helper function to generate trial expired email content
const generateTrialExpiredEmail = (businessOwnerName, storeName) => {
  const content = `
    <p>Dear ${businessOwnerName},</p>
    <p>Your 7-day trial subscription for <strong>${storeName}</strong> has expired.</p>
    
    <div class="warning-box">
      <p>Your trial has expired.</p>
      <p>Thank you for using PocketPOS.</p>
    </div>
    
    <p>We hope you found our service valuable for your business needs.</p>
    
    <p>Thank you for trying our service!</p>
  `;

  return generateEmailTemplate(content, "trial_expired");
};

// Helper function to generate subscription upgraded email content
const generateSubscriptionUpgradedEmail = (
  businessOwnerName,
  storeName,
  planName
) => {
  const content = `
    <p>Dear ${businessOwnerName},</p>
    
    <div class="success-box">
      <p>Your subscription for <strong>${storeName}</strong> has been successfully upgraded to the <strong>${planName}</strong> plan.</p>
    </div>
    
    <p>You now have access to all the features included in your subscription plan.</p>
    
    <p>If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
    
    <p>Thank you for your continued trust in our service!</p>
  `;

  return generateEmailTemplate(content, "subscription_upgraded");
};

module.exports = {
  generateEmailTemplate,
  generateTrialStartedEmail,
  generateTrialReminderEmail,
  generateTrialExpiredEmail,
  generateSubscriptionUpgradedEmail,
};
