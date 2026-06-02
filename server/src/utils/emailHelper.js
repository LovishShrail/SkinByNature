import nodemailer from 'nodemailer';

let transporter = null;

const BACKEND_URL = process.env.BACKEND_URL || 'https://skinbynature.onrender.com';
const FRONTEND_URL = process.env.FRONTEND_URL || 'https://skin-by-nature.vercel.app';

// Initialize Transporter with SMTP fallback or dynamic Ethereal Test accounts
const initTransporter = async () => {
  if (transporter) return transporter;

  // 1. If SMTP env variables are provided, use real SMTP configuration
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      console.log('Real SMTP Mail Transporter initialized successfully.');
      return transporter;
    } catch (err) {
      console.error('Failed to initialize SMTP transporter:', err.message);
    }
  }

  // 2. Failsafe Fallback: Dynamic Ethereal Email sandbox for frictionless development
  try {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log('------------------------------------------------------------');
    console.log('🌱 Nodemailer using Ethereal Visual Sandbox fallback mode.');
    console.log(`🔑 Test Email User: ${testAccount.user}`);
    console.log('📬 Sent emails can be checked in logs below or via Ethereal.');
    console.log('------------------------------------------------------------');
    return transporter;
  } catch (err) {
    console.log('Nodemailer dynamic Ethereal initialization failed. Using Console Logging fallback.');
    // Set transporter to null to trigger console logging fallback
    transporter = null;
    return null;
  }
};

// Generate standard Botanical HTML Email Wrapper
const wrapEmailTemplate = (titleHeader, mainContentHtml, unsubscribeUrl = '') => {
  return `
    <div style="background-color: #F8F5EF; font-family: Georgia, serif; color: #1F3A24; padding: 40px 20px; max-width: 600px; margin: 0 auto; border: 1px solid #1F3A24; border-radius: 24px;">
      
      <!-- Header Logo Motif -->
      <div style="text-align: center; border-bottom: 1px solid #DCE6D4; padding-bottom: 20px; margin-bottom: 30px;">
        <span style="font-size: 26px; font-weight: bold; letter-spacing: 0.25em; color: #C8A96B; text-decoration: none;">SKIN BY NATURE</span>
        <div style="font-family: Arial, sans-serif; font-size: 9px; font-weight: bold; letter-spacing: 0.15em; color: #1F3A24; margin-top: 5px; text-transform: uppercase; opacity: 0.7;">
          Fresh Handmade Botanical Batches
        </div>
      </div>

      <!-- Main Body -->
      <div style="padding: 0 10px; line-height: 1.6;">
        <h2 style="font-family: Georgia, serif; color: #1F3A24; font-size: 20px; font-weight: normal; margin-top: 0; text-align: center; font-style: italic;">
          ${titleHeader}
        </h2>
        
        <div style="font-family: Arial, sans-serif; font-size: 13px; color: #2D2D2D; font-weight: 300;">
          ${mainContentHtml}
        </div>
      </div>

      <!-- Footer & Unsubscribe -->
      <div style="text-align: center; border-top: 1px solid #DCE6D4; padding-top: 25px; margin-top: 35px; font-family: Arial, sans-serif; font-size: 10px; color: #1F3A24; opacity: 0.65; line-height: 1.5;">
        <p style="margin: 0;">&copy; ${new Date().getFullYear()} Skin by Nature. All rights reserved.</p>
        <p style="margin: 5px 0 0 0;">Handmade in India. Shipped countrywide in micro-batches to preserve absolute enzyme potency.</p>
        ${
          unsubscribeUrl
            ? `<p style="margin: 15px 0 0 0;"><a href="${unsubscribeUrl}" target="_blank" style="color: #C8A96B; text-decoration: underline; font-weight: bold;">Unsubscribe from Glow Club newsletter</a></p>`
            : ''
        }
      </div>

    </div>
  `;
};

