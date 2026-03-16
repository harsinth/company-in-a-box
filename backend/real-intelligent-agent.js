const axios = require('axios');

class RealIntelligentAgent {
    constructor() {
        this.ollamaUrl = 'http://localhost:11434';
        this.model = 'tinyllama:latest';
        console.log('🧠 REAL INTELLIGENT LEGAL AGENT INITIALIZED');
    }

    async processRequest(userInput) {
        console.log('\n🔍 AGENT PROCESSING REQUEST');
        console.log('='.repeat(60));
        
        // Generate contract intelligently
        const contract = await this.generateContract(userInput);
        
        return contract;
    }

    async generateContract(userInput) {
        console.log('📝 GENERATING CONTRACT...');

        const prompt = `You are an expert legal AI agent. Based on the following request, generate a COMPLETE, PROFESSIONAL legal contract.

REQUEST: "${userInput}"

TASK: Generate a complete contract that:
1. Identifies the correct contract type from the request
2. Includes ALL specific details mentioned
3. Uses proper legal formatting with numbered sections
4. Includes all standard clauses for this type of contract
5. Has proper party identification
6. Includes governing law and jurisdiction
7. Has signature blocks

The contract must be professionally formatted and ready for execution.

Now generate the complete contract:`;

        try {
            const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
                model: this.model,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.3,
                    num_predict: 4000
                }
            });

            return response.data.response;
        } catch (error) {
            console.error('Generation error:', error);
            return "Error generating contract. Please ensure Ollama is running.";
        }
    }
}

module.exports = RealIntelligentAgent;
