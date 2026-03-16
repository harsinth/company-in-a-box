import pandas as pd
import json
import os
from pathlib import Path

print("🚀 Training Legal Agent with Your Dataset")
print("="*50)

# Path to your dataset
dataset_path = "/Users/nhreddy/Downloads/archive"

# Load datasets
print("📚 Loading datasets...")

clauses_df = pd.read_csv(f"{dataset_path}/all_reshaped_clauses.csv")
print(f"✅ Loaded clauses: {len(clauses_df)} rows")

boundary_df = pd.read_csv(f"{dataset_path}/clause_boundary_data.csv")
print(f"✅ Loaded boundaries: {len(boundary_df)} rows")

with open(f"{dataset_path}/complete.json", "r") as f:
    complete_data = json.load(f)

print(f"✅ Loaded complete.json: {len(complete_data)} entries")

print("\n🔄 Creating training examples...")

training_examples = []

# Detect contract types
contract_types = (
    clauses_df["contract_type"].unique()
    if "contract_type" in clauses_df.columns
    else []
)

print(f"📊 Found contract types: {list(contract_types)[:10]}")

# Process complete contracts
for contract in complete_data[:200]:

    if isinstance(contract, dict):

        contract_text = (
            contract.get("text", "")
            or contract.get("content", "")
            or str(contract)
        )

        contract_type = "general"

        text_lower = contract_text.lower()

        if "confidential" in text_lower or "nda" in text_lower:
            contract_type = "nda"

        elif "employment" in text_lower:
            contract_type = "employment"

        elif "lease" in text_lower or "rent" in text_lower:
            contract_type = "lease"

        elif "service" in text_lower:
            contract_type = "service"

        if len(contract_text) > 500:

            training_examples.append({
                "instruction": f"Generate a professional {contract_type} agreement",
                "output": contract_text
            })


print("🔄 Processing clauses data...")

for _, row in clauses_df.head(500).iterrows():

    clause_text = row.get("clause_text", "") or row.get("text", "")
    clause_type = row.get("clause_type", "") or row.get("type", "")

    if clause_text and len(str(clause_text)) > 100:

        training_examples.append({
            "instruction": f"Write a {clause_type} clause for a legal contract",
            "output": str(clause_text)
        })


print(f"✅ Created {len(training_examples)} examples")


# Format for LLM training
formatted_data = []

for ex in training_examples[:300]:

    formatted_data.append({
        "messages": [
            {
                "role": "system",
                "content": "You are a professional legal contract drafting assistant."
            },
            {
                "role": "user",
                "content": ex["instruction"]
            },
            {
                "role": "assistant",
                "content": ex["output"]
            }
        ]
    })


# Save training data
output_dir = "training_output"
os.makedirs(output_dir, exist_ok=True)

train_file = f"{output_dir}/train.jsonl"

with open(train_file, "w") as f:
    for item in formatted_data:
        f.write(json.dumps(item) + "\n")

print(f"\n✅ Saved {len(formatted_data)} examples to {train_file}")


# Create Modelfile (for inference)
modelfile = """
FROM tinyllama:latest

PARAMETER temperature 0.2
PARAMETER top_p 0.9
PARAMETER num_ctx 4096

SYSTEM You are an expert legal contract drafting assistant.
You generate complete professional agreements.

Every contract must include:
- Parties identification
- Definitions
- Obligations
- Payment terms
- Term and termination
- Confidentiality
- Intellectual property
- Indemnification
- Limitation of liability
- Dispute resolution
- Governing law
- Entire agreement
- Severability
- Notices
- Force majeure
- Assignment
- Signature blocks

TEMPLATE \"\"\"{{ .Prompt }}\"\"\"
"""

with open("Modelfile", "w") as f:
    f.write(modelfile)

print("\n✅ Created Modelfile")
print("\n🎉 Dataset preparation complete!")

print("\nNext Steps:")
print("1️⃣ Fine-tune model with Unsloth")
print("2️⃣ Export LoRA adapter")
print("3️⃣ Use adapter in Ollama")