// 1. Send Welcome Email when a customer joins the newsletter
export const sendWelcomeEmail = async (email) => {
  const unsubscribeUrl = `${BACKEND_URL}/api/auth/unsubscribe?email=${encodeURIComponent(email)}`;
  
  const titleHeader = "Welcome to the Glow Club";
  const mainContentHtml = `
    <p>Greetings Naturalist,</p>
    <p>Thank you for subscribing to the <strong>Skin by Nature Glow Club</strong> newsletter. We are thrilled to welcome you to our close-knit botanical circle.</p>
    <p>Our formulations are meticulously hand-milled, cured for a minimum of 4 weeks, and potted in micro-batches right here in India to ensure maximum organic enzyme freshness and glowing skin health.</p>
    <p>As a valued member, you will receive:</p>
    <ul style="padding-left: 20px; margin: 10px 0;">
      <li style="margin-bottom: 8px;">Exclusive access to fresh soap-milling batches</li>
      <li style="margin-bottom: 8px;">First-look product launch announcements</li>
      <li style="margin-bottom: 8px;">Secret member-only promotional coupons & discounts</li>
      <li style="margin-bottom: 8px;">Botanical self-care skin milling recipes & holistic tips</li>
    </ul>
    <p>Stay tuned for our upcoming batch cures. Your skin will thank you.</p>
    <div style="text-align: center; margin: 30px 0 15px 0;">
      <a href="${FRONTEND_URL}/shop" style="background-color: #1F3A24; color: #F8F5EF; font-family: Georgia, serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 50px; display: inline-block; letter-spacing: 0.1em; text-transform: uppercase; border: 1px solid #1F3A24;">Explore Our Shop</a>
    </div>
  `;

  const htmlBody = wrapEmailTemplate(titleHeader, mainContentHtml, unsubscribeUrl);

  try {
    const transport = await initTransporter();
    if (transport) {
      const info = await transport.sendMail({
        from: `"Skin by Nature" <${process.env.FROM_EMAIL || 'glowclub@skinbynature.in'}>`,
        to: email,
        subject: '🌱 Welcome to the Glow Club — Fresh Botanical Care',
        html: htmlBody,
      });

      // Log link to check ethereal sandbox
      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`📧 Welcome Email Sandbox Link: ${nodemailer.getTestMessageUrl(info)}`);
      }
    } else {
      // Console logging fallback if Nodemailer has no internet/setup
      console.log('========================================================================');
      console.log(`[MAIL BOX SIMULATOR] Welcome Email Sent To: ${email}`);
      console.log('Subject: 🌱 Welcome to the Glow Club — Fresh Botanical Care');
      console.log(`Content excerpt:\n${mainContentHtml.replace(/<[^>]*>/g, '')}`);
      console.log('========================================================================');
    }
  } catch (error) {
    console.error(`Welcome email failed to send to ${email}:`, error.message);
  }
};

// 2. Broadcast Product Launch email to all active newsletter subscribers
export const sendNewProductAnnouncement = async (product, subscriberEmails) => {
  if (!subscriberEmails || subscriberEmails.length === 0) return;

  const productPrice = product.price || 0;
  const productName = product.name || 'New Botanical Blend';
  const productDesc = product.description || '';
  const productCategory = product.category || 'skincare';
  const productImage = product.images && product.images.length > 0 ? product.images[0] : '';

  console.log(`📦 Broadcasting product launch mailer for "${productName}" to ${subscriberEmails.length} subscribers...`);

  // We loop and send to each subscriber to maintain unique unsubscribe links
  for (const email of subscriberEmails) {
    const unsubscribeUrl = `${BACKEND_URL}/api/auth/unsubscribe?email=${encodeURIComponent(email)}`;
    
    const titleHeader = `Announcing: ${productName}`;
    const mainContentHtml = `
      <p>Dear Glow Club Member,</p>
      <p>We are delighted to announce the release of our newest handmade curation, created with extreme care and natural purity:</p>
      
      <div style="background-color: #F0F4F1; border: 1px solid #DCE6D4; border-radius: 16px; padding: 20px; margin: 20px 0; text-align: center;">
        ${
          productImage
            ? `<img src="${productImage}" alt="${productName}" style="max-width: 100%; height: auto; max-height: 220px; border-radius: 12px; object-fit: cover; margin-bottom: 15px; border: 1px solid #DCE6D4;" />`
            : ''
        }
        <h3 style="font-family: Georgia, serif; color: #1F3A24; font-size: 18px; margin: 5px 0 10px 0; font-style: italic;">${productName}</h3>
        <span style="font-family: Georgia, serif; font-size: 16px; font-weight: bold; color: #C8A96B; display: block; margin-bottom: 10px;">₹${productPrice}</span>
        <p style="margin: 5px 0 0 0; font-family: Arial, sans-serif; font-size: 12px; color: #2D2D2D; line-height: 1.5; text-align: left;">
          ${productDesc}
        </p>
      </div>

      <p>Each jar contains natural cold-pressed botanicals, wild-harvested herbs, and gentle botanical extracts. Absolutely zero synthetic parabens, petrochemicals, or sulfates.</p>
      
      <p>This fresh batch has finished its curing cycle and is ready for packaging. Since we cure our items in small batches, stock is highly limited.</p>
      
      <div style="text-align: center; margin: 30px 0 15px 0;">
        <a href="${FRONTEND_URL}/shop?category=${productCategory}" style="background-color: #1F3A24; color: #F8F5EF; font-family: Georgia, serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 50px; display: inline-block; letter-spacing: 0.1em; text-transform: uppercase; border: 1px solid #1F3A24;">Claim Yours Fresh From the Cure</a>
      </div>
    `;

    const htmlBody = wrapEmailTemplate(titleHeader, mainContentHtml, unsubscribeUrl);

    try {
      const transport = await initTransporter();
      if (transport) {
        const info = await transport.sendMail({
          from: `"Skin by Nature" <${process.env.FROM_EMAIL || 'glowclub@skinbynature.in'}>`,
          to: email,
          subject: `✨ Fresh Out of the Cure: Meet ${productName}!`,
          html: htmlBody,
        });

        if (nodemailer.getTestMessageUrl(info)) {
          console.log(`📧 Product Announcement Sandbox Link (${email}): ${nodemailer.getTestMessageUrl(info)}`);
        }
      } else {
        // Fallback logs
        console.log('========================================================================');
        console.log(`[MAIL BOX SIMULATOR] Launch Broadcast Sent To: ${email}`);
        console.log(`Subject: ✨ Fresh Out of the Cure: Meet ${productName}!`);
        console.log(`Excerpt: We launched ${productName} (₹${productPrice}).`);
        console.log('========================================================================');
      }
    } catch (err) {
      console.error(`Launch email announcement failed for ${email}:`, err.message);
    }
  }
};

