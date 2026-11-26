
export const OtpVerification = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Email - Internlogy</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F7FB;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F4F7FB;padding:35px 12px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden;">

          <tr>
            <td style="padding:28px 35px;background:#FFFFFF;border-bottom:1px solid #E2E8F0;">
              <span style="font-size:25px;font-weight:bold;color:#2563EB;">Internlogy</span>
              <span style="display:block;margin-top:5px;font-size:11px;letter-spacing:1.5px;color:#64748B;">LEARN. GROW. SUCCEED.</span>
            </td>
          </tr>

          <tr>
            <td style="padding:40px 35px 20px;">
              <p style="font-size:15px;color:#334155;">Hello {{name}},</p>

              <h1 style="font-size:25px;line-height:1.3;color:#0F172A;margin:20px 0 12px;">
                Verify your email address
              </h1>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                We received a request to verify your email address.
                Please use the verification code below to continue.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0;">
                <tr>
                  <td align="center" style="background:#EFF6FF;border:1px dashed #93C5FD;border-radius:10px;padding:25px;">
                    <p style="margin:0 0 12px;font-size:12px;color:#64748B;letter-spacing:1px;">
                      YOUR VERIFICATION CODE
                    </p>
                    <p style="margin:0;font-size:36px;font-weight:bold;letter-spacing:9px;color:#2563EB;">
                      {{otp}}
                    </p>
                    <p style="margin:12px 0 0;font-size:12px;color:#64748B;">
                      Valid for {{expiry_minutes}} minutes
                    </p>
                  </td>
                </tr>
              </table>

              <p style="font-size:13px;line-height:1.8;color:#64748B;">
                For your security, never share this OTP with anyone.
                Our team will never ask you for this code.
              </p>

              <p style="font-size:14px;color:#334155;margin-top:28px;">
                Regards,<br>
                <strong>Team Internlogy</strong>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 35px;background:#F8FAFC;border-top:1px solid #E2E8F0;">
              <p style="margin:0;font-size:12px;line-height:1.7;color:#94A3B8;text-align:center;">
                Need help? Contact us at
                <a href="mailto:{{support_email}}" style="color:#2563EB;text-decoration:none;">{{support_email}}</a>
                <br>
                © 2026 Internlogy. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
`

export const WelcomeEmail = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Internlogy</title>
</head>
<body style="margin:0;padding:0;background:#F4F7FB;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="padding:35px 12px;background:#F4F7FB;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden;">

          <tr>
            <td style="padding:28px 35px;border-bottom:1px solid #E2E8F0;">
              <span style="font-size:25px;font-weight:bold;color:#2563EB;">Internlogy</span>
              <span style="display:block;margin-top:5px;font-size:11px;letter-spacing:1.5px;color:#64748B;">LEARN. GROW. SUCCEED.</span>
            </td>
          </tr>

          <tr>
            <td style="padding:40px 35px 15px;">
              <div style="font-size:42px;margin-bottom:15px;">🎉</div>

              <h1 style="font-size:28px;line-height:1.3;color:#0F172A;margin:0 0 15px;">
                Welcome aboard, {{name}}!
              </h1>

              <p style="font-size:15px;line-height:1.8;color:#64748B;">
                We're excited to welcome you to <strong style="color:#2563EB;">Internlogy</strong>.
                Your account has been successfully created, and your learning journey starts here.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8FAFC;border-radius:9px;margin:25px 0;">
                <tr>
                  <td style="padding:22px;">
                    <p style="margin:0 0 15px;font-size:14px;font-weight:bold;color:#0F172A;">
                      Your Account Details
                    </p>

                    <p style="margin:8px 0;font-size:13px;color:#64748B;">
                      Full Name: <strong style="color:#334155;">{{name}}</strong>
                    </p>
                    <p style="margin:8px 0;font-size:13px;color:#64748B;">
                      Email Address: <strong style="color:#334155;">{{email}}</strong>
                    </p>
                    <p style="margin:8px 0;font-size:13px;color:#64748B;">
                      Registration Date: <strong style="color:#334155;">{{registration_date}}</strong>
                    </p>
                  </td>
                </tr>
              </table>

              <h2 style="font-size:18px;color:#0F172A;margin:28px 0 10px;">
                Your journey starts now!
              </h2>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Explore our training programs, discover new opportunities,
                access learning resources, and take the next step towards your career goals.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px 0;">
                <tr>
                  <td align="center" bgcolor="#2563EB" style="border-radius:7px;">
                    <a href="{{dashboard_url}}" target="_blank" style="display:inline-block;padding:15px 30px;font-size:14px;font-weight:bold;color:#FFFFFF;text-decoration:none;">
                      Explore Your Dashboard
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                We're glad you're here. Let's learn, grow, and achieve something great together!
              </p>

              <p style="font-size:14px;line-height:1.8;color:#334155;margin-top:25px;">
                Best Regards,<br>
                <strong>Team Internlogy</strong>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 35px;background:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;">
              <p style="font-size:12px;color:#94A3B8;line-height:1.7;margin:0;">
                Questions? We're here to help.<br>
                <a href="mailto:{{support_email}}" style="color:#2563EB;text-decoration:none;">{{support_email}}</a>
                <br><br>
                © 2026 Internlogy. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>

`

