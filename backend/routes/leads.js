const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const Lead = require('../models/Lead');

// ─── Nodemailer transporter ───────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  logger: true,
  debug: true,
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── AI Classification (simple rule-based + optional Claude call) ─────────────
function classifyLead(requirement) {
  const text = requirement.toLowerCase();
  let category = 'General Inquiry';
  let priority = 'Medium';

  if (text.includes('ai') || text.includes('chatbot') || text.includes('automation') || text.includes('machine learning') || text.includes('ml')) {
    category = 'AI Automation';
    priority = 'High';
  } else if (text.includes('website') || text.includes('web') || text.includes('frontend') || text.includes('react') || text.includes('ui')) {
    category = 'Web Development';
    priority = 'Medium';
  } else if (text.includes('mobile') || text.includes('app') || text.includes('android') || text.includes('ios')) {
    category = 'Mobile Development';
    priority = 'High';
  } else if (text.includes('cloud') || text.includes('aws') || text.includes('devops') || text.includes('deploy') || text.includes('hosting')) {
    category = 'Cloud & DevOps';
    priority = 'Medium';
  } else if (text.includes('data') || text.includes('analytics') || text.includes('dashboard') || text.includes('report')) {
    category = 'Data & Analytics';
    priority = 'Medium';
  } else if (text.includes('urgent') || text.includes('asap') || text.includes('immediately') || text.includes('critical')) {
    priority = 'High';
  } else if (text.includes('explore') || text.includes('interested') || text.includes('inquiry') || text.includes('info')) {
    priority = 'Low';
  }

  return { category, priority };
}

// ─── POST /api/leads — Submit form ───────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, requirement } = req.body;
    console.log('[lead:create] Incoming lead submission', {
      name,
      email,
      phone,
      company: company || '',
      requirementLength: requirement ? requirement.length : 0,
    });

    if (!name || !email || !phone || !requirement) {
      console.warn('[lead:create] Validation failed for incoming submission');
      return res.status(400).json({ error: 'Name, email, phone, and requirement are required.' });
    }

    const trackingId = uuidv4();
    const { category, priority } = classifyLead(requirement);

    const lead = await Lead.create({
      name, email, phone,
      company: company || '',
      requirement,
      trackingId,
      aiCategory: category,
      aiPriority: priority,
    });
    console.log('[lead:create] Lead saved to database', {
      leadId: lead._id.toString(),
      trackingId,
      category,
      priority,
    });

    // Build tracking URLs
    const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
    const pixelUrl = `${BASE_URL}/api/track/open/${trackingId}`;
    const clickUrl = `${BASE_URL}/api/track/click/${trackingId}`;
    const learnMoreUrl = `${FRONTEND_URL}/analytics`; // destination after click redirect

    // Build email HTML
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: #1e1b4b; color: #fff; padding: 30px 40px; }
    .header h1 { margin: 0; font-size: 24px; }
    .body { padding: 30px 40px; color: #333; }
    .body p { line-height: 1.6; }
    .requirement-box { background: #f0f0ff; border-left: 4px solid #6366f1; padding: 15px 20px; border-radius: 5px; margin: 20px 0; }
    .btn { display: inline-block; background: #6366f1; color: #fff; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .ai-badge { display: inline-block; background: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 4px 12px; border-radius: 20px; font-size: 13px; margin: 4px; }
    .footer { background: #f9f9f9; padding: 20px 40px; font-size: 12px; color: #888; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎯 LeadTracker</h1>
      <p style="margin:5px 0 0;opacity:0.8">Thank you for reaching out!</p>
    </div>
    <div class="body">
      <p>Hi <strong>${name}</strong>,</p>
      <p>We've received your inquiry and our team will get back to you shortly.</p>
      <p>Here's a summary of what you shared with us:</p>
      <div class="requirement-box">
        <strong>Your Requirement:</strong><br>
        "${requirement}"
      </div>
      <p>
        <span class="ai-badge">📂 ${category}</span>
        <span class="ai-badge">⚡ Priority: ${priority}</span>
      </p>
      <p>Want to learn more about how we can help you?</p>
      <a href="${clickUrl}" class="btn">Learn More →</a>
      <p style="color:#888;font-size:13px;">If the button doesn't work, copy this link: <br>${clickUrl}</p>
    </div>
    <div class="footer">
      <p>LeadTracker &bull; This email was sent to ${email}</p>
      <p>© 2025 LeadTracker. All rights reserved.</p>
    </div>
  </div>
  <!-- Tracking pixel -->
  <img src="${pixelUrl}" width="1" height="1" style="display:none" alt="" />
</body>
</html>
    `;

    // Send email
    try {
      console.log('[lead:email] Attempting email send', {
        leadId: lead._id.toString(),
        to: email,
        emailUserConfigured: Boolean(process.env.EMAIL_USER),
        emailPassConfigured: Boolean(process.env.EMAIL_PASS),
      });

      await transporter.sendMail({
        from: `"LeadTracker" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Hi ${name}, we received your inquiry!`,
        html: emailHtml,
      });

      console.log('[lead:email] Email sent successfully', {
        leadId: lead._id.toString(),
        to: email,
      });

      await Lead.findByIdAndUpdate(lead._id, { emailSent: true, emailSentAt: new Date() });
      console.log('[lead:email] Lead marked as emailSent', {
        leadId: lead._id.toString(),
      });
    } catch (mailErr) {
      console.error('[lead:email] Email sending failed', {
        leadId: lead._id.toString(),
        to: email,
        message: mailErr.message,
        code: mailErr.code || null,
        command: mailErr.command || null,
        response: mailErr.response || null,
      });
      // Don't fail the whole request if mail fails
    }

    res.status(201).json({
      success: true,
      message: 'Lead submitted successfully! Check your email.',
      data: {
        id: lead._id,
        name: lead.name,
        aiCategory: category,
        aiPriority: priority,
      }
    });
  } catch (err) {
    console.error('Lead submission error:', err);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// ─── GET /api/track/open/:trackingId — Email open pixel ──────────────────────
router.get('/open/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    await Lead.findOneAndUpdate(
      { trackingId },
      {
        emailOpened: true,
        $set: { emailOpenedAt: new Date() },
        $inc: { openCount: 1 },
      }
    );
  } catch (err) {
    // Silently fail
  }
  // Return a 1x1 transparent GIF
  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.set('Content-Type', 'image/gif');
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.send(pixel);
});

// ─── GET /api/track/click/:trackingId — Link click redirect ──────────────────
router.get('/click/:trackingId', async (req, res) => {
  try {
    const { trackingId } = req.params;
    await Lead.findOneAndUpdate(
      { trackingId },
      {
        linkClicked: true,
        $set: { linkClickedAt: new Date() },
        $inc: { clickCount: 1 },
      }
    );
  } catch (err) {
    // Silently fail
  }
  const destination = process.env.REDIRECT_URL || process.env.FRONTEND_URL || 'http://localhost:3000';
  res.redirect(destination);
});

// ─── GET /api/leads — All leads (for dashboard table) ────────────────────────
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ submittedAt: -1 }).limit(100);
    res.json({ success: true, data: leads });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch leads.' });
  }
});

// ─── GET /api/leads/analytics — Aggregate stats ──────────────────────────────
router.get('/analytics', async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const emailsSent = await Lead.countDocuments({ emailSent: true });
    const emailsOpened = await Lead.countDocuments({ emailOpened: true });
    const linksClicked = await Lead.countDocuments({ linkClicked: true });

    const openRate = emailsSent > 0 ? ((emailsOpened / emailsSent) * 100).toFixed(1) : 0;
    const clickRate = emailsSent > 0 ? ((linksClicked / emailsSent) * 100).toFixed(1) : 0;

    // Category breakdown
    const categoryBreakdown = await Lead.aggregate([
      { $match: { aiCategory: { $ne: '' } } },
      { $group: { _id: '$aiCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Priority breakdown
    const priorityBreakdown = await Lead.aggregate([
      { $match: { aiPriority: { $ne: '' } } },
      { $group: { _id: '$aiPriority', count: { $sum: 1 } } }
    ]);

    // Daily submissions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dailyLeads = await Lead.aggregate([
      { $match: { submittedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$submittedAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalLeads,
        emailsSent,
        emailsOpened,
        linksClicked,
        openRate: parseFloat(openRate),
        clickRate: parseFloat(clickRate),
        categoryBreakdown,
        priorityBreakdown,
        dailyLeads,
      }
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics.' });
  }
});

module.exports = router;
