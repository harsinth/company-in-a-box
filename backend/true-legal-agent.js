const axios = require('axios');

class RealIntelligentAgent {
    constructor() {
        this.ollamaUrl = 'http://localhost:11434';
        this.model = 'tinyllama:latest';
        console.log('🧠 REAL INTELLIGENT LEGAL AGENT INITIALIZED');
    }

    async processRequest(userInput) {
        console.log('\n🔍 AGENT ANALYZING REQUEST');
        console.log('='.repeat(60));
        
        // Step 1: Let the LLM understand the request and generate the contract in ONE GO
        const contract = await this.generateContractIntelligently(userInput);
        
        return contract;
    }

    async generateContractIntelligently(userInput) {
        console.log('📝 AGENT THINKING AND GENERATING...');

        // This is the key - ONE PROMPT that does everything:
        // 1. Understands the request
        // 2. Identifies contract type
        // 3. Extracts all details
        // 4. Generates complete contract
        const prompt = `You are an expert legal AI agent. Your task is to generate a COMPLETE, PROFESSIONAL legal contract based on the user's request.

USER REQUEST: "${userInput}"

INSTRUCTIONS:
1. First, IDENTIFY what type of contract is needed (employment, NDA, lease, service, partnership, loan, etc.)
2. EXTRACT all specific details from the request (parties, dates, amounts, locations, special terms)
3. GENERATE a complete, professionally formatted contract that includes:
   - Proper title and date
   - Complete party identification
   - Appropriate recitals/background
   - All specific terms mentioned integrated naturally
   - All standard clauses for this contract type
   - Governing law and jurisdiction
   - Boilerplate provisions
   - Signature blocks

The contract MUST:
- Use proper legal language and formatting
- Include ALL specific details from the request
- Be complete and ready for execution
- NOT use placeholders like [insert] - use the actual details or descriptive terms

Now, generate the complete contract:`;

        try {
            const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
                model: this.model,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.3,
                    num_predict: 4000,
                    top_k: 40,
                    top_p: 0.9
                }
            });

            return response.data.response;
        } catch (error) {
            console.error('Generation error:', error);
            return "I encountered an error generating the contract. Please try again.";
        }
    }
}

module.exports = RealIntelligentAgent;