export const EnrollmentConfirmationEmail = `
    
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Enrollment Confirmed - Internlogy</title>
</head>
<body style="margin:0;padding:0;background:#F4F7FB;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="padding:35px 12px;background:#F4F7FB;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden;">

          <tr>
            <td style="padding:28px 35px;border-bottom:1px solid #E2E8F0;">
              <span style="font-size:25px;font-weight:bold;color:#2563EB;">Internlogy</span>
              <span style="display:block;margin-top:5px;font-size:11px;letter-spacing:1.5px;color:#64748B;">LEARN. GROW. SUCCEED.</span>
            </td>
          </tr>

          <tr>
            <td style="padding:38px 35px 15px;">

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
                <tr>
                  <td style="background:#DCFCE7;border-radius:30px;padding:9px 16px;">
                    <span style="font-size:12px;font-weight:bold;color:#15803D;">
                      ✓ ENROLLMENT CONFIRMED
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="font-size:27px;line-height:1.3;color:#0F172A;margin:0 0 15px;">
                Congratulations, {{name}}!
              </h1>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Your enrollment has been successfully confirmed.
                We're excited to have you join our
                <strong style="color:#2563EB;">{{program_name}}</strong> program.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;margin:25px 0;">
                <tr>
                  <td style="padding:22px;">
                    <h2 style="font-size:16px;color:#0F172A;margin:0 0 18px;">
                      Enrollment Details
                    </h2>

                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Student Name: <strong style="color:#334155;">{{name}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Program: <strong style="color:#334155;">{{program_name}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Enrollment ID: <strong style="color:#334155;">{{enrollment_id}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Start Date: <strong style="color:#334155;">{{start_date}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Duration: <strong style="color:#334155;">{{duration}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Enrollment Date: <strong style="color:#334155;">{{enrollment_date}}</strong>
                    </p>
                  </td>
                </tr>
              </table>

              <h2 style="font-size:17px;color:#0F172A;margin:28px 0 10px;">
                Your Official Offer Letter
              </h2>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Your official offer letter is attached to this email.
                Please download it and keep it for your records.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:9px;margin:20px 0;">
                <tr>
                  <td style="padding:18px;">
                    <p style="margin:0;font-size:14px;font-weight:bold;color:#1D4ED8;">
                      📎 Offer Letter Attached
                    </p>
                    <p style="margin:7px 0 0;font-size:12px;color:#64748B;">
                      Please check the attachment section of this email.
                    </p>
                  </td>
                </tr>
              </table>

              <h2 style="font-size:17px;color:#0F172A;margin:28px 0 10px;">
                What's Next?
              </h2>

              <p style="font-size:14px;line-height:1.9;color:#64748B;">
                1. Download your offer letter.<br>
                2. Visit your student dashboard.<br>
                3. Review your program details and schedule.<br>
                4. Stay connected for important updates.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:25px 0;">
                <tr>
                  <td bgcolor="#2563EB" style="border-radius:7px;">
                    <a href="{{dashboard_url}}" target="_blank" style="display:inline-block;padding:15px 28px;font-size:14px;font-weight:bold;color:#FFFFFF;text-decoration:none;">
                      Go to My Dashboard
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size:14px;line-height:1.8;color:#334155;margin-top:25px;">
                We wish you a successful and rewarding learning journey!
                <br><br>
                Best Regards,<br>
                <strong>Team Internlogy</strong>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 35px;background:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;">
              <p style="font-size:12px;color:#94A3B8;line-height:1.7;margin:0;">
                For assistance, contact
                <a href="mailto:{{support_email}}" style="color:#2563EB;text-decoration:none;">{{support_email}}</a>
                <br>
                © 2026 Internlogy. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>

`

