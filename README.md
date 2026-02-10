# USPS Address Validator

A professional web application for validating and standardizing US addresses using the USPS Address Validation API.

## Features

- ✅ Real-time address validation using USPS data
- 📮 Address standardization and correction
- 🔄 Side-by-side comparison of original vs. validated addresses
- 💾 Automatic saving of API credentials
- 📱 Responsive design for mobile and desktop
- 🎨 Clean, modern user interface

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)
- USPS Web Tools User ID (free registration)

## Getting Your USPS API Key

1. Visit [USPS Web Tools Registration](https://www.usps.com/business/web-tools-apis/)
2. Click "Register" and fill out the form
3. Check your email for your User ID
4. You may need to wait a few hours for your account to be activated

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd usps-address-validator
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

4. **Open your browser and visit:**
   ```
   http://localhost:3000
   ```

## Usage

1. **Enter your USPS User ID** in the API Key field at the top of the page
   - This will be saved in your browser for future use

2. **Fill in the address form:**
   - Street Address (required)
   - Apartment/Suite (optional)
   - City (required)
   - State (required - 2 letter code)
   - ZIP Code (required - 5 digits)

3. **Click "Validate Address"**

4. **View results:**
   - ✅ Green box: Address is valid
   - ⚠️ Yellow warning: Address was corrected/standardized
   - ❌ Red box: Address could not be validated

## API Endpoints

### POST /api/validate-address

Validates a US address using the USPS API.

**Request Body:**
```json
{
  "userId": "your_usps_user_id",
  "address1": "Apt 4B",
  "address2": "123 Main St",
  "city": "New York",
  "state": "NY",
  "zip5": "10001"
}
```

**Response:**
```json
{
  "success": true,
  "original": {
    "address1": "Apt 4B",
    "address2": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip5": "10001"
  },
  "validated": {
    "address1": "APT 4B",
    "address2": "123 MAIN ST",
    "city": "NEW YORK",
    "state": "NY",
    "zip5": "10001",
    "zip4": "1234"
  }
}
```

## Development

To run the server with auto-restart on file changes:

```bash
npm run dev
```

## Deployment Options

### Option 1: Heroku

1. Create a Heroku account at [heroku.com](https://heroku.com)
2. Install Heroku CLI
3. Run:
   ```bash
   heroku login
   heroku create your-app-name
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

### Option 2: DigitalOcean App Platform

1. Push your code to GitHub
2. Connect your repository to DigitalOcean App Platform
3. Configure the app to run `npm start`
4. Deploy

### Option 3: Traditional VPS (AWS, DigitalOcean Droplet, etc.)

1. SSH into your server
2. Install Node.js and npm
3. Clone your repository
4. Run `npm install`
5. Use PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start server.js
   pm2 save
   pm2 startup
   ```

### Option 4: Local Network

Simply run `npm start` and access via your local IP address:
```
http://192.168.1.X:3000
```

## Environment Variables (Optional)

You can set the port using an environment variable:

```bash
PORT=8080 npm start
```

## Troubleshooting

### "USPS User ID is required"
- Make sure you've entered your User ID in the top field
- Check that your USPS account is activated (may take a few hours after registration)

### "Address validation failed"
- Verify the address exists and is correct
- Make sure state code is exactly 2 letters
- Ensure ZIP code is 5 digits

### API Connection Errors
- Check your USPS User ID is correct
- Verify your internet connection
- Ensure the USPS API is not down (rare)

## Important Notes

- **USPS API Limitations:**
  - Only validates US addresses
  - PO Boxes and military addresses are supported
  - Some rural addresses may not validate

- **Rate Limits:**
  - Free USPS API has no hard rate limits but should be used responsibly
  - Consider caching frequently validated addresses

- **Security:**
  - Your USPS User ID is stored in the browser's localStorage
  - For production use, consider implementing server-side API key storage
  - Add HTTPS in production

## License

MIT License - feel free to use this for your business needs.

## Support

For issues with:
- **This application:** Check the troubleshooting section above
- **USPS API:** Contact USPS Web Tools support
- **Your USPS account:** Email uspstechnicalsupport@usps.gov

---

Built for address validation in healthcare and logistics applications.
