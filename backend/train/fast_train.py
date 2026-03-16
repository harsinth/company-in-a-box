# fast_train.py - Optimized for MacBooks
import json
import os
from pathlib import Path

print("🚀 FAST LEGAL AGENT TRAINING")
print("="*50)

# Generate training data FAST (no heavy processing)
def generate_training_data():
    """Generate high-quality training examples instantly"""
    
    templates = {
        "nda": """Generate a comprehensive Non-Disclosure Agreement""",
        "employment": """Create a detailed Employment Agreement""", 
        "lease": """Draft a professional Lease Agreement""",
        "service": """Generate a Service Agreement""",
        "purchase": """Create a Purchase Agreement"""
    }
    
    training_data = []
    
    # Add your training examples here
    # Each example teaches the model how to generate contracts
    
    # Example 1: NDA
    training_data.append({
        "messages": [
            {
                "role": "system",
                "content": "You are an expert legal document drafter. Generate complete, professional contracts."
            },
            {
                "role": "user",
                "content": "Generate an NDA between Acme Corp and TechStart Inc in California"
            },
            {
                "role": "assistant",
                "content": """NON-DISCLOSURE AGREEMENT

THIS NON-DISCLOSURE AGREEMENT (this "Agreement") is made as of [DATE] by and between:

ACME CORPORATION, a Delaware corporation ("Disclosing Party")

and

TECHSTART INC., a California corporation ("Receiving Party").

1. CONFIDENTIAL INFORMATION. "Confidential Information" means all information disclosed by one party to the other, including trade secrets, business plans, customer data, and technical information.

2. OBLIGATIONS. Receiving Party shall: (a) hold Confidential Information in confidence; (b) use it only for evaluating business relationship; (c) limit access to employees with need-to-know.

3. EXCLUSIONS. Information that is public, independently developed, or received from third parties without restriction.

4. TERM. This Agreement lasts 2 years. Confidentiality obligations survive 5 years.

5. GOVERNING LAW. California law governs this Agreement.

IN WITNESS WHEREOF, the parties have executed this Agreement.

ACME CORPORATION:
By: __________________
Name: ________________
Title: _______________

TECHSTART INC.:
By: __________________
Name: ________________
Title: _______________"""
            }
        ]
    })
    
    # Example 2: Employment Agreement
    training_data.append({
        "messages": [
            {
                "role": "system",
                "content": "You are an expert legal document drafter."
            },
            {
                "role": "user",
                "content": "Create an employment agreement for a Software Engineer in New York"
            },
            {
                "role": "assistant",
                "content": """EMPLOYMENT AGREEMENT

THIS EMPLOYMENT AGREEMENT is made as of [DATE] between:

TECH COMPANY INC. ("Company")

and

JOHN DOE ("Employee").

1. POSITION. Employee shall serve as Software Engineer.

2. DUTIES. Employee shall perform duties assigned by Company.

3. COMPENSATION. Annual salary of $[AMOUNT] paid bi-weekly.

4. BENEFITS. Employee eligible for health insurance, 15 days PTO.

5. TERMINATION. At-will employment. Either party may terminate with 2 weeks notice.

6. CONFIDENTIALITY. Employee shall protect Company's confidential information.

7. INTELLECTUAL PROPERTY. All work product belongs to Company.

8. GOVERNING LAW. New York law.

IN WITNESS WHEREOF:

COMPANY:
By: __________________
Name: ________________

EMPLOYEE:
Signature: ___________
Name: ________________"""
            }
        ]
    })
    
    return training_data

# Generate training data
print("📝 Generating training examples...")
training_data = generate_training_data()

# Save
os.makedirs("training_output", exist_ok=True)
with open("training_output/train.json", "w") as f:
    json.dump(training_data, f, indent=2)

print(f"✅ Generated {len(training_data)} training examples")

# Create Modelfile for Ollama
modelfile = """FROM llama3.2:3b

PARAMETER temperature 0.3
PARAMETER top_p 0.9
PARAMETER num_ctx 4096

SYSTEM "
You are an expert legal document drafter. Generate complete, professional contracts with all standard clauses.

Always include:
- Parties identification
- Recitals/Background
- Definitions
- Core obligations
- Payment terms
- Term and termination
- Confidentiality
- Intellectual property (if applicable)
- Indemnification
- Limitation of liability
- Dispute resolution
- Governing law
- Entire agreement
- Severability
- Notices
- Force majeure
- Signature blocks
"

TEMPLATE "{{ .Prompt }}"
"""

with open("Modelfile", "w") as f:
    f.write(modelfile)

print("✅ Created Modelfile")
print("\n🚀 Next steps:")
print("1. ollama create legal-fast -f ./Modelfile")
print("2. ollama run legal-fast 'Generate an NDA'")