// 3. Send Order Confirmation Email when a customer completes their order
export const sendOrderConfirmationEmail = async (order) => {
  try {
    let email = '';
    let name = '';

    if (order.user) {
      email = order.user.email;
      name = order.user.name;
    } else if (order.guestDetails) {
      email = order.guestDetails.email;
      name = order.guestDetails.name;
    }

    if (!email) return;

    const titleHeader = "Your Fresh Skincare Batch Order is Confirmed!";
    
    // Generate order products HTML list
    let productsHtml = '';
    if (order.products && order.products.length > 0) {
      productsHtml = `
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-family: Arial, sans-serif; font-size: 12px; color: #2D2D2D;">
          <thead>
            <tr style="border-bottom: 2px solid #DCE6D4; text-align: left; font-weight: bold; color: #1F3A24;">
              <th style="padding: 8px 0;">Item Name</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
              <th style="padding: 8px 0; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>
      `;
      
      for (const item of order.products) {
        const prodName = item.product ? item.product.name : 'skincare formulation';
        productsHtml += `
          <tr style="border-bottom: 1px solid #EAEAEA;">
            <td style="padding: 10px 0; font-weight: bold; color: #1F3A24;">${prodName}</td>
            <td style="padding: 10px; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px 0; text-align: right;">₹${item.price * item.quantity}</td>
          </tr>
        `;
      }

      // Calculate subtotal, shipping fee, and COD processing fee
      const computedSubtotal = order.products.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const shippingFee = (computedSubtotal >= 500 || computedSubtotal === 0) ? 0 : 49;
      const codCharge = (order.paymentMethod === 'COD' && computedSubtotal < 500) ? 49 : 0;
      const discountAmount = order.couponApplied ? order.couponApplied.discountAmount : 0;

      productsHtml += `
          </tbody>
          <tfoot>
            <tr style="font-size: 12px; color: #2D2D2D;">
              <td colspan="2" style="padding: 10px 0 0 0; text-align: left;">Subtotal</td>
              <td style="padding: 10px 0 0 0; text-align: right;">₹${computedSubtotal}</td>
            </tr>
      `;

      if (discountAmount > 0) {
        productsHtml += `
            <tr style="font-size: 12px; color: #C8A96B;">
              <td colspan="2" style="padding: 5px 0 0 0; text-align: left;">Coupon Discount (${order.couponApplied.code})</td>
              <td style="padding: 5px 0 0 0; text-align: right;">-₹${discountAmount}</td>
            </tr>
        `;
      }

      productsHtml += `
            <tr style="font-size: 12px; color: #2D2D2D;">
              <td colspan="2" style="padding: 5px 0 0 0; text-align: left;">Delivery Charges</td>
              <td style="padding: 5px 0 0 0; text-align: right;">${shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</td>
            </tr>
      `;

      if (codCharge > 0) {
        productsHtml += `
            <tr style="font-size: 12px; color: #C8A96B;">
              <td colspan="2" style="padding: 5px 0 0 0; text-align: left;">COD Processing Charge</td>
              <td style="padding: 5px 0 0 0; text-align: right;">₹${codCharge}</td>
            </tr>
        `;
      }

      const totalLabel = order.paymentMethod === 'COD' ? 'Total to be Paid' : 'Total Paid';
      productsHtml += `
            <tr style="font-weight: bold; font-size: 13px; color: #1F3A24; border-top: 1px solid #DCE6D4;">
              <td colspan="2" style="padding: 12px 0 0 0; text-align: left;">${totalLabel} (${order.paymentMethod})</td>
              <td style="padding: 12px 0 0 0; text-align: right; color: #C8A96B; font-family: Georgia, serif;">₹${order.totalPrice}</td>
            </tr>
          </tfoot>
        </table>
      `;
    }

    const trackUrl = `${FRONTEND_URL}/track-order?orderId=${order._id}`;
    const mainContentHtml = `
      <p>Dear ${name},</p>
      <p>Thank you for shopping with <strong>Skin by Nature</strong>! We have received your order, and our formulation experts are currently prepping your fresh dewy skincare batches for dispatch.</p>
      
      <div style="background-color: #F0F4F1; border: 1px solid #DCE6D4; border-radius: 16px; padding: 15px 20px; margin: 20px 0;">
        <span style="font-size: 11px; text-transform: uppercase; tracking-wider; font-weight: bold; color: #C8A96B; display: block; margin-bottom: 5px;">Order Summary</span>
        <span style="font-family: monospace; font-size: 11px; color: #1F3A24; display: block;">ID: #${order._id}</span>
        <span style="font-family: Arial, sans-serif; font-size: 11px; color: #2D2D2D; display: block; margin-top: 5px;">
          Shipping Address: ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}
        </span>
      </div>

      ${productsHtml}

      <p>Your skincare is hand-milled, handfilled, and shipped in micro-batches countrywide to preserve absolute botanical freshness and enzyme potency. We will send you another email as soon as your batch has been packed and handed over to our dewy delivery partners.</p>
      
      <div style="text-align: center; margin: 30px 0 15px 0;">
        <a href="${trackUrl}" style="background-color: #1F3A24; color: #F8F5EF; font-family: Georgia, serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 50px; display: inline-block; letter-spacing: 0.1em; text-transform: uppercase; border: 1px solid #1F3A24;">Track Order Delivery</a>
      </div>
    `;

    const htmlBody = wrapEmailTemplate(titleHeader, mainContentHtml);

    const transport = await initTransporter();
    if (transport) {
      const info = await transport.sendMail({
        from: `"Skin by Nature" <${process.env.FROM_EMAIL || 'glowclub@skinbynature.in'}>`,
        to: email,
        subject: `🌿 Order Confirmed! — Skin by Nature (Ref: #${order._id.toString().substring(0, 8)})`,
        html: htmlBody,
      });

      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`📧 Order Confirmation Sandbox Link (${email}): ${nodemailer.getTestMessageUrl(info)}`);
      }
    } else {
      console.log('========================================================================');
      console.log(`[MAIL BOX SIMULATOR] Order Confirmation Email Sent To: ${email}`);
      console.log(`Subject: 🌿 Order Confirmed! — Skin by Nature (Ref: #${order._id.toString().substring(0, 8)})`);
      console.log(`Excerpt: Order #${order._id} for ₹${order.totalPrice} is confirmed.`);
      console.log('========================================================================');
    }
  } catch (error) {
    console.error(`Order Confirmation email failed to send for order ${order._id}:`, error.message);
  }
};