export const ProgramCompletionEmail = `
    
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Congratulations - Program Completed</title>
</head>
<body style="margin:0;padding:0;background:#F4F7FB;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="padding:35px 12px;background:#F4F7FB;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden;">

          <tr>
            <td style="padding:28px 35px;border-bottom:1px solid #E2E8F0;">
              <span style="font-size:25px;font-weight:bold;color:#2563EB;">Internlogy</span>
              <span style="display:block;margin-top:5px;font-size:11px;letter-spacing:1.5px;color:#64748B;">LEARN. GROW. SUCCEED.</span>
            </td>
          </tr>

          <tr>
            <td style="padding:40px 35px 20px;">

              <div style="text-align:center;padding:10px 0 25px;">
                <div style="font-size:55px;">🎓</div>
                <p style="font-size:11px;letter-spacing:2px;font-weight:bold;color:#2563EB;margin:15px 0 10px;">
                  A MILESTONE WORTH CELEBRATING
                </p>
                <h1 style="font-size:27px;line-height:1.3;color:#0F172A;margin:0;">
                  Congratulations, {{name}}!
                </h1>
                <p style="font-size:15px;color:#64748B;line-height:1.7;margin-top:12px;">
                  You've successfully completed your program!
                </p>
              </div>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                We're incredibly proud of your dedication and commitment
                throughout your learning journey.
              </p>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Completing <strong style="color:#2563EB;">{{program_name}}</strong>
                is an important achievement. We hope the knowledge and
                experience you've gained help you take the next step in your career.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;margin:25px 0;">
                <tr>
                  <td style="padding:22px;">
                    <p style="font-size:12px;font-weight:bold;letter-spacing:1px;color:#2563EB;margin:0 0 17px;">
                      COMPLETION DETAILS
                    </p>

                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Student: <strong style="color:#1E293B;">{{name}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Program: <strong style="color:#1E293B;">{{program_name}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Completion Date: <strong style="color:#1E293B;">{{completion_date}}</strong>
                    </p>
                    <p style="font-size:13px;color:#64748B;margin:10px 0;">
                      Certificate ID: <strong style="color:#1E293B;">{{certificate_id}}</strong>
                    </p>
                  </td>
                </tr>
              </table>

              <h2 style="font-size:18px;color:#0F172A;margin:28px 0 10px;">
                Your Certificate is Ready!
              </h2>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Your official program completion certificate is attached
                to this email. Download it and keep it as proof of your achievement.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:9px;margin:20px 0;">
                <tr>
                  <td align="center" style="padding:24px;">
                    <div style="font-size:35px;">📜</div>
                    <p style="font-size:14px;font-weight:bold;color:#334155;margin:10px 0 5px;">
                      Program Completion Certificate
                    </p>
                    <p style="font-size:12px;color:#94A3B8;margin:0;">
                      Your certificate is attached as a PDF.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                You can also verify your certificate's authenticity using
                our official verification portal.
              </p>

              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:25px auto;">
                <tr>
                  <td bgcolor="#2563EB" style="border-radius:7px;">
                    <a href="{{certificate_verification_url}}" target="_blank" style="display:inline-block;padding:15px 27px;font-size:14px;font-weight:bold;color:#FFFFFF;text-decoration:none;">
                      Verify Your Certificate
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size:14px;line-height:1.8;color:#64748B;">
                Don't stop here. Keep learning, keep building, and keep moving forward.
                Your next achievement is waiting!
              </p>

              <p style="font-size:14px;line-height:1.8;color:#334155;margin-top:25px;">
                With best wishes,<br>
                <strong>Team Internlogy</strong>
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:22px 35px;background:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;">
              <p style="font-size:12px;color:#94A3B8;line-height:1.7;margin:0;">
                Need assistance? Contact
                <a href="mailto:{{support_email}}" style="color:#2563EB;text-decoration:none;">{{support_email}}</a>
                <br>
                © 2026 Internlogy. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
`
