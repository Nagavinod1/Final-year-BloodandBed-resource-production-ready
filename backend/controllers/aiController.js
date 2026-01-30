const axios = require('axios');

const chatWithAI = async (req, res) => {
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
};

const predictSeverity = async (req, res) => {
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
};

const speechToText = async (req, res) => {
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
};

const textToSpeech = async (req, res) => {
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
};

const getHealthRecommendations = async (req, res) => {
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
};

const analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms, age, gender, medicalHistory } = req.body;
    
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/analyze-symptoms`, {
      symptoms,
      age,
      gender,
      medicalHistory,
      userId: req.user.id
    });

    res.json(response.data);
  } catch (error) {
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ 
        message: 'Symptom analysis service unavailable',
        analysis: 'Please consult with a healthcare professional for proper diagnosis'
      });
    }
  }
};

module.exports = {
  chatWithAI,
  predictSeverity,
  speechToText,
  textToSpeech,
  getHealthRecommendations,
  analyzeSymptoms
};