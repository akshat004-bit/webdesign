const sgMail = require('@sendgrid/mail');
const fs = require('fs').promises;
const path = require('path');

// Set SendGrid API key
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

// Email templates
const emailTemplates = {
  'email-verification': {
    subject: 'Verify Your Email - HackPlatform',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Inter', Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1d4ed8; font-size: 28px; margin: 0;">HackPlatform</h1>
            <p style="color: #6b7280; margin: 5px 0 0;">Code. Compete. Create.</p>
          </div>
          
          <h2 style="color: #111827; font-size: 24px; margin-bottom: 20px;">Welcome {{firstName}}!</h2>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Thank you for joining our hackathon! To get started and access all features, please verify your email address.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{verificationLink}}" 
               style="background: #2563eb; color: white; text-decoration: none; padding: 14px 28px; 
                      border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px;">
              Verify Email Address
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin-top: 25px;">
            If you didn't create this account, you can safely ignore this email.
            <br><br>
            The verification link will expire in 24 hours.
          </p>
          
          <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              © 2024 HackPlatform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  },

  'password-reset': {
    subject: 'Password Reset Request - HackPlatform',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Inter', Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1d4ed8; font-size: 28px; margin: 0;">HackPlatform</h1>
            <p style="color: #6b7280; margin: 5px 0 0;">Code. Compete. Create.</p>
          </div>
          
          <h2 style="color: #111827; font-size: 24px; margin-bottom: 20px;">Password Reset Request</h2>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Hello {{firstName}},
            <br><br>
            We received a request to reset your password. Click the button below to create a new password:
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{resetLink}}" 
               style="background: #dc2626; color: white; text-decoration: none; padding: 14px 28px; 
                      border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin-top: 25px;">
            If you didn't request this password reset, you can safely ignore this email.
            <br><br>
            This link will expire in 10 minutes for security reasons.
          </p>
          
          <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              © 2024 HackPlatform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  },

  'team-invitation': {
    subject: 'Team Invitation - HackPlatform',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Inter', Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1d4ed8; font-size: 28px; margin: 0;">HackPlatform</h1>
            <p style="color: #6b7280; margin: 5px 0 0;">Code. Compete. Create.</p>
          </div>
          
          <h2 style="color: #111827; font-size: 24px; margin-bottom: 20px;">You're Invited!</h2>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Hello {{firstName}},
            <br><br>
            <strong>{{teamLeader}}</strong> has invited you to join team <strong>"{{teamName}}"</strong> for our hackathon!
          </p>
          
          <div style="background: #f3f4f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
            <h3 style="color: #1f2937; margin: 0 0 10px;">Team Details:</h3>
            <p style="color: #4b5563; margin: 5px 0;"><strong>Team:</strong> {{teamName}}</p>
            <p style="color: #4b5563; margin: 5px 0;"><strong>Theme:</strong> {{teamTheme}}</p>
            <p style="color: #4b5563; margin: 5px 0;"><strong>Team Code:</strong> {{teamCode}}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{joinLink}}" 
               style="background: #059669; color: white; text-decoration: none; padding: 14px 28px; 
                      border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px;">
              Join Team
            </a>
          </div>
          
          <p style="color: #6b7280; font-size: 14px; line-height: 1.5; margin-top: 25px;">
            Don't want to join this team? You can safely ignore this email.
          </p>
          
          <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              © 2024 HackPlatform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  },

  'deadline-reminder': {
    subject: 'Deadline Reminder - HackPlatform',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Inter', Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1d4ed8; font-size: 28px; margin: 0;">HackPlatform</h1>
            <p style="color: #6b7280; margin: 5px 0 0;">Code. Compete. Create.</p>
          </div>
          
          <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin-bottom: 25px;">
            <h2 style="color: #92400e; font-size: 20px; margin: 0 0 10px;">⏰ Deadline Approaching</h2>
            <p style="color: #78350f; margin: 0; font-weight: 500;">{{deadlineType}} deadline is in {{timeRemaining}}</p>
          </div>
          
          <p style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            Hello {{firstName}},
            <br><br>
            This is a friendly reminder that the {{deadlineType}} deadline is approaching fast!
          </p>
          
          <div style="background: #f3f4f6; border-radius: 8px; padding: 20px; margin: 25px 0;">
            <h3 style="color: #1f2937; margin: 0 0 15px;">What you need to do:</h3>
            <ul style="color: #4b5563; margin: 0; padding-left: 20px;">
              {{#each tasks}}
              <li style="margin: 8px 0;">{{this}}</li>
              {{/each}}
            </ul>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{dashboardLink}}" 
               style="background: #2563eb; color: white; text-decoration: none; padding: 14px 28px; 
                      border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px;">
              Go to Dashboard
            </a>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              © 2024 HackPlatform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `
  }
};

/**
 * Replace template variables in HTML content
 * @param {string} html - HTML template content
 * @param {object} context - Variables to replace
 * @returns {string} - Processed HTML
 */
const processTemplate = (html, context = {}) => {
  let processedHtml = html;
  
  // Replace simple variables {{variable}}
  for (const [key, value] of Object.entries(context)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    processedHtml = processedHtml.replace(regex, value || '');
  }
  
  // Handle arrays with {{#each}} syntax (simple implementation)
  const eachRegex = /{{#each\s+(\w+)}}(.*?){{\/each}}/gs;
  processedHtml = processedHtml.replace(eachRegex, (match, arrayName, template) => {
    const array = context[arrayName];
    if (!Array.isArray(array)) return '';
    
    return array.map(item => {
      return template.replace(/{{this}}/g, item);
    }).join('');
  });
  
  return processedHtml;
};

/**
 * Send email using SendGrid
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.template - Template name
 * @param {Object} options.context - Template variables
 * @param {string} options.html - Custom HTML content (if not using template)
 */
const sendEmail = async ({ to, subject, template, context = {}, html = null }) => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured, email not sent');
      return;
    }

    let emailHtml = html;
    let emailSubject = subject;

    // Use template if provided
    if (template && emailTemplates[template]) {
      emailHtml = processTemplate(emailTemplates[template].html, context);
      emailSubject = emailTemplates[template].subject;
    }

    const msg = {
      to,
      from: {
        email: process.env.EMAIL_FROM || 'noreply@hackplatform.com',
        name: process.env.EMAIL_FROM_NAME || 'HackPlatform'
      },
      subject: emailSubject,
      html: emailHtml
    };

    await sgMail.send(msg);
    console.log(`Email sent successfully to ${to}`);

  } catch (error) {
    console.error('Email sending failed:', error);
    
    if (error.response) {
      console.error('SendGrid error:', error.response.body);
    }
    
    throw error;
  }
};

/**
 * Send bulk emails
 * @param {Array} emails - Array of email objects
 */
const sendBulkEmails = async (emails) => {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('SendGrid API key not configured, bulk emails not sent');
      return;
    }

    const messages = emails.map(({ to, subject, template, context = {}, html = null }) => {
      let emailHtml = html;
      let emailSubject = subject;

      if (template && emailTemplates[template]) {
        emailHtml = processTemplate(emailTemplates[template].html, context);
        emailSubject = emailTemplates[template].subject;
      }

      return {
        to,
        from: {
          email: process.env.EMAIL_FROM || 'noreply@hackplatform.com',
          name: process.env.EMAIL_FROM_NAME || 'HackPlatform'
        },
        subject: emailSubject,
        html: emailHtml
      };
    });

    await sgMail.send(messages);
    console.log(`Bulk emails sent successfully to ${emails.length} recipients`);

  } catch (error) {
    console.error('Bulk email sending failed:', error);
    throw error;
  }
};

/**
 * Send announcement email to users
 * @param {Array} users - Array of user objects
 * @param {Object} announcement - Announcement object
 */
const sendAnnouncementEmail = async (users, announcement) => {
  const emails = users.map(user => ({
    to: user.email,
    subject: `Announcement: ${announcement.title}`,
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: 'Inter', Arial, sans-serif; background-color: #f9fafb; padding: 20px;">
        <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1d4ed8; font-size: 28px; margin: 0;">HackPlatform</h1>
            <p style="color: #6b7280; margin: 5px 0 0;">Code. Compete. Create.</p>
          </div>
          
          <div style="background: ${announcement.priority === 'critical' ? '#fef2f2' : announcement.priority === 'high' ? '#fef3c7' : '#f0f9ff'}; 
                      border-left: 4px solid ${announcement.priority === 'critical' ? '#dc2626' : announcement.priority === 'high' ? '#f59e0b' : '#2563eb'}; 
                      padding: 20px; margin-bottom: 25px;">
            <h2 style="margin: 0 0 10px; color: #1f2937;">${announcement.title}</h2>
            <p style="margin: 0; color: #4b5563; font-size: 14px; text-transform: uppercase; font-weight: 600;">
              ${announcement.type.replace('-', ' ')} • ${announcement.priority} priority
            </p>
          </div>
          
          <div style="color: #374151; font-size: 16px; line-height: 1.6; margin-bottom: 25px;">
            ${announcement.content.replace(/\n/g, '<br>')}
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" 
               style="background: #2563eb; color: white; text-decoration: none; padding: 14px 28px; 
                      border-radius: 8px; font-weight: 600; display: inline-block; font-size: 16px;">
              View Dashboard
            </a>
          </div>
          
          <div style="border-top: 1px solid #e5e7eb; margin-top: 30px; padding-top: 20px; text-align: center;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              © 2024 HackPlatform. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    `,
    context: {
      firstName: user.firstName
    }
  }));

  await sendBulkEmails(emails);
};

/**
 * Validate email address
 * @param {string} email - Email to validate
 * @returns {boolean} - Whether email is valid
 */
const validateEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  sendAnnouncementEmail,
  validateEmail,
  emailTemplates
};