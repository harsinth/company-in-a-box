import pandas as pd
import json
import os
from pathlib import Path

print("🚀 Enhanced Legal Model Training")
print("="*50)

# Path to your dataset
dataset_path = "/Users/nhreddy/Downloads/archive"

# Load all datasets
print("📚 Loading datasets...")

# Load all_reshaped_clauses.csv
clauses_df = pd.read_csv(f"{dataset_path}/all_reshaped_clauses.csv")
print(f"✅ Loaded {len(clauses_df)} clauses")

# Load clause_boundary_data.csv
boundary_df = pd.read_csv(f"{dataset_path}/clause_boundary_data.csv")
print(f"✅ Loaded {len(boundary_df)} boundary entries")

# Load complete.json
with open(f"{dataset_path}/complete.json", 'r') as f:
    complete_data = json.load(f)
print(f"✅ Loaded {len(complete_data)} complete contracts")

# Create training examples
print("\n🔄 Creating training examples...")
training_examples = []

# 1. Process complete contracts (most valuable)
print("Processing complete contracts...")
for i, contract in enumerate(complete_data):
    if i >= 100:  # Limit to 100 for now
        break
        
    if isinstance(contract, dict):
        contract_text = contract.get('text', '') or contract.get('content', '') or str(contract)
        
        # Determine contract type
        contract_type = "general"
        text_lower = contract_text.lower()
        
        if any(word in text_lower for word in ['nda', 'confidential', 'non-disclosure']):
            contract_type = "nda"
        elif any(word in text_lower for word in ['employ', 'salary', 'employee', 'employer']):
            contract_type = "employment"
        elif any(word in text_lower for word in ['lease', 'rent', 'landlord', 'tenant']):
            contract_type = "lease"
        elif any(word in text_lower for word in ['service', 'consulting', 'contractor']):
            contract_type = "service"
            
        if len(contract_text) > 500:
            training_examples.append({
                "instruction": f"Generate a professional {contract_type} contract",
                "response": contract_text,
                "type": contract_type
            })

print(f"✅ Added {len(training_examples)} contract examples")

# 2. Process individual clauses
print("Processing individual clauses...")
clause_count = 0
for _, row in clauses_df.iterrows():
    if clause_count >= 200:
        break
        
    clause_text = row.get('clause_text', '') or row.get('text', '') or row.get('clause', '')
    clause_type = row.get('clause_type', '') or row.get('type', '') or 'general'
    
    if clause_text and len(str(clause_text)) > 50:
        training_examples.append({
            "instruction": f"Generate a {clause_type} clause for a contract",
            "response": str(clause_text),
            "type": "clause"
        })
        clause_count += 1

print(f"✅ Added {clause_count} clause examples")

# 3. Create varied instructions for each contract
print("Creating varied prompts...")
varied_examples = []
for ex in training_examples[:50]:  # Take first 50
    if ex['type'] != 'clause':
        # Create different prompts for the same contract
        prompts = [
            f"Create a {ex['type']} agreement",
            f"Draft a professional {ex['type']} contract",
            f"Generate a comprehensive {ex['type']}",
            f"Write a legally binding {ex['type']}"
        ]
        for prompt in prompts:
            varied_examples.append({
                "instruction": prompt,
                "response": ex['response'],
                "type": ex['type']
            })

training_examples.extend(varied_examples)
print(f"✅ Added {len(varied_examples)} varied examples")

print(f"\n📊 Total training examples: {len(training_examples)}")

# Format for Llama training
print("\n🔄 Formatting for LLM training...")
formatted_data = []

for ex in training_examples:
    formatted_data.append({
        "messages": [
            {
                "role": "system",
                "content": "You are an expert legal document drafter with 20 years of experience. Generate complete, professional contracts based on user requests."
            },
            {
                "role": "user",
                "content": ex['instruction']
            },
            {
                "role": "assistant",
                "content": ex['response']
            }
        ]
    })

# Save training data
output_dir = "training_output"
os.makedirs(output_dir, exist_ok=True)

with open(f"{output_dir}/train.json", 'w') as f:
    json.dump(formatted_data, f, indent=2)

print(f"\n✅ Saved {len(formatted_data)} training examples to {output_dir}/train.json")

# Create validation split
split_idx = int(len(formatted_data) * 0.9)
train_data = formatted_data[:split_idx]
val_data = formatted_data[split_idx:]

with open(f"{output_dir}/train_split.json", 'w') as f:
    json.dump(train_data, f, indent=2)

with open(f"{output_dir}/val_split.json", 'w') as f:
    json.dump(val_data, f, indent=2)

print(f"✅ Training set: {len(train_data)} examples")
print(f"✅ Validation set: {len(val_data)} examples")

print("\n🚀 Next step: Run finetune_with_dataset.py")