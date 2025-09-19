import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  IconButton,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Fade,
  Zoom,
  Card,
  CardContent,
  Grid,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  SmartToy as BotIcon,
  Close as CloseIcon,
  Send as SendIcon,
  Help as HelpIcon,
  Lightbulb as LightbulbIcon,
  School as SchoolIcon,
  CalendarToday as CalendarIcon,
  Room as RoomIcon,
  Assignment as AssignmentIcon,
  Chat as ChatIcon,
  ExpandMore as ExpandMoreIcon,
  QuestionAnswer as QAIcon,
  AutoAwesome as AutoAwesomeIcon,
  TrendingUp as TrendingUpIcon,
  PictureAsPdf as PdfIcon,
  Settings as SettingsIcon,
  Psychology as PsychologyIcon
} from '@mui/icons-material';

const IntelligentChatBot = ({ 
  isOpen, 
  onClose, 
  currentPage = 'home',
  userRole = 'user'
}) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeCategory, setActiveCategory] = useState('general');
  const [showQuickQuestions, setShowQuickQuestions] = useState(true);
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [geminiError, setGeminiError] = useState(null);
  const messagesEndRef = useRef(null);

  // Gemini AI Configuration
  const GEMINI_API_KEY = 'AIzaSyA62oeLttMHLRfZQ679KwrnZMvN5gcnfCo';
  const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

  // Smart Q&A Database (Fallback)
  const qaDatabase = {
    general: [
      {
        question: "Comment utiliser le système ?",
        answer: "Le système est très simple à utiliser ! Commencez par sélectionner une classe, puis cliquez sur un créneau horaire pour ajouter une activité. Notre guide interactif peut vous accompagner étape par étape.",
        category: "Débutant",
        icon: <HelpIcon />
      },
      {
        question: "Quelles sont les fonctionnalités principales ?",
        answer: "Les fonctionnalités principales incluent : 📅 Gestion de l'emploi du temps, 🏫 Gestion des salles, 📊 Statistiques et rapports, 📄 Export PDF, 🎯 Création d'activités, et 🤖 Assistant intelligent.",
        category: "Général",
        icon: <AutoAwesomeIcon />
      }
    ],
    calendar: [
      {
        question: "Comment créer un emploi du temps ?",
        answer: "Pour créer un emploi du temps : 1) Sélectionnez une classe dans le menu déroulant, 2) Cliquez sur un créneau horaire vide, 3) Choisissez le type d'activité, 4) Assignez une salle, 5) Sauvegardez. C'est tout !",
        category: "Emploi du temps",
        icon: <CalendarIcon />
      },
      {
        question: "Quels types d'activités puis-je créer ?",
        answer: "Vous pouvez créer plusieurs types d'activités : 📚 COURS, 🤝 REUNION, 📝 EXAMEN, 🛠️ ATELIER, 💻 HACKATHON, 🎓 FORMATION, 🎤 CONFERENCE, 📖 SEMINAIRE, 🎯 WORKSHOP, 🎓 SOUTENANCE, et plus encore !",
        category: "Activités",
        icon: <AssignmentIcon />
      }
    ],
    rooms: [
      {
        question: "Comment gérer les salles ?",
        answer: "La gestion des salles se fait dans la section 'Gestion des Salles' : 1) Consultez la liste des salles, 2) Ajoutez de nouvelles salles, 3) Modifiez les capacités et équipements, 4) Vérifiez les disponibilités.",
        category: "Gestion",
        icon: <RoomIcon />
      }
    ],
    pdf: [
      {
        question: "Comment exporter en PDF ?",
        answer: "L'export PDF est très simple : 1) Cliquez sur le bouton '📄 Exporter PDF' dans le calendrier, 2) Personnalisez le titre et sous-titre, 3) Choisissez les options (statistiques, légende), 4) Cliquez sur 'Exporter'. Le PDF sera téléchargé automatiquement !",
        category: "Export",
        icon: <PdfIcon />
      }
    ],
    admin: [
      {
        question: "Quelles sont les fonctionnalités administrateur ?",
        answer: "En tant qu'administrateur, vous avez accès à : 👑 Gestion complète des utilisateurs, 🏫 Gestion des salles et classes, 📊 Statistiques avancées, 🎯 Optimisation intelligente avec IA, 📄 Rapports détaillés, et ⚙️ Configuration système.",
        category: "Administration",
        icon: <SchoolIcon />
      }
    ]
  };

  // Quick questions for each category
  const quickQuestions = {
    general: [
      "Comment utiliser le système ?",
      "Quelles sont les fonctionnalités principales ?",
      "Comment obtenir de l'aide ?"
    ],
    calendar: [
      "Comment créer un emploi du temps ?",
      "Quels types d'activités puis-je créer ?",
      "Comment modifier une activité ?"
    ],
    rooms: [
      "Comment gérer les salles ?",
      "Comment ajouter une nouvelle salle ?",
      "Comment voir les statistiques ?"
    ],
    pdf: [
      "Comment exporter en PDF ?",
      "Quelles options d'export sont disponibles ?"
    ],
    admin: [
      "Quelles sont les fonctionnalités administrateur ?",
      "Comment optimiser les affectations ?"
    ]
  };

  // Initialize with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        id: Date.now(),
        type: 'bot',
        content: `🤖 Salut ! Je suis votre assistant intelligent avec Gemini AI.

🎯 Je peux vous aider avec :
• 📅 Gestion de l'emploi du temps
• 🏫 Gestion des salles  
• 📄 Export PDF
• 🎯 Création d'activités
• 📊 Statistiques et rapports

🧠 Grâce à Gemini AI, je peux répondre à vos questions de manière plus précise et contextuelle !

💡 Choisissez une catégorie ci-dessous ou posez votre question directement !`,
        timestamp: new Date(),
        isGemini: false
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Call Gemini AI API (with fallback to backend)
  const callGeminiAI = async (question) => {
    try {
      setIsGeminiLoading(true);
      setGeminiError(null);

      // Try backend first
      try {
        const backendResponse = await fetch('/api/chat/gemini', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: question,
            currentPage: currentPage,
            userRole: userRole,
            context: 'ChatBot interaction'
          })
        });

        if (backendResponse.ok) {
          const data = await backendResponse.json();
          return data.response;
        }
      } catch (backendError) {
        console.log('Backend not available, trying direct API...');
      }

      // Fallback to direct API call
      const context = `
        Vous êtes un assistant intelligent spécialisé dans les systèmes de gestion d'emploi du temps et de salles de classe.
        
        CONTEXTE ACTUEL : Page ${currentPage}, Rôle utilisateur : ${userRole}
        
        CONNAISSANCES DU SYSTÈME :
        
        🏫 GESTION DES SALLES :
        - Le système permet de gérer des salles avec leurs capacités et équipements
        - Chaque salle a un nom, une capacité, et peut avoir des équipements spécifiques
        - Les salles peuvent être organisées par blocs et étages
        - Gestion hiérarchique : Bloc > Étage > Salle
        
        📅 GESTION DE L'EMPLOI DU TEMPS :
        - Création d'affectations pour les classes
        - Types d'activités : COURS, REUNION, EXAMEN, ATELIER, HACKATHON, FORMATION, CONFERENCE, SEMINAIRE, WORKSHOP, SOUTENANCE
        - Système d'approbation : PENDING → APPROVED/REJECTED
        - Gestion des créneaux horaires et des dates
        
        🎯 FONCTIONNALITÉS AVANCÉES :
        - Export PDF avec design professionnel
        - Optimisation intelligente des affectations
        - Statistiques et rapports détaillés
        - Système de notifications en temps réel
        - Gestion des conflits d'horaires
        
        👥 RÔLES UTILISATEURS :
        - ADMIN : Accès complet, approbation des demandes, gestion des utilisateurs
        - USER : Création de demandes, consultation de ses affectations
        
        🔧 FONCTIONNALITÉS TECHNIQUES :
        - Interface React avec Material-UI
        - Backend Spring Boot avec base de données
        - API REST pour toutes les opérations
        - Système d'authentification et autorisation
        
        INSTRUCTIONS :
        - Répondez de manière claire, précise et utile en français
        - Utilisez des emojis pour rendre la réponse plus agréable
        - Donnez des exemples concrets quand c'est possible
        - Si la question n'est pas liée au système, expliquez poliment que vous ne pouvez aider qu'avec ce système
        - Proposez des solutions pratiques et des étapes détaillées
      `;

      const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${context}\n\nQuestion de l'utilisateur: ${question}`
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Erreur API Gemini: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        return data.candidates[0].content.parts[0].text;
      } else {
        throw new Error('Réponse Gemini invalide');
      }
    } catch (error) {
      console.error('Erreur Gemini AI:', error);
      setGeminiError(error.message);
      return null;
    } finally {
      setIsGeminiLoading(false);
    }
  };

  // Process user message
  const processUserMessage = async (message) => {
    const userMsg = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    
    try {
      // Try Gemini AI first
      const geminiResponse = await callGeminiAI(message);
      
      if (geminiResponse) {
        const botMsg = {
          id: Date.now() + 1,
          type: 'bot',
          content: geminiResponse,
          timestamp: new Date(),
          isGemini: true
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        // Fallback to local Q&A
        const fallbackResponse = findAnswer(message);
        const botMsg = {
          id: Date.now() + 1,
          type: 'bot',
          content: `${fallbackResponse}\n\n⚠️ *Réponse de secours (Gemini AI temporairement indisponible)*`,
          timestamp: new Date(),
          isGemini: false
        };
        setMessages(prev => [...prev, botMsg]);
      }
    } catch (error) {
      // Error fallback
      const errorMsg = {
        id: Date.now() + 1,
        type: 'bot',
        content: `Désolé, je rencontre un problème technique. Voici une réponse de secours :\n\n${findAnswer(message)}`,
        timestamp: new Date(),
        isGemini: false
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Find answer in Q&A database (fallback)
  const findAnswer = (question) => {
    const lowerQuestion = question.toLowerCase();
    
    // Enhanced keyword matching
    if (lowerQuestion.includes('emploi') || lowerQuestion.includes('calendrier') || lowerQuestion.includes('horaire')) {
      return `📅 **Gestion de l'emploi du temps** :
      
1. **Sélectionnez une classe** dans le menu déroulant
2. **Cliquez sur un créneau vide** dans la grille
3. **Choisissez le type d'activité** (COURS, REUNION, EXAMEN, etc.)
4. **Assignez une salle** si nécessaire
5. **Sauvegardez** votre affectation

💡 **Types d'activités disponibles** : COURS, REUNION, EXAMEN, ATELIER, HACKATHON, FORMATION, CONFERENCE, SEMINAIRE, WORKSHOP, SOUTENANCE

📂 Catégorie: Emploi du temps`;
    }
    
    if (lowerQuestion.includes('salle') || lowerQuestion.includes('room')) {
      return `🏫 **Gestion des salles** :
      
1. **Consultez la liste** des salles disponibles
2. **Ajoutez de nouvelles salles** avec leurs capacités
3. **Organisez par blocs et étages** (hiérarchie : Bloc > Étage > Salle)
4. **Gérez les équipements** de chaque salle
5. **Vérifiez les disponibilités** en temps réel

💡 **Fonctionnalités** : Capacités, équipements, organisation hiérarchique, disponibilités

📂 Catégorie: Gestion des salles`;
    }
    
    if (lowerQuestion.includes('pdf') || lowerQuestion.includes('export') || lowerQuestion.includes('télécharger')) {
      return `📄 **Export PDF** :
      
1. **Cliquez sur le bouton "📄 Exporter PDF"** dans le calendrier
2. **Personnalisez le titre et sous-titre**
3. **Choisissez les options** :
   - Inclusion des statistiques
   - Inclusion de la légende
   - Type d'export (données ou capture d'écran)
4. **Cliquez sur "Exporter"** pour télécharger

💡 **Design professionnel** automatique avec couleurs et mise en page

📂 Catégorie: Export PDF`;
    }
    
    if (lowerQuestion.includes('admin') || lowerQuestion.includes('administrateur') || lowerQuestion.includes('gestion')) {
      return `👑 **Fonctionnalités Administrateur** :
      
**Accès complet** :
- Gestion des utilisateurs et rôles
- Approbation des demandes d'affectation
- Gestion des salles et classes
- Statistiques avancées et rapports
- Optimisation intelligente avec IA
- Configuration système

**Workflow d'approbation** :
PENDING → APPROVED/REJECTED

📂 Catégorie: Administration`;
    }
    
    // Search in Q&A database
    for (const category in qaDatabase) {
      for (const qa of qaDatabase[category]) {
        if (lowerQuestion.includes(qa.question.toLowerCase().split(' ')[0]) || 
            qa.question.toLowerCase().includes(lowerQuestion.split(' ')[0])) {
          return `${qa.answer}\n\n📂 Catégorie: ${qa.category}`;
        }
      }
    }
    
    // Context-aware default responses
    const contextResponses = {
      home: "🏠 Sur la page d'accueil, vous pouvez accéder à toutes les fonctionnalités du système. Utilisez les cartes pour naviguer vers l'emploi du temps, la gestion des salles, ou les statistiques.",
      calendar: "📅 Sur cette page, vous pouvez gérer l'emploi du temps. Sélectionnez une classe, puis cliquez sur un créneau pour ajouter une activité.",
      rooms: "🏫 Sur cette page, vous pouvez gérer les salles. Consultez la liste, ajoutez de nouvelles salles, ou modifiez les capacités et équipements."
    };
    
    const contextResponse = contextResponses[currentPage];
    if (contextResponse) {
      return `${contextResponse}\n\n💡 Que souhaitez-vous savoir de plus ?`;
    }
    
    // General default responses
    const defaultResponses = [
      "🤔 Je peux vous aider avec la gestion de l'emploi du temps, des salles, l'export PDF, et les fonctionnalités administrateur. Que souhaitez-vous savoir ?",
      "💭 Posez-moi une question spécifique sur le système ! Je peux vous expliquer comment utiliser les fonctionnalités.",
      "🎯 Je suis là pour vous aider ! Demandez-moi comment créer un emploi du temps, gérer les salles, ou exporter en PDF."
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  // Handle send message
  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      processUserMessage(inputMessage);
      setInputMessage('');
    }
  };

  // Handle quick question
  const handleQuickQuestion = (question) => {
    processUserMessage(question);
    setShowQuickQuestions(false);
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          height: '80vh',
          borderRadius: '20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          zIndex: 100005
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '15px 15px 0 0'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
            <PsychologyIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              🧠 Assistant Gemini AI
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              Intelligence artificielle avancée
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'white' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, display: 'flex' }}>
        {/* Left Sidebar - Categories */}
        <Box sx={{ 
          width: 300, 
          borderRight: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.05)'
        }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              📚 Catégories
            </Typography>
            
            {Object.entries(qaDatabase).map(([category, questions]) => (
              <Accordion 
                key={category}
                expanded={activeCategory === category}
                onChange={() => setActiveCategory(category)}
                sx={{ 
                  bgcolor: 'transparent',
                  color: 'white',
                  '&:before': { display: 'none' },
                  '&.Mui-expanded': { margin: 0 }
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: 'white' }} />}
                  sx={{ 
                    minHeight: 48,
                    '&.Mui-expanded': { minHeight: 48 }
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {category === 'general' && '🎯 Général'}
                    {category === 'calendar' && '📅 Emploi du Temps'}
                    {category === 'rooms' && '🏫 Salles'}
                    {category === 'pdf' && '📄 Export PDF'}
                    {category === 'admin' && '👑 Administration'}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 0 }}>
                  <List dense>
                    {questions.slice(0, 3).map((qa, index) => (
                      <ListItem 
                        key={index}
                        button
                        onClick={() => handleQuickQuestion(qa.question)}
                        sx={{ 
                          borderRadius: 1,
                          mb: 0.5,
                          '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          {qa.icon}
                        </ListItemIcon>
                        <ListItemText 
                          primary={qa.question}
                          primaryTypographyProps={{ 
                            variant: 'caption',
                            sx: { fontSize: '0.75rem' }
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Box>

        {/* Right Side - Chat */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Messages Area */}
          <Box sx={{ flex: 1, p: 2, overflow: 'auto', maxHeight: '400px' }}>
            {messages.map((message) => (
              <Fade in={true} key={message.id}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                  mb: 2
                }}>
                  <Paper sx={{
                    p: 2,
                    maxWidth: '70%',
                    bgcolor: message.type === 'user' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.1)',
                    color: message.type === 'user' ? 'black' : 'white',
                    borderRadius: message.type === 'user' ? '20px 20px 5px 20px' : '20px 20px 20px 5px',
                    position: 'relative'
                  }}>
                    {message.isGemini && (
                      <Chip
                        label="🧠 Gemini AI"
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: -8,
                          right: 8,
                          bgcolor: '#4CAF50',
                          color: 'white',
                          fontSize: '0.6rem',
                          height: 16
                        }}
                      />
                    )}
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                      {message.content}
                    </Typography>
                    <Typography variant="caption" sx={{ 
                      display: 'block', 
                      mt: 1, 
                      opacity: 0.7,
                      fontSize: '0.7rem'
                    }}>
                      {message.timestamp.toLocaleTimeString()}
                    </Typography>
                  </Paper>
                </Box>
              </Fade>
            ))}
            
            {isTyping && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
                <Paper sx={{
                  p: 2,
                  bgcolor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  borderRadius: '20px 20px 20px 5px'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={16} sx={{ color: 'white' }} />
                    <Typography variant="body2">
                      {isGeminiLoading ? '🧠 Gemini AI réfléchit...' : '🤖 Assistant réfléchit...'}
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            )}

            {geminiError && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                ⚠️ Erreur Gemini AI: {geminiError}
              </Alert>
            )}
            
            <div ref={messagesEndRef} />
          </Box>

          {/* Quick Questions */}
          {showQuickQuestions && (
            <Box sx={{ p: 2, background: 'rgba(255,255,255,0.1)' }}>
              <Typography variant="subtitle2" sx={{ mb: 1, opacity: 0.8 }}>
                💡 Questions rapides - {activeCategory}:
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {quickQuestions[activeCategory]?.map((question, index) => (
                  <Chip
                    key={index}
                    label={question}
                    onClick={() => handleQuickQuestion(question)}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                      fontSize: '0.75rem'
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          {/* Input Area */}
          <Box sx={{ p: 2, background: 'rgba(255,255,255,0.1)' }}>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <TextField
                fullWidth
                placeholder="Posez votre question à Gemini AI..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'rgba(255,255,255,0.9)',
                    borderRadius: '25px'
                  }
                }}
              />
              <IconButton
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' }
                }}
              >
                <SendIcon />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default IntelligentChatBot;
