from flask import Flask, request, jsonify
from flask_cors import CORS
import json
from agent.core.agent import LegalAgent

app = Flask(__name__)
CORS(app, origins=['http://localhost:3000', 'http://127.0.0.1:3000'])

# Initialize the agent
agent = LegalAgent()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'message': '🤖 Legal Agent Running',
        'agent_version': '2.0'
    })

@app.route('/api/agent/process', methods=['POST'])
def process():
    try:
        data = request.json
        user_input = data.get('message', '')
        
        # Let the agent process
        result = agent.process(user_input)
        
        return jsonify({
            'success': True,
            'type': result.get('understanding', {}).get('intent', 'processed'),
            'contract': result.get('result', {}).get('generate', {}).get('contract', ''),
            'understanding': result.get('understanding'),
            'plan': result.get('plan'),
            'metadata': result.get('metadata')
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    print("\n🚀 Starting Legal Agent Server...")
    print("="*50)
    app.run(host='0.0.0.0', port=3002, debug=True)
