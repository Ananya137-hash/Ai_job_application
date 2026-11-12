import os
import ssl
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

logger = logging.getLogger("applibot-backend.email-service")

def send_account_deletion_email(to_email: str, code: str) -> dict:
    """
    Sends a security verification email containing the 6-digit account deletion code.
    If SMTP credentials (SMTP_USER, SMTP_PASSWORD) are set in Backend/.env,
    delivers via live SMTP (e.g. Gmail). Otherwise, logs the code in dev mode.
    """
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER") or os.getenv("GMAIL_ADDRESS")
    smtp_pass = os.getenv("SMTP_PASSWORD") or os.getenv("GMAIL_APP_PASSWORD")

    # Beautiful HTML email template matching Corporate Cloud theme
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {{
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #F7F9FC;
          margin: 0;
          padding: 24px;
        }}
        .container {{
          max-width: 520px;
          margin: 0 auto;
          background-color: #FFFFFF;
          border-radius: 16px;
          border: 1px solid #D1DDEB;
          overflow: hidden;
          box-shadow: 0 4px 12px rgba(11, 37, 69, 0.06);
        }}
        .header {{
          background-color: #0B2545;
          padding: 24px;
          text-align: center;
          color: #FFFFFF;
        }}
        .header h1 {{
          margin: 0;
          font-size: 20px;
          letter-spacing: -0.5px;
        }}
        .content {{
          padding: 32px 28px;
          color: #0B2545;
          line-height: 1.6;
        }}
        .alert-box {{
          background-color: #FEF2F2;
          border: 1px solid #FCA5A5;
          color: #991B1B;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 13px;
          margin-bottom: 24px;
        }}
        .otp-code {{
          background-color: #EEF2F7;
          border: 2px dashed #1D4ED8;
          color: #1D4ED8;
          font-size: 32px;
          font-weight: 700;
          letter-spacing: 6px;
          text-align: center;
          padding: 18px;
          border-radius: 12px;
          margin: 24px 0;
          font-family: monospace;
        }}
        .footer {{
          padding: 20px;
          background-color: #F7F9FC;
          border-top: 1px solid #EEF2F7;
          font-size: 12px;
          color: #8DA9C4;
          text-align: center;
        }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>AppliBot AI Security</h1>
        </div>
        <div class="content">
          <div class="alert-box">
            <strong>Warning: Permanent Account Deletion</strong><br>
            A request was initiated to delete the AppliBot account associated with <strong>{to_email}</strong>.
          </div>
          <p style="font-size: 14px; color: #475569;">
            To confirm this permanent action, enter the following 6-digit confirmation code in your AppliBot Profile Settings:
          </p>
          <div class="otp-code">{code}</div>
          <p style="font-size: 13px; color: #64748B;">
            This code will expire in <strong>10 minutes</strong>. Once confirmed, all your candidate profiles, uploaded resumes, and application tracking history will be permanently erased.
          </p>
          <p style="font-size: 12px; color: #94A3B8; margin-top: 24px;">
            If you did not initiate this request, you can safely ignore this email. Your account remains secure.
          </p>
        </div>
        <div class="footer">
          &copy; AppliBot AI &bull; Automated Job Search & Application Platform
        </div>
      </div>
    </body>
    </html>
    """

    if smtp_user and smtp_pass:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = f"AppliBot Security: Your Account Deletion Code ({code})"
            msg["From"] = f"AppliBot AI <{smtp_user}>"
            msg["To"] = to_email

            text_fallback = f"Your AppliBot account deletion confirmation code is: {code}\nThis code expires in 10 minutes."
            msg.attach(MIMEText(text_fallback, "plain"))
            msg.attach(MIMEText(html_content, "html"))

            if smtp_port == 465:
                context = ssl.create_default_context()
                with smtplib.SMTP_SSL(smtp_host, smtp_port, context=context) as server:
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(smtp_user, [to_email], msg.as_string())
            else:
                with smtplib.SMTP(smtp_host, smtp_port) as server:
                    server.starttls()
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(smtp_user, [to_email], msg.as_string())

            logger.info(f"Live SMTP email sent to {to_email} with deletion code.")
            return {"sent": True, "mode": "live", "message": f"Confirmation code delivered to {to_email}"}
        except Exception as e:
            logger.error(f"Failed to send email via SMTP: {e}. Falling back to dev mode log.")
            # Fall back to logging code
            return {
                "sent": False,
                "mode": "dev",
                "code": code,
                "message": f"SMTP error ({e}). Code generated and logged."
            }
    else:
        # Development mode / no SMTP configured:
        print("\n" + "="*60)
        print(f"[SECURITY NOTIFICATION - ACCOUNT DELETION OTP]")
        print(f"Recipient: {to_email}")
        print(f"Confirmation Code: {code}")
        print(f"(To send real emails, configure SMTP_USER & SMTP_PASSWORD in Backend/.env)")
        print("="*60 + "\n")
        logger.info(f"[DEV MODE] Account deletion code for {to_email}: {code}")
        return {
            "sent": True,
            "mode": "dev",
            "code": code,
            "message": f"Confirmation code generated for {to_email}."
        }
