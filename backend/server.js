const express = require('express');
const cors = require('cors');
const EnhancedLegalAgent = require('./enhanced-legal-agent');

const app = express();
const PORT = 3001;

const agent = new EnhancedLegalAgent();

app.use(cors());
app.use(express.json({ limit: '50mb' }));

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'Enhanced Legal Agent Ready',
        currentDate: new Date().toLocaleDateString()
    });
});

app.post('/api/agent/process', async (req, res) => {
    try {
        const { message, sessionId } = req.body;
        console.log('\n' + '='.repeat(60));
        console.log('📨 REQUEST:', message);
        if (sessionId) console.log('🆔 Session:', sessionId);
        console.log('='.repeat(60));

        const result = await agent.processRequest(message, sessionId);

        res.json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error('❌ ERROR:', error);
        res.json({ 
            success: false, 
            error: error.message 
        });
    }
});

app.get('/api/history/:sessionId', (req, res) => {
    const history = agent.getContractHistory(req.params.sessionId);
    if (history) {
        res.json({ success: true, history });
    } else {
        res.json({ success: false, error: 'Session not found' });
    }
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`\n🚀 Enhanced Legal Agent running on http://127.0.0.1:${PORT}`);
    console.log(`📚 Using model: ${agent.model}`);
    console.log(`📅 Current date: ${new Date().toLocaleDateString()}`);
});
