import axios from 'axios';

// API credentials
const API_KEY = 'your-api-key-here';
const BATCH_ID = 'your-batch-id-here';

// Grok service class
tclass GrokService {
    private baseUrl: string;

    constructor() {
        this.baseUrl = 'https://api.grok.com/v4';
    }

    // Method to get data using batch ID
    async getData() {
        try {
            const response = await axios.get(`${this.baseUrl}/data/${BATCH_ID}`, {
                headers: {
                    'Authorization': `Bearer ${API_KEY}`,
                },
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching data:', error);
            throw error;
        }
    }
}

export default new GrokService();