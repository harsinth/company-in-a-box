const axios = require('axios');

class IntelligentLegalAgent {
    constructor() {
        this.ollamaUrl = 'http://localhost:11434';
        this.model = 'tinyllama:latest'; // Fast model
        console.log('🤖 Intelligent Legal Agent Initialized');
    }

    async processRequest(userMessage) {
        console.log('\n🔍 AGENT ANALYZING:', userMessage);

        // Step 1: Understand what the user wants
        const understanding = await this.understandRequest(userMessage);
        console.log('📋 Understanding:', understanding);

        // Step 2: Generate contract based on understanding
        const contract = await this.generateContract(understanding);
        
        return contract;
    }

    async understandRequest(message) {
        // Extract key information from user's message
        const prompt = `You are a legal agent. Analyze this request and extract ALL specific details.

Request: "${message}"

Return a JSON with:
{
    "contractType": "Type of contract (NDA/Employment/Lease/Service/etc)",
    "parties": {
        "party1": "First party name/role",
        "party2": "Second party name/role" 
    },
    "specifics": {
        "salary": "any salary amount mentioned",
        "bonus": "any bonus mentioned",
        "leave": "leave policy mentioned",
        "penalty": "any penalties mentioned",
        "bond": "service bond mentioned",
        "duration": "contract duration",
        "location": "jurisdiction or location",
        "otherDetails": ["any other specific requirements"]
    }
}

Only include fields that are mentioned. Return valid JSON.`;

        const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
            model: this.model,
            prompt: prompt,
            stream: false,
            options: { temperature: 0.1, num_predict: 500 }
        });

        try {
            return JSON.parse(response.data.response);
        } catch {
            return {
                contractType: "agreement",
                parties: { party1: "Party A", party2: "Party B" },
                specifics: {}
            };
        }
    }

    async generateContract(understanding) {
        const { contractType, parties, specifics } = understanding;
        
        // Build a prompt that includes ALL user requirements
        const prompt = `You are an expert legal document drafter. Create a professional ${contractType} with ALL these specific requirements:

CONTRACT TYPE: ${contractType}
PARTIES: ${parties.party1} and ${parties.party2}

SPECIFIC REQUIREMENTS:
${Object.entries(specifics).map(([key, value]) => `- ${key}: ${value}`).join('\n')}

INSTRUCTIONS:
1. Include ALL specific requirements mentioned above in the appropriate sections
2. Add ALL standard clauses for a ${contractType}
3. Use proper legal formatting
4. Make it professional and complete

The contract MUST include:
- Parties identification with full details
- Recitals/Background section
- Definitions of key terms
- Core obligations of each party
- All specific terms requested (salary, bonus, leave, penalties, bond, etc.)
- Payment terms if applicable
- Term and termination provisions
- Confidentiality clause
- Intellectual property if relevant
- Indemnification
- Limitation of liability
- Dispute resolution
- Governing law
- Boilerplate clauses
- Signature blocks

Generate the complete contract now:`;

        const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
            model: this.model,
            prompt: prompt,
            stream: false,
            options: {
                temperature: 0.3,
                num_predict: 3000
            }
        });

        return response.data.response;
    }
}

module.exports = IntelligentLegalAgent;
