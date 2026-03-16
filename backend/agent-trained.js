const axios = require('axios');

class TrainedLegalAgent {
    constructor() {
        this.ollamaUrl = 'http://localhost:11434';
        this.model = 'legal-trained:latest'; // Your trained model
        console.log('🤖 TRAINED Legal Agent Initialized');
    }

    async processRequest(userMessage) {
        console.log('\n🔍 AGENT PROCESSING:', userMessage);

        // Extract specific requirements from user message
        const requirements = this.extractRequirements(userMessage);
        console.log('📋 Requirements:', requirements);

        // Generate contract using trained model
        const contract = await this.generateContract(userMessage, requirements);
        
        return contract;
    }

    extractRequirements(message) {
        const req = {};
        
        // Extract all key-value pairs from the message
        const patterns = {
            salary: /\$\s*([\d,]+)/,
            leave: /(\d+)\s*days?\s*(?:paid\s*)?leave/i,
            bonus: /(\d+)%\s*(?:annual\s*)?bonus/i,
            notice: /(\d+)\s*(?:months?|weeks?)\s*(?:notice|notice period)/i,
            bond: /(\d+)\s*year\s*(?:service\s*)?bond/i,
            penalty: /\$\s*([\d,]+)\s*(?:penalty)/i,
            stock: /(\d+)\s*(?:shares?|stock options?)/i,
            vesting: /vesting?\s*(?:over)?\s*(\d+)\s*years?/i,
            position: /(?:for|as)\s+(?:a|an)?\s*([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i,
            company: /(?:at|with|for)\s+([A-Z][a-zA-Z\s]+?)(?:\s+in|\s+\.|$)/i
        };

        for (let [key, pattern] of Object.entries(patterns)) {
            const match = message.match(pattern);
            if (match) {
                req[key] = match[1] || match[0];
            }
        }

        // Check for specific clauses
        const clauses = ['non-compete', 'confidentiality', 'ip', 'arbitration', 'indemnification'];
        clauses.forEach(clause => {
            if (message.toLowerCase().includes(clause)) {
                req[clause] = 'include';
            }
        });

        return req;
    }

    async generateContract(userMessage, requirements) {
        // Build prompt that uses the trained model's knowledge
        const prompt = `Generate a complete, professional employment contract with these exact requirements:

USER REQUEST: "${userMessage}"

SPECIFIC TERMS TO INCLUDE:
${Object.entries(requirements).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

INSTRUCTIONS:
1. Create a COMPLETE employment contract with ALL standard clauses
2. Include EVERY specific term mentioned above in the appropriate sections
3. Use proper legal formatting with numbered sections
4. Make it professional and execution-ready

The contract MUST include:
- Parties identification
- Position and duties
- Compensation (salary, bonus, equity)
- Benefits (leave, insurance)
- Term and termination (notice periods, bonds, penalties)
- Confidentiality
- Non-compete if requested
- Intellectual property
- Indemnification
- Limitation of liability
- Dispute resolution
- Governing law
- Entire agreement
- Severability
- Notices
- Force majeure
- Signature blocks

Generate the complete contract now:`;

        try {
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
        } catch (error) {
            console.error('Generation error:', error);
            throw error;
        }
    }
}

module.exports = TrainedLegalAgent;