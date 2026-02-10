const express = require('express');
const axios = require('axios');
const xml2js = require('xml2js');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// USPS API Configuration
const USPS_API_URL = 'https://secure.shippingapis.com/ShippingAPI.dll';

// Validate address endpoint
app.post('/api/validate-address', async (req, res) => {
    try {
        const { address1, address2, city, state, zip5, userId } = req.body;

        // Validate required fields
        if (!userId) {
            return res.status(400).json({ 
                error: 'USPS User ID is required. Please configure your API credentials.' 
            });
        }

        if (!address1 && !address2) {
            return res.status(400).json({ 
                error: 'Address is required' 
            });
        }

        // Build USPS XML request
        const xmlRequest = `
            <AddressValidateRequest USERID="${userId}">
                <Revision>1</Revision>
                <Address ID="0">
                    <Address1>${address1 || ''}</Address1>
                    <Address2>${address2 || ''}</Address2>
                    <City>${city || ''}</City>
                    <State>${state || ''}</State>
                    <Zip5>${zip5 || ''}</Zip5>
                    <Zip4></Zip4>
                </Address>
            </AddressValidateRequest>
        `.trim();

        // Make request to USPS API
        const response = await axios.get(USPS_API_URL, {
            params: {
                API: 'Verify',
                XML: xmlRequest
            }
        });

        // Parse XML response
        const parser = new xml2js.Parser();
        const result = await parser.parseStringPromise(response.data);

        // Check for errors
        if (result.AddressValidateResponse?.Address?.[0]?.Error) {
            const error = result.AddressValidateResponse.Address[0].Error[0];
            return res.json({
                success: false,
                error: error.Description?.[0] || 'Address validation failed',
                errorCode: error.Number?.[0]
            });
        }

        // Extract validated address
        const validatedAddress = result.AddressValidateResponse?.Address?.[0];
        
        if (validatedAddress) {
            res.json({
                success: true,
                original: {
                    address1: address1 || '',
                    address2: address2 || '',
                    city: city || '',
                    state: state || '',
                    zip5: zip5 || ''
                },
                validated: {
                    address1: validatedAddress.Address1?.[0] || '',
                    address2: validatedAddress.Address2?.[0] || '',
                    city: validatedAddress.City?.[0] || '',
                    state: validatedAddress.State?.[0] || '',
                    zip5: validatedAddress.Zip5?.[0] || '',
                    zip4: validatedAddress.Zip4?.[0] || ''
                }
            });
        } else {
            res.json({
                success: false,
                error: 'Unable to validate address'
            });
        }

    } catch (error) {
        console.error('Error validating address:', error.message);
        res.status(500).json({
            success: false,
            error: 'An error occurred while validating the address',
            details: error.message
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`USPS Address Validator server running on http://localhost:${PORT}`);
});
