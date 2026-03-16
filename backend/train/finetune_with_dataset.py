import json
import torch
from datasets import Dataset
from transformers import (
    AutoTokenizer, 
    AutoModelForCausalLM, 
    TrainingArguments, 
    Trainer,
    DataCollatorForLanguageModeling
)
from peft import LoraConfig, get_peft_model, TaskType
import os

print("🚀 Fine-Tuning Legal Model with Your Dataset")
print("="*50)

# Load training data
with open('training_output/train.json', 'r') as f:
    train_data = json.load(f)

print(f"📚 Loaded {len(train_data)} training examples")

# Format for training
def format_for_training(examples):
    texts = []
    for ex in examples:
        messages = ex['messages']
        system = messages[0]['content']
        user = messages[1]['content']
        assistant = messages[2]['content']
        
        # Format for Llama chat template
        text = f"<s>[INST] <<SYS>>\n{system}\n<</SYS>>\n\n{user} [/INST] {assistant} </s>"
        texts.append({"text": text})
    return texts

formatted = format_for_training(train_data)
dataset = Dataset.from_list(formatted)

# Load tokenizer and model
model_name = "TinyLlama/TinyLlama-1.1B-Chat-v1.0"  # Small and fast
print(f"🔄 Loading {model_name}...")

tokenizer = AutoTokenizer.from_pretrained(model_name)
tokenizer.pad_token = tokenizer.eos_token

model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype=torch.float16,
    device_map="auto"
)

# Configure LoRA for efficient fine-tuning
lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=8,
    lora_alpha=16,
    target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
    lora_dropout=0.1,
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()

# Tokenize dataset
def tokenize_function(examples):
    return tokenizer(
        examples["text"],
        truncation=True,
        padding="max_length",
        max_length=1024,
        return_tensors="pt"
    )

print("🔄 Tokenizing dataset...")
tokenized_dataset = dataset.map(tokenize_function, batched=True, remove_columns=["text"])

# Training arguments
training_args = TrainingArguments(
    output_dir="./legal_model_results",
    num_train_epochs=3,
    per_device_train_batch_size=2,
    gradient_accumulation_steps=4,
    warmup_steps=50,
    logging_dir="./logs",
    logging_steps=10,
    save_strategy="epoch",
    learning_rate=2e-4,
    fp16=True,
    save_total_limit=2,
    remove_unused_columns=False,
)

# Create trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=tokenized_dataset,
    data_collator=DataCollatorForLanguageModeling(tokenizer, mlm=False),
)

# Train
print("\n🎯 Starting training...")
trainer.train()

# Save the fine-tuned model
print("\n💾 Saving model...")
model.save_pretrained("./legal_trained_lora")
tokenizer.save_pretrained("./legal_trained_lora")

print("\n✅ Training complete!")
print("📁 Model saved to ./legal_trained_lora/")

# Convert for Ollama
print("\n🔄 To use with Ollama:")
print("1. Convert to GGUF: python convert_to_gguf.py")
print("2. Create Ollama model: ollama create legal-trained -f Modelfile")
print("3. Test: ollama run legal-trained 'Generate an employment contract'")