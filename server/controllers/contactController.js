const nodemailer = require('nodemailer');

const sendContactEmail = async (req, res) => {
    try {
        const { email, name, request, subject, ...otherDetails } = req.body;

        // Define transport defaults (assuming Gmail for contactspotlytt@gmail.com)
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com',
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.GMAIL_USER || 'contactspotlytt@gmail.com',
                pass: process.env.GMAIL_APP_PASSWORD
            }
        });

        const finalName = name || (otherDetails.firstName ? `${otherDetails.firstName} ${otherDetails.lastName || ''}`.trim() : 'User');
        const finalRequest = request || otherDetails.message || otherDetails.description || 'No specific message provided';

        // Filter out these duplicate keys from otherDetails if they are used as fallbacks
        if (!name && otherDetails.firstName) {
            delete otherDetails.firstName;
            delete otherDetails.lastName;
        }
        if (!request) {
            delete otherDetails.message;
            delete otherDetails.description;
        }

        const messageBody = Object.entries(otherDetails || {})
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n');

        const detailsText = messageBody ? `\n\nOther Details:\n${messageBody}` : '';
        const bodyText = `New Message from ${finalName} (${email || 'No email provided'})\n\nRequest/Message:\n${finalRequest}${detailsText}`;

        const mailOptions = {
            from: process.env.GMAIL_USER || 'contactspotlytt@gmail.com',
            to: process.env.GMAIL_USER || 'contactspotlytt@gmail.com', // sending to yourself
            subject: subject || 'New Contact Form Submission - Spotlytt',
            text: bodyText
        };

        await transporter.sendMail(mailOptions);

        return res.status(200).json({ message: 'Email sent successfully' });
    } catch (error) {
        console.error('Error sending contact email:', error);
        return res.status(500).json({ error: 'Failed to send email securely', details: error.message });
    }
};

module.exports = {
    sendContactEmail
};
