const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Chat with AI assistant
router.post('/chat', auth, async (req, res) => {
  try {
    const { message, context } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/chat`, {
      message,
      context,
      userId: req.user.id
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'AI service unavailable', error: error.message });
    }
  }
});

// Predict emergency severity
router.post('/predict-severity', auth, async (req, res) => {
  try {
    const { symptoms, description } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/predict-severity`, {
      symptoms,
      description,
      userId: req.user.id
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ 
        message: 'AI service unavailable', 
        severity: 'moderate', // Default fallback
        confidence: 0.5
      });
    }
  }
});

// Voice to text
router.post('/speech-to-text', auth, async (req, res) => {
  try {
    const { audioData } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/speech-to-text`, {
      audioData,
      userId: req.user.id
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Speech recognition service unavailable' });
    }
  }
});

// Text to speech
router.post('/text-to-speech', auth, async (req, res) => {
  try {
    const { text } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/text-to-speech`, {
      text,
      userId: req.user.id
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Text-to-speech service unavailable' });
    }
  }
});

// Get health recommendations
router.post('/recommendations', auth, async (req, res) => {
  try {
    const { symptoms, medicalHistory } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/recommendations`, {
      symptoms,
      medicalHistory,
      userProfile: {
        age: req.user.age,
        bloodGroup: req.user.medicalInfo?.bloodGroup,
        conditions: req.user.medicalInfo?.conditions
      }
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ message: 'Recommendation service unavailable' });
    }
  }
});

module.exports = router;