const axios = require('axios');

class ProfessionalLegalAgent {
    constructor() {
        // Use mistral - much better for complex tasks
        this.ollamaUrl = 'http://localhost:11434';
        this.model = 'mistral:7b';  // Change to llama3:8b or phi3:3.8b if you have them
        console.log('⚖️ PROFESSIONAL LEGAL AGENT INITIALIZED');
    }

    async processRequest(userInput) {
        console.log('\n📋 PROCESSING LEGAL REQUEST');
        
        const contract = await this.generateProfessionalContract(userInput);
        return contract;
    }

    async generateProfessionalContract(userInput) {
        console.log('📝 GENERATING CONTRACT...');

        const prompt = `You are a senior partner at a prestigious law firm. Draft a COMPLETE, PROFESSIONAL legal contract based on this request.

CLIENT REQUEST: "${userInput}"

INSTRUCTIONS:
1. Create a FULLY EXECUTABLE legal document
2. Use PROPER legal formatting with numbered sections
3. Include ALL specific details from the request
4. Add ALL standard clauses for this contract type
5. Include proper signature blocks

FORMAT YOUR RESPONSE AS A PROPER CONTRACT WITH:

--------------------------------------------------------------------
[TITLE OF CONTRACT]

THIS [CONTRACT TYPE] (this "Agreement") is made and entered into on this [DATE] (the "Effective Date") by and between:

[PARTY 1 NAME] ("[Party 1 Role]")
and
[PARTY 2 NAME] ("[Party 2 Role]")

RECITALS
WHEREAS, ...
WHEREAS, ...
WHEREAS, ...

NOW, THEREFORE, in consideration of the mutual promises contained herein, the parties agree as follows:

1. DEFINITIONS
   1.1 [Term] means ...
   1.2 [Term] means ...

2. [CORE OBLIGATIONS]
   [Include all specific terms from the request]

3. [OTHER STANDARD SECTIONS]

...

IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.

[PARTY 1]:
By: _____________________________
Name: ___________________________
Title: __________________________

[PARTY 2]:
By: _____________________________
Name: ___________________________
Title: __________________________

Now, generate the complete contract for: "${userInput}"`;

        try {
            const response = await axios.post(`${this.ollamaUrl}/api/generate`, {
                model: this.model,
                prompt: prompt,
                stream: false,
                options: {
                    temperature: 0.2,
                    num_predict: 4000,
                    top_k: 40,
                    top_p: 0.9
                }
            });

            return response.data.response;
        } catch (error) {
            console.error('Error:', error);
            return "Error generating contract. Please try again.";
        }
    }
}

module.exports = ProfessionalLegalAgent;