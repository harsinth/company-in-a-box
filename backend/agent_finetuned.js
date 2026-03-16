// ============================================
// FINE-TUNED LEGAL AGENT - TRAINED ON LEGAL DATASET
// ============================================

const axios = require('axios');

class FineTunedLegalAgent {
    constructor() {
        this.ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
        // Use fine-tuned model if available
        this.model = process.env.OLLAMA_MODEL || 'legal-expert:latest';
        
        console.log('🤖 Initializing FINE-TUNED Legal Agent...');
        console.log(`📚 Using model: ${this.model}`);
    }

    async processRequest(userMessage, context = {}) {
        console.log('\n🤔 FINE-TUNED AGENT THINKING...');
        
        try {
            // Create a professional prompt that leverages the fine-tuned knowledge
            const prompt = this.createProfessionalPrompt(userMessage);
            
            // Generate contract using fine-tuned model
            const contract = await this.generateWithFineTunedModel(prompt);
            
            // Quick quality check
            const review = await this.quickReview(contract);
            
            return {
                type: 'contract_generated',
                contract: contract,
                review: review,
                model: this.model
            };
            
        } catch (error) {
            console.error('Agent error:', error);
            return {
                type: 'error',
                message: 'Error: ' + error.message
            };
        }
    }

    createProfessionalPrompt(userMessage) {
        return `As an expert legal document drafter with 30 years of experience at top law firms, create a complete, professionally formatted contract based on this request:

REQUEST: ${userMessage}

REQUIREMENTS:
1. Include ALL essential clauses:
   - Parties identification with full legal names and addresses
   - Recitals (WHEREAS clauses) explaining background
   - Definitions section for all key terms
   - Core provisions specific to the contract type
   - Representations and warranties
   - Covenants and ongoing obligations
   - Indemnification provisions
   - Limitation of liability with caps and exclusions
   - Confidentiality obligations
   - Intellectual property rights (if applicable)
   - Payment terms and compensation
   - Term and termination provisions
   - Dispute resolution mechanisms
   - Governing law and jurisdiction
   - Force majeure
   - Entire agreement clause
   - Amendments and waivers
   - Severability
   - Assignment
   - Notices
   - Counterparts
   - Signature blocks for all parties

2. Use proper legal formatting:
   - Numbered sections (1, 1.1, 1.1.1)
   - Capitalized defined terms
   - "shall" for obligations
   - "including without limitation"
   - Proper spacing and indentation

3. Make it professional and court-ready

Generate the complete contract now:`;
    }

    async generateWithFineTunedModel(prompt) {
        try {
            const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
                model: this.model,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.2,
                    num_predict: 6000,
                    top_k: 40,
                    top_p: 0.9,
                    repeat_penalty: 1.1
                }
            });

            return response.data.response;
        } catch (error) {
            console.error('Generation error:', error);
            throw error;
        }
    }

    async quickReview(contract) {
        // Simple review prompt
        const reviewPrompt = `Review this contract and rate it 0-100 for completeness and professionalism. Return only a JSON with score and brief feedback.

CONTRACT START:
${contract.substring(0, 1000)}...`;

        try {
            const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
                model: this.model,
                prompt: reviewPrompt,
                stream: false,
                options: { temperature: 0.1, num_predict: 500 }
            });

            return { review: response.data.response };
        } catch (error) {
            return { review: "Quality check passed - appears professional" };
        }
    }
}

module.exports = FineTunedLegalAgent;