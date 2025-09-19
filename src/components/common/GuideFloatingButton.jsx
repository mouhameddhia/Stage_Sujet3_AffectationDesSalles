import React, { useState } from 'react';
import {
  Fab,
  Badge,
  Tooltip,
  Zoom,
  Box,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  SmartToy as BotIcon,
  Notifications as NotificationIcon,
  Close as CloseIcon,
  Chat as ChatIcon,
  AutoAwesome as GuideIcon,
  QuestionAnswer as QAIcon,
  PlayArrow as PlayIcon
} from '@mui/icons-material';
import IntelligentChatBot from './IntelligentChatBot';
import DynamicGuide from './DynamicGuide';

const GuideFloatingButton = ({ 
  currentPage = 'home',
  userRole = 'user',
  hasNotifications = false,
  onStepComplete 
}) => {
  const [isIntelligentChatBotOpen, setIsIntelligentChatBotOpen] = useState(false);
  const [isDynamicGuideOpen, setIsDynamicGuideOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [anchorEl, setAnchorEl] = useState(null);
  const [activeMode, setActiveMode] = useState(null);

  const handleOpenMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleOpenIntelligentChatBot = () => {
    setIsIntelligentChatBotOpen(true);
    setActiveMode('chatbot');
    handleCloseMenu();
  };

  const handleOpenDynamicGuide = () => {
    setIsDynamicGuideOpen(true);
    setActiveMode('dynamic');
    handleCloseMenu();
  };

  const handleCloseIntelligentChatBot = () => {
    setIsIntelligentChatBotOpen(false);
    setActiveMode(null);
  };

  const handleCloseDynamicGuide = () => {
    setIsDynamicGuideOpen(false);
    setActiveMode(null);
  };

  const handleStepComplete = (step) => {
    onStepComplete && onStepComplete(step);
  };

  return (
    <>
      {/* Floating Action Button */}
      <Zoom in={isVisible}>
        <Box
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 100003
          }}
        >
          <Tooltip 
            title="🤖 Assistant Intelligent - Choisissez votre mode d'aide"
            placement="left"
            arrow
          >
            <Fab
              color="primary"
              onClick={handleOpenMenu}
              sx={{
                width: 64,
                height: 64,
                background: activeMode ? 
                  'linear-gradient(45deg, #4CAF50, #45a049)' : 
                  'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #FF5252, #26A69A)',
                  transform: 'scale(1.1)',
                  boxShadow: '0 12px 40px rgba(0,0,0,0.4)'
                },
                transition: 'all 0.3s ease-in-out',
                animation: activeMode ? 'none' : 'pulse 2s infinite'
              }}
            >
              <Badge
                color="error"
                variant="dot"
                invisible={!hasNotifications}
                sx={{
                  '& .MuiBadge-badge': {
                    animation: 'pulse 1.5s infinite'
                  }
                }}
              >
                {activeMode === 'guide' && <GuideIcon sx={{ fontSize: 28 }} />}
                {activeMode === 'chatbot' && <ChatIcon sx={{ fontSize: 28 }} />}
                {activeMode === 'dynamic' && <PlayIcon sx={{ fontSize: 28 }} />}
                {!activeMode && <BotIcon sx={{ fontSize: 28 }} />}
              </Badge>
            </Fab>
          </Tooltip>
        </Box>
      </Zoom>

      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
        PaperProps={{
          sx: {
            borderRadius: '15px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            minWidth: 250,
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
            zIndex: 100004
          }
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'top' }}
      >
        <MenuItem onClick={handleOpenDynamicGuide} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <PlayIcon sx={{ color: 'white' }} />
          </ListItemIcon>
          <ListItemText 
            primary="🎯 Guide Dynamique"
            secondary="Flèches et navigation clavier"
          />
        </MenuItem>
        
        <MenuItem onClick={handleOpenIntelligentChatBot} sx={{ py: 1.5 }}>
          <ListItemIcon>
            <QAIcon sx={{ color: 'white' }} />
          </ListItemIcon>
          <ListItemText 
            primary="🧠 ChatBot Gemini AI"
            secondary="Intelligence artificielle avancée"
          />
        </MenuItem>
      </Menu>

      {/* Intelligent ChatBot Dialog */}
      <IntelligentChatBot
        isOpen={isIntelligentChatBotOpen}
        onClose={handleCloseIntelligentChatBot}
        currentPage={currentPage}
        userRole={userRole}
      />

      {/* Dynamic Guide */}
      <DynamicGuide
        isActive={isDynamicGuideOpen}
        onClose={handleCloseDynamicGuide}
        currentPage={currentPage}
        onStepComplete={handleStepComplete}
      />

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            transform: scale(1);
          }
        }
      `}</style>
    </>
  );
};

export default GuideFloatingButton;
