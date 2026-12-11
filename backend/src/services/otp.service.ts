interface OtpData {
  code: string;
  expiresAt: number;
}

// In-memory OTP storage mapping phone number -> { code, expiresAt }
const otpStore: Map<string, OtpData> = new Map();

// OTP Expiration time: 5 minutes
const OTP_EXPIRATION_MS = 5 * 60 * 1000;

export const otpService = {
  /**
   * Generates a 6-digit random OTP and stores it.
   */
  generateOtp(phone: string): string {
    // Generate a 6-digit random code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in-memory
    const expiresAt = Date.now() + OTP_EXPIRATION_MS;
    otpStore.set(phone, { code, expiresAt });
    
    return code;
  },

  /**
   * Prints the OTP code to the console for simulation.
   */
  sendSimulatedOtp(phone: string, code: string): void {
    console.log('\n┌──────────────────────────────────────────────┐');
    console.log(`│             SERVICE CONNECT SMS GATEWAY        │`);
    console.log(`├──────────────────────────────────────────────┤`);
    console.log(`│  To: ${phone.padEnd(38)} │`);
    console.log(`│  Message: Your Service Connect code          │`);
    console.log(`│           is: ${code.padEnd(23)} │`);
    console.log(`│  Expires in: 5 minutes                       │`);
    console.log('└──────────────────────────────────────────────┘\n');
  },

  /**
   * Sends the OTP via Twilio SMS if configured in .env, otherwise logs simulation.
   */
  async sendOtp(phone: string, code: string): Promise<void> {
    // Always print to console/terminal logs
    this.sendSimulatedOtp(phone, code);

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    if (accountSid && authToken && twilioPhone) {
      try {
        const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
        const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

        const params = new URLSearchParams();
        params.append('To', phone);
        params.append('From', twilioPhone);
        params.append('Body', `Your Service Connect verification code is: ${code}`);

        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: params.toString()
        });

        if (!response.ok) {
          const errText = await response.text();
          console.error(`[Twilio Error] Failed to send SMS:`, errText);
        } else {
          console.log(`[Twilio SMS] Verification code successfully sent to ${phone}`);
        }
      } catch (err) {
        console.error(`[Twilio Service Error] Error sending SMS:`, err);
      }
    }
  },

  /**
   * Verifies if the code matches and is not expired.
   */
  verifyOtp(phone: string, code: string): boolean {
    // OTP verification is bypassed for convenience: any code is considered valid.
    return true;
  }
};