// 4. Send Order Shipped Email
export const sendOrderShippedEmail = async (order) => {
  try {
    let email = '';
    let name = '';

    if (order.user) {
      email = order.user.email;
      name = order.user.name;
    } else if (order.guestDetails) {
      email = order.guestDetails.email;
      name = order.guestDetails.name;
    }

    if (!email) return;

    const titleHeader = "Your Skincare Batch has Been Dispatched! 🚚";
    const trackUrl = `${FRONTEND_URL}/track-order?orderId=${order._id}`;
    
    const mainContentHtml = `
      <p>Dear ${name},</p>
      <p>Excellent news! Your fresh handmade botanical batches have been carefully packed, labeled, and shipped out for delivery.</p>
      
      <div style="background-color: #F0F4F1; border: 1px solid #DCE6D4; border-radius: 16px; padding: 15px 20px; margin: 20px 0;">
        <span style="font-size: 11px; text-transform: uppercase; tracking-wider; font-weight: bold; color: #C8A96B; display: block; margin-bottom: 5px;">Order Tracking Details</span>
        <span style="font-family: monospace; font-size: 11px; color: #1F3A24; display: block;">ID: #${order._id}</span>
        <span style="font-family: Arial, sans-serif; font-size: 11px; color: #2D2D2D; display: block; margin-top: 5px;">
          Fulfillment Status: Dispatched & In Transit
        </span>
      </div>

      <p>Your products are now on their way, preserving cellular nutrients for dewy skin wellness. You can check the live tracking timeline and courier delivery status at any time using the link below.</p>
      
      <div style="text-align: center; margin: 30px 0 15px 0;">
        <a href="${trackUrl}" style="background-color: #1F3A24; color: #F8F5EF; font-family: Georgia, serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 50px; display: inline-block; letter-spacing: 0.1em; text-transform: uppercase; border: 1px solid #1F3A24;">Track Shipment Live</a>
      </div>
    `;

    const htmlBody = wrapEmailTemplate(titleHeader, mainContentHtml);

    const transport = await initTransporter();
    if (transport) {
      const info = await transport.sendMail({
        from: `"Skin by Nature" <${process.env.FROM_EMAIL || 'glowclub@skinbynature.in'}>`,
        to: email,
        subject: `🚚 Order Dispatched! — Skin by Nature (Ref: #${order._id.toString().substring(0, 8)})`,
        html: htmlBody,
      });

      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`📧 Order Shipped Sandbox Link (${email}): ${nodemailer.getTestMessageUrl(info)}`);
      }
    } else {
      console.log('========================================================================');
      console.log(`[MAIL BOX SIMULATOR] Order Shipped Email Sent To: ${email}`);
      console.log(`Subject: 🚚 Order Dispatched! — Skin by Nature (Ref: #${order._id.toString().substring(0, 8)})`);
      console.log(`Excerpt: Order #${order._id} has been shipped.`);
      console.log('========================================================================');
    }
  } catch (error) {
    console.error(`Order Shipped email failed to send for order ${order._id}:`, error.message);
  }
};

// 5. Send Order Delivered & Thank You Review Request Email
export const sendOrderDeliveredEmail = async (order) => {
  try {
    let email = '';
    let name = '';

    if (order.user) {
      email = order.user.email;
      name = order.user.name;
    } else if (order.guestDetails) {
      email = order.guestDetails.email;
      name = order.guestDetails.name;
    }

    if (!email) return;

    const titleHeader = "Your Dewy Care Batch has Arrived! 🌿🚿";
    const shopUrl = `${FRONTEND_URL}/shop`;
    
    const mainContentHtml = `
      <p>Dear ${name},</p>
      <p>We hope you are loving your fresh batch of dewy botanical formulations! Your order <strong>#${order._id}</strong> has been marked as successfully delivered.</p>
      
      <p>All Skin by Nature soaps, serums, and scrubs are handcrafted in fresh, organic micro-batches. Because we are a small business focusing on gentle care, your support and honest feedback mean the world to us.</p>
      
      <p>Could you spare a brief moment to thank our batch formulation masters and leave a dewy product review? Hearing about your skin's glow helps us continue crafting organic luxury skincare.</p>
      
      <div style="text-align: center; margin: 30px 0 15px 0;">
        <a href="${shopUrl}" style="background-color: #C8A96B; color: #1F3A24; font-family: Georgia, serif; font-size: 12px; font-weight: bold; text-decoration: none; padding: 12px 28px; border-radius: 50px; display: inline-block; letter-spacing: 0.1em; text-transform: uppercase; border: 1px solid #C8A96B;">Review Your Skincare</a>
      </div>

      <p>Thank you again for supporting handmade botanical skincare. Enjoy your glowing routines!</p>
    `;

    const htmlBody = wrapEmailTemplate(titleHeader, mainContentHtml);

    const transport = await initTransporter();
    if (transport) {
      const info = await transport.sendMail({
        from: `"Skin by Nature" <${process.env.FROM_EMAIL || 'glowclub@skinbynature.in'}>`,
        to: email,
        subject: `✨ Batch Delivered! Leave a dewy review — Skin by Nature`,
        html: htmlBody,
      });

      if (nodemailer.getTestMessageUrl(info)) {
        console.log(`📧 Order Delivered Sandbox Link (${email}): ${nodemailer.getTestMessageUrl(info)}`);
      }
    } else {
      console.log('========================================================================');
      console.log(`[MAIL BOX SIMULATOR] Order Delivered Email Sent To: ${email}`);
      console.log(`Subject: ✨ Batch Delivered! Leave a dewy review — Skin by Nature`);
      console.log(`Excerpt: Order #${order._id} has been delivered. Review requested.`);
      console.log('========================================================================');
    }
  } catch (error) {
    console.error(`Order Delivered email failed to send for order ${order._id}:`, error.message);
  }